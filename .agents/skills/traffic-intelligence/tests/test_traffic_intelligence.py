import json
import os
import sqlite3
import tempfile
import unittest
from pathlib import Path
import sys

SKILL_ROOT = Path(__file__).resolve().parents[1]
if str(SKILL_ROOT) not in sys.path:
    sys.path.insert(0, str(SKILL_ROOT))

from scripts.url_normalizer import normalize_url, extract_template_cohort, extract_locale
from scripts.db_store import AnalyticsStore
from scripts.analyzer import TrafficAnalyzer, format_numbered_triage
from scripts.google_connectors import evaluate_core_update_window
from scripts.mcp_server import mcp as fastmcp_app


class TestUrlNormalizer(unittest.TestCase):
    def test_canonical_url_strips_tracking_and_normalizes(self):
        raw = "HTTPS://WWW.Example.com/Shop/Trail-Shoes/?utm_source=google&utm_medium=cpc&gclid=abc123&page=2"
        self.assertEqual(normalize_url(raw), "/shop/trail-shoes?page=2")
        self.assertEqual(normalize_url("https://example.com/"), "/")

    def test_template_and_locale_extraction(self):
        self.assertEqual(extract_locale("/pl/shop/trail-shoes"), "pl")
        self.assertEqual(extract_locale("/guides/sizing"), "default")
        self.assertEqual(extract_template_cohort("/pl/shop/trail-shoes"), "/shop/*")
        self.assertEqual(extract_template_cohort("/guides/sizing"), "/guides/*")
        self.assertEqual(extract_template_cohort("/pricing"), "/pricing")


class TestCoreUpdateFreezeGate(unittest.TestCase):
    def test_active_core_update_triggers_freeze(self):
        incidents = [
            {
                "id": "WLxcJyC6jMWMfryxsKMc",
                "external_desc": "November 2026 core update",
                "service_name": "Ranking",
                "begin": "2026-11-10T18:06:00+00:00",
                "end": None,
            }
        ]
        res = evaluate_core_update_window(incidents, now_iso="2026-11-22T17:00:00+00:00")
        self.assertEqual(res["edit_mode"], "FREEZE")
        self.assertTrue(res["active_rollout"])
        self.assertEqual(len(res["blocking_updates"]), 1)

    def test_old_completed_update_allows_normal_mode(self):
        incidents = [
            {
                "id": "old1",
                "external_desc": "August 2026 core update",
                "service_name": "Ranking",
                "begin": "2026-08-01T00:00:00+00:00",
                "end": "2026-08-20T00:00:00+00:00",
            }
        ]
        res = evaluate_core_update_window(incidents, now_iso="2026-11-22T17:00:00+00:00")
        self.assertEqual(res["edit_mode"], "NORMAL")
        self.assertFalse(res["active_rollout"])


class TestCrossSourceAnalyticsAndDiD(unittest.TestCase):
    def setUp(self):
        self.tmpdir = tempfile.TemporaryDirectory()
        self.db_path = Path(self.tmpdir.name) / "traffic_intel.sqlite"
        self.store = AnalyticsStore(self.db_path)

        # Previous 28d (2026-10-01..2026-10-28) vs Current 28d (2026-10-29..2026-11-25)
        gsc_rows = [
            # Hidden drop on /templates/proposal after deploy on 2026-10-30
            {"date": "2026-10-15", "page": "https://example.com/templates/proposal", "query": "proposal template", "clicks": 400, "impressions": 4000, "position": 3.2},
            {"date": "2026-11-10", "page": "https://example.com/templates/proposal", "query": "proposal template", "clicks": 160, "impressions": 3800, "position": 8.5},
            # Offset growth on /blog/news so site-wide looks flattish
            {"date": "2026-10-15", "page": "https://example.com/blog/news", "query": "industry news", "clicks": 200, "impressions": 5000, "position": 5.0},
            {"date": "2026-11-10", "page": "https://example.com/blog/news", "query": "industry news", "clicks": 430, "impressions": 8000, "position": 3.1},
            # Starving money page (/services/audit): high GA4 revenue, pos 11.5 striking distance
            {"date": "2026-11-10", "page": "https://example.com/services/audit", "query": "technical audit service", "clicks": 25, "impressions": 1800, "position": 11.5},
            # Cannibalization: two pages splitting "trail running shoes"
            {"date": "2026-11-10", "page": "https://example.com/shop/trail-shoes", "query": "trail running shoes", "clicks": 90, "impressions": 3000, "position": 7.2},
            {"date": "2026-11-10", "page": "https://example.com/guides/trail", "query": "trail running shoes", "clicks": 110, "impressions": 3200, "position": 5.8},
            # Control page in /guides/* for DiD test
            {"date": "2026-10-20", "page": "https://example.com/guides/mud", "query": "mud running guide", "clicks": 100, "impressions": 2000, "position": 6.0},
            {"date": "2026-11-15", "page": "https://example.com/guides/mud", "query": "mud running guide", "clicks": 105, "impressions": 2050, "position": 5.9},
            # Treated page in /guides/* for DiD test (+30% while control +5% -> +25% DiD lift)
            {"date": "2026-10-20", "page": "https://example.com/guides/sizing", "query": "shoe sizing guide", "clicks": 100, "impressions": 2500, "position": 9.0},
            {"date": "2026-11-15", "page": "https://example.com/guides/sizing", "query": "shoe sizing guide", "clicks": 130, "impressions": 2600, "position": 6.2},
        ]
        self.store.upsert_gsc_rows(gsc_rows, source_url="gsc://sc-domain:example.com")

        ga4_rows = [
            {"date": "2026-11-10", "landing_page": "/services/audit", "sessions": 40, "engaged_sessions": 34, "key_events": 8, "revenue": 3200.0, "call_clicks": 2},
            {"date": "2026-11-10", "landing_page": "/shop/trail-shoes", "sessions": 320, "engaged_sessions": 110, "key_events": 1, "revenue": 45.0, "call_clicks": 0},
            # Phone-driven service page: 0 web checkout revenue, 14 tel: clicks -> MUST NOT be flagged leaky!
            {"date": "2026-11-10", "landing_page": "/services/emergency-call", "sessions": 90, "engaged_sessions": 70, "key_events": 0, "revenue": 0.0, "call_clicks": 14},
        ]
        self.store.upsert_ga4_rows(ga4_rows, source_url="ga4://properties/123456")
        self.store.record_annotation(
            deployed_at="2026-10-30T14:00:00Z",
            url_or_pattern="/templates/*",
            git_sha="a1b2c3d",
            summary="Refactored proposal template hero CTA",
        )
        self.exp_id = self.store.record_experiment(
            url="/guides/sizing",
            deployed_at="2026-11-01",
            hypothesis="Front-load sizing chart in H1/Title",
            git_sha="f9e8d7c",
        )

    def tearDown(self):
        self.tmpdir.cleanup()

    def test_all_diagnostic_views_and_did_verification(self):
        analyzer = TrafficAnalyzer(self.store)
        report = analyzer.full_diagnostic(
            cur_start="2026-10-29", cur_end="2026-11-25",
            prev_start="2026-10-01", prev_end="2026-10-28",
        )
        drops = report["segment_anomalies"]
        self.assertTrue(any(d["template"] == "/templates/*" and d["click_delta"] == -240 and d["correlated_deploys"] for d in drops))

        starving = report["starving_money_pages"]
        self.assertTrue(any(p["url"] == "/services/audit" and p["revenue"] == 3200.0 for p in starving))

        leaky_urls = [p["url"] for p in report["leaky_traffic_pages"]]
        self.assertIn("/shop/trail-shoes", leaky_urls)
        self.assertNotIn("/services/emergency-call", leaky_urls)

        cannibal = report["cannibalization"]
        self.assertTrue(any(c["query"] == "trail running shoes" and c["competing_pages"] == 2 for c in cannibal))

        did = analyzer.verify_experiment_did(self.exp_id, window_days=20)
        self.assertAlmostEqual(did["did_lift_pct"], 25.0, places=1)

        freeze_triage = format_numbered_triage(
            report,
            {"edit_mode": "FREEZE", "active_rollout": True, "blocking_updates": [{"title": "Nov 2026 Core Update"}]},
        )
        self.assertIn("CORE UPDATE FREEZE ACTIVE", freeze_triage)
        self.assertIn("[1]", freeze_triage)


class TestMcpServerTools(unittest.IsolatedAsyncioTestCase):
    async def test_fastmcp_registers_all_nine_tools(self):
        tools = await fastmcp_app.list_tools()
        names = {t.name for t in tools}
        expected = {
            "traffic_doctor",
            "traffic_core_updates",
            "traffic_pagespeed_check",
            "traffic_sync",
            "traffic_full_audit",
            "traffic_log_experiment",
            "traffic_verify_experiment",
            "traffic_weekly_triage",
            "traffic_governor_cycle",
        }
        self.assertEqual(names, expected)

    def test_ephemeral_runner_ledger_rehydration(self):
        with tempfile.TemporaryDirectory() as td:
            db1 = Path(td) / "traffic_intel.sqlite"
            s1 = AnalyticsStore(db1)
            s1.record_experiment("/guides/sizing", "2026-11-01", "Test H1", "abc1234")
            db1.unlink()  # Simulate ephemeral GitHub Actions VM wiping SQLite
            s2 = AnalyticsStore(db1)
            rows = s2.query_all("SELECT url, hypothesis, git_sha FROM experiments")
            self.assertEqual(len(rows), 1)
            self.assertEqual(rows[0]["url"], "/guides/sizing")
            self.assertEqual(rows[0]["git_sha"], "abc1234")


class TestLocalThresholdsNewPageDiDAndIntentMismatches(unittest.TestCase):
    def test_new_page_did_never_false_regresses_and_local_mismatch_detected(self):
        with tempfile.TemporaryDirectory() as td:
            store = AnalyticsStore(Path(td) / "traffic_intel.sqlite")
            store.upsert_gsc_rows([
                # Control sibling blog active before & after (+10% growth)
                {"date": "2026-10-20", "page": "https://ex.com/blog/existing", "query": "roof tips", "clicks": 50, "impressions": 500, "position": 5.0},
                {"date": "2026-11-10", "page": "https://ex.com/blog/existing", "query": "roof tips", "clicks": 55, "impressions": 520, "position": 4.8},
                # Brand-new blog published 2026-11-01 (0 before, 4 clicks after)
                {"date": "2026-11-10", "page": "https://ex.com/blog/new-guide", "query": "crawlspace tips", "clicks": 4, "impressions": 90, "position": 8.0},
                # Old historical experiment from 6 months ago should NOT disqualify /blog/existing control!
                # Local 55-impression striking query & wrong-URL mismatch
                {"date": "2026-11-10", "page": "https://ex.com/service-areas/fairburn", "query": "home inspection fairburn ga", "clicks": 0, "impressions": 55, "position": 8.2},
                # Zero-click local cannibalization (50 impr each, Pos <= 35)
                {"date": "2026-11-10", "page": "https://ex.com/", "query": "home inspection buford ga", "clicks": 0, "impressions": 65, "position": 20.2},
                {"date": "2026-11-10", "page": "https://ex.com/services/mold-testing/buford", "query": "home inspection buford ga", "clicks": 0, "impressions": 50, "position": 19.7},
            ], source_url="gsc://sc-domain:ex.com")

            store.record_experiment("/blog/existing", "2026-03-01", "Old Q1 tweak", "111aaaa")
            new_exp = store.record_experiment("/blog/new-guide", "2026-11-01", "New article", "222bbbb")

            cfg = {
                "min_striking_impressions": 15,
                "min_cannibal_impressions": 15,
                "min_cannibal_clicks": 0,
                "brand_terms": ["foresight"],
                "intent_routing_rules": [
                    {
                        "query_regex": r"\bhome inspections?\s+([a-z-]+)(?:\s+ga)?\b",
                        "expected_url_template": "/services/buyer-inspection/{1}",
                        "exclude_query_regex": r"\b(mold|radon|sewer|termite|pool|commercial|warranty|pre-drywall)\b",
                    }
                ],
            }
            analyzer = TrafficAnalyzer(store, config=cfg)
            did = analyzer.verify_experiment_did(new_exp, window_days=14)
            self.assertEqual(did["verdict"], "NEW_PAGE_GAINED_CLICKS")
            self.assertNotEqual(did["verdict"], "REGRESSED")

            diag = analyzer.full_diagnostic("2026-10-29", "2026-11-25", "2026-10-01", "2026-10-28")
            self.assertTrue(any(s["query"] == "home inspection fairburn ga" for s in diag["striking_distance"]))
            self.assertTrue(any(c["query"] == "home inspection buford ga" for c in diag["cannibalization"]))
            self.assertTrue(any(
                m["query"] == "home inspection fairburn ga" and m["expected_url"] == "/services/buyer-inspection/fairburn"
                for m in diag["url_intent_mismatches"]
            ))


class TestPreannouncedCoreUpdatesComplexQueriesAndAiVelocity(unittest.TestCase):
    def test_preannounced_december_2026_update_does_not_false_freeze(self):
        incidents = [
            {
                "id": "AXrqxXXdtSjj3672ux7X",
                "external_desc": "December 2026 core update",
                "service_name": "Ranking",
                "begin": "2026-11-24T15:02:00+00:00",
                "end": None,
                "most_recent_update": {
                    "when": "2026-11-24T15:03:11+00:00",
                    "text": (
                        "Preannounced the December 2026 core update, which focuses on longer and more complex "
                        "questions and personalized results. This update is scheduled to be released in December 2026."
                    ),
                },
            },
            {
                "id": "WLxcJyC6jMWMfryxsKMc",
                "external_desc": "November 2026 core update",
                "service_name": "Ranking",
                "begin": "2026-11-10T18:06:00+00:00",
                "end": "2026-11-24T14:03:00+00:00",
                "most_recent_update": {"text": "The rollout was complete as of November 24, 2026."},
            },
        ]
        # Dec 2, 2026 (>7d after Nov 24 completion, while Dec 2026 is still only preannounced) -> NORMAL + PRE_ROLLOUT_PREP_WINDOW
        res = evaluate_core_update_window(incidents, now_iso="2026-12-02T18:00:00+00:00", cooldown_days=7)
        self.assertEqual(res["edit_mode"], "NORMAL")
        self.assertFalse(res["active_rollout"])
        self.assertEqual(res["readiness_mode"], "PRE_ROLLOUT_PREP_WINDOW")
        self.assertEqual(len(res["preannounced_updates"]), 1)
        self.assertEqual(res["preannounced_updates"][0]["hashtag"], "#DecemberCoreUpdate2026")

        # Once Google posts "Released the December 2026 core update..." on the SAME incident ID -> instant FREEZE!
        incidents[0]["most_recent_update"] = {
            "when": "2026-12-16T17:00:00+00:00",
            "text": "Released the December 2026 core update. The rollout may take up to 2 weeks to complete.",
        }
        res_live = evaluate_core_update_window(incidents, now_iso="2026-12-16T18:00:00+00:00", cooldown_days=7)
        self.assertEqual(res_live["edit_mode"], "FREEZE")
        self.assertTrue(res_live["active_rollout"])

    def test_complex_query_spoke_dilution_ai_velocity_and_gsc_feedback_packet(self):
        with tempfile.TemporaryDirectory() as td:
            store = AnalyticsStore(Path(td) / "traffic_intel.sqlite")
            q6 = "commercial real estate due diligence inspection services"
            store.upsert_gsc_rows([
                {"date": "2026-10-15", "page": "https://ex.com/guides/alpha", "query": "commercial checklist", "clicks": 60, "impressions": 600, "position": 4.0},
                {"date": "2026-11-26", "page": "https://ex.com/guides/alpha", "query": "commercial checklist", "clicks": 20, "impressions": 580, "position": 11.2},
                {"date": "2026-11-26", "page": "https://ex.com/services/loc-a", "query": q6, "clicks": 0, "impressions": 150, "position": 16.0},
                {"date": "2026-11-26", "page": "https://ex.com/services/loc-b", "query": q6, "clicks": 0, "impressions": 110, "position": 24.0},
                {"date": "2026-11-26", "page": "https://ex.com/services/loc-c", "query": q6, "clicks": 0, "impressions": 90, "position": 31.0},
            ], source_url="gsc://sc-domain:ex.com")
            store.upsert_ga4_rows([
                {"date": "2026-10-15", "landing_page": "/guides/alpha", "sessions": 80, "engaged_sessions": 60, "key_events": 4, "revenue": 0.0, "call_clicks": 1, "ai_assistant_sessions": 3},
                {"date": "2026-11-26", "landing_page": "/guides/alpha", "sessions": 95, "engaged_sessions": 75, "key_events": 9, "revenue": 0.0, "call_clicks": 2, "ai_assistant_sessions": 11},
            ], source_url="ga4://properties/1")

            analyzer = TrafficAnalyzer(store, config={"min_complex_impressions": 20})
            diag = analyzer.full_diagnostic("2026-11-01", "2026-11-30", "2026-10-01", "2026-10-31")
            self.assertEqual(diag["ai_referral_velocity"]["cur_ai_sessions"], 11)
            self.assertEqual(diag["ai_referral_velocity"]["prev_ai_sessions"], 3)
            diluted = diag["complex_query_opportunities"]["spoke_dilution_alerts"]
            self.assertEqual(len(diluted), 1)
            self.assertEqual(diluted[0]["url_count"], 3)
            pkt = analyzer.generate_gsc_ranking_feedback_packet(
                diag, update_title="November 2026 core update", min_drop_pct=20.0
            )
            self.assertIsNotNone(pkt)
            self.assertIn("#NovemberCoreUpdate2026", pkt["hashtag"])

    def test_pseo_folder_uniqueness_hard_stop_on_madlibs_doorways(self):
        from scripts.traffic_cli import audit_pseo_folder_uniqueness

        with tempfile.TemporaryDirectory() as td:
            p = Path(td)
            tpl = "<html><body><main><h1>{city} Tax Appeal Guide</h1><p>" + (" ".join(f"word{i}" for i in range(60))) + "</p></main></body></html>"
            for city in ("Alpha", "Bravo", "Charlie"):
                (p / f"{city.lower()}.html").write_text(tpl.format(city=city), encoding="utf-8")
            res = audit_pseo_folder_uniqueness(p)
            self.assertEqual(res["verdict"], "HARD_STOP_DOORWAY_RISK")
            self.assertLess(res["min_unique_content_pct"], 30.0)

    def test_googsrc_ai_stripping_and_ga4_same_day_aggregation(self):
        self.assertEqual(normalize_url("https://ex.com/quote?googsrc=ai-uk&utm_source=google"), "/quote")
        with tempfile.TemporaryDirectory() as td:
            store = AnalyticsStore(Path(td) / "traffic_intel.sqlite")
            store.upsert_ga4_rows([
                {"date": "2026-12-01", "landing_page": "/quote", "sessions": 20, "engaged_sessions": 15, "key_events": 4, "revenue": 0.0, "call_clicks": 2, "ai_assistant_sessions": 0},
                {"date": "2026-12-01", "landing_page": "/quote?googsrc=ai-uk", "sessions": 3, "engaged_sessions": 3, "key_events": 1, "revenue": 0.0, "call_clicks": 1, "ai_assistant_sessions": 3},
            ], source_url="ga4://properties/1")
            row = store.query_all("SELECT sessions, key_events, call_clicks, ai_assistant_sessions FROM ga4_daily WHERE url = '/quote'")[0]
            self.assertEqual(row["sessions"], 23)
            self.assertEqual(row["key_events"], 5.0)
            self.assertEqual(row["call_clicks"], 3)
            self.assertEqual(row["ai_assistant_sessions"], 3)


if __name__ == "__main__":
    unittest.main()
