#!/usr/bin/env python3
"""Bi-weekly GSC consolidation tracker & tiered pSEO expansion governor.

Pure-stdlib Python 3 script for Foresight Home Inspections (fhinspectionsatl.com).
Compares latest 28-day Google Search Console performance against the 2026-12-21
post-consolidation baseline (commit ddf0563a, 1,291 -> 338 sitemap URLs) and
promotes up to 5 proven, non-cannibalizing URLs into lib/pseoIndexPolicy.js once
the soak window ends and consolidation proof is met.
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import re
import sqlite3
import urllib.error
import urllib.request
from pathlib import Path

BASELINE = {
    "deployed_on": "2026-12-21",
    "commit_sha": "dde366ea",
    "min_promote_date": "2027-01-04",
    "baseline_sitemap_urls": 297,
    "previous_sitemap_urls": 1291,
    "baseline_28d_clicks": 20,
    "baseline_28d_impressions": 55171,
    "baseline_services_clicks": 6,
    "baseline_services_avg_pos": 28.4,
    "baseline_buyer_top10_count": 20,
    "max_promotions_per_run": 5,
}

DEFAULT_NTFY_TOPIC = "fores-antigravity-alerts-77"
CITY_SLUG_RE = re.compile(r"[^a-z0-9]+")
SERVICE_CITY_RE = re.compile(r"^/services/([^/]+)/([^/?#]+)$")
CITY_GUIDE_RE = re.compile(r"^/service-areas/([^/?#]+)$")
SINGLE_QUOTED_RE = re.compile(r"'([^']+)'")


def to_slug(name: str) -> str:
    return CITY_SLUG_RE.sub("-", name.strip().lower()).strip("-")


def normalize_path(raw_url: str) -> str:
    url = (raw_url or "").strip()
    url = re.sub(r"^https?://[^/]+", "", url)
    url = url.split("?", 1)[0].split("#", 1)[0]
    if not url:
        return "/"
    if len(url) > 1 and url.endswith("/"):
        url = url[:-1]
    return url


def parse_js_set(js_text: str, const_name: str) -> tuple[list[str], tuple[int, int]]:
    pattern = re.compile(
        rf"(export\s+const\s+{re.escape(const_name)}\s*=\s*new\s+Set\(\[)([\s\S]*?)(\]\);)"
    )
    match = pattern.search(js_text)
    if not match:
        raise ValueError(f"Could not locate `export const {const_name} = new Set([...]);`")
    items = SINGLE_QUOTED_RE.findall(match.group(2))
    return items, (match.start(2), match.end(2))


def format_core_cities(cities: list[str]) -> str:
    lines: list[str] = [""]
    chunk: list[str] = []
    line_len = 2
    for city in cities:
        token = f"'{city}',"
        if chunk and line_len + 1 + len(token) > 90:
            lines.append("  " + " ".join(chunk))
            chunk = [token]
            line_len = 2 + len(token)
        else:
            chunk.append(token)
            line_len += (1 if len(chunk) > 1 else 0) + len(token)
    if chunk:
        lines.append("  " + " ".join(chunk))
    lines.append("")
    return "\n".join(lines)


def format_protected_paths(paths: list[str]) -> str:
    unique_sorted = sorted(set(paths))
    return "\n" + "\n".join(f"  '{p}'," for p in unique_sorted) + "\n"


def update_policy_file(
    policy_path: Path,
    new_core_cities: list[str],
    new_protected_paths: list[str],
) -> None:
    text = policy_path.read_text(encoding="utf-8")
    # Replace PROTECTED_SERVICE_CITY_PATHS first so CORE_METRO_CITIES indices stay valid
    _, prot_span = parse_js_set(text, "PROTECTED_SERVICE_CITY_PATHS")
    text = text[: prot_span[0]] + format_protected_paths(new_protected_paths) + text[prot_span[1] :]
    _, core_span = parse_js_set(text, "CORE_METRO_CITIES")
    text = text[: core_span[0]] + format_core_cities(new_core_cities) + text[core_span[1] :]
    if not text.endswith("\n"):
        text += "\n"
    policy_path.write_text(text, encoding="utf-8")


def load_valid_cities(cities_path: Path) -> set[str]:
    if not cities_path.exists():
        return set()
    data = json.loads(cities_path.read_text(encoding="utf-8"))
    slugs: set[str] = set()
    for row in data:
        name = row.get("City Name") or row.get("city") or ""
        if name:
            slugs.add(to_slug(name))
    return slugs


def load_field_telemetry(telemetry_path: Path) -> dict[str, int]:
    if not telemetry_path.exists():
        return {}
    data = json.loads(telemetry_path.read_text(encoding="utf-8"))
    raw_counts = data.get("cityCounts") or {}
    counts: dict[str, int] = {}
    for city, val in raw_counts.items():
        if val is None:
            continue
        try:
            counts[to_slug(str(city))] = int(val)
        except (TypeError, ValueError):
            continue
    return counts


def load_governor_brief(brief_path: Path) -> dict:
    if not brief_path.exists():
        return {}
    return json.loads(brief_path.read_text(encoding="utf-8"))


def collect_blocked_paths_and_cities(brief: dict) -> tuple[set[str], set[str], int, int]:
    cannibal = brief.get("cannibalization_alerts") or []
    mismatches = brief.get("url_intent_mismatches") or []

    blocked_paths: set[str] = set()
    blocked_cities: set[str] = set()

    for alert in cannibal:
        for page in alert.get("pages") or []:
            p = normalize_path(page.get("url", ""))
            blocked_paths.add(p)

    for mm in mismatches:
        for key in ("ranking_url", "expected_url"):
            p = normalize_path(mm.get(key, ""))
            if p and p != "/":
                blocked_paths.add(p)
            m_sc = SERVICE_CITY_RE.match(p)
            if m_sc:
                blocked_cities.add(m_sc.group(2))
            m_cg = CITY_GUIDE_RE.match(p)
            if m_cg:
                blocked_cities.add(m_cg.group(1))

    return blocked_paths, blocked_cities, len(cannibal), len(mismatches)


def query_gsc_metrics(db_path: Path) -> dict | None:
    if not db_path.exists():
        return None
    conn = sqlite3.connect(str(db_path))
    try:
        cur = conn.cursor()
        max_row = cur.execute("SELECT MAX(date) FROM gsc_daily").fetchone()
        max_d = max_row[0] if max_row else None
        if not max_d:
            return None
        min_d = cur.execute("SELECT date(?, '-27 days')", (max_d,)).fetchone()[0]

        tot_clicks, tot_imps, urls_with_imp = cur.execute(
            """
            SELECT COALESCE(SUM(clicks), 0), COALESCE(SUM(impressions), 0), COUNT(DISTINCT url)
            FROM gsc_daily WHERE date >= ? AND date <= ?
            """,
            (min_d, max_d),
        ).fetchone()

        zero_click_urls = cur.execute(
            """
            SELECT COUNT(*) FROM (
                SELECT url, SUM(clicks) AS c
                FROM gsc_daily WHERE date >= ? AND date <= ?
                GROUP BY url HAVING c = 0
            )
            """,
            (min_d, max_d),
        ).fetchone()[0]

        svc_clicks, svc_imps, svc_avg_pos = cur.execute(
            """
            SELECT COALESCE(SUM(clicks), 0), COALESCE(SUM(impressions), 0),
                   CASE WHEN SUM(impressions) > 0
                        THEN SUM(position * impressions) / SUM(impressions)
                        ELSE NULL END
            FROM gsc_daily
            WHERE date >= ? AND date <= ? AND url LIKE '%/services/%'
            """,
            (min_d, max_d),
        ).fetchone()

        buyer_clicks, buyer_imps, buyer_avg_pos = cur.execute(
            """
            SELECT COALESCE(SUM(clicks), 0), COALESCE(SUM(impressions), 0),
                   CASE WHEN SUM(impressions) > 0
                        THEN SUM(position * impressions) / SUM(impressions)
                        ELSE NULL END
            FROM gsc_daily
            WHERE date >= ? AND date <= ? AND url LIKE '%/services/buyer-inspection/%'
            """,
            (min_d, max_d),
        ).fetchone()

        per_url_rows = cur.execute(
            """
            SELECT url,
                   COALESCE(SUM(clicks), 0) AS clicks,
                   COALESCE(SUM(impressions), 0) AS imps,
                   CASE WHEN SUM(impressions) > 0
                        THEN SUM(position * impressions) / SUM(impressions)
                        ELSE 999.0 END AS wpos
            FROM gsc_daily
            WHERE date >= ? AND date <= ?
            GROUP BY url
            """,
            (min_d, max_d),
        ).fetchall()

        # Merge normalized URL rows (handles http/www/trailing slash variants)
        per_url: dict[str, dict] = {}
        for raw_url, clicks, imps, wpos in per_url_rows:
            p = normalize_path(raw_url)
            entry = per_url.setdefault(p, {"clicks": 0.0, "imps": 0.0, "pos_num": 0.0})
            entry["clicks"] += float(clicks or 0)
            entry["imps"] += float(imps or 0)
            entry["pos_num"] += float(wpos or 0) * float(imps or 0)

        for entry in per_url.values():
            entry["avg_pos"] = (entry["pos_num"] / entry["imps"]) if entry["imps"] > 0 else 999.0

        buyer_top10 = sum(
            1
            for p, st in per_url.items()
            if p.startswith("/services/buyer-inspection/") and st["imps"] > 0 and st["avg_pos"] <= 10.0
        )

        ctr_pct = round((float(tot_clicks) / float(tot_imps)) * 100.0, 3) if tot_imps else 0.0
        return {
            "window_start": min_d,
            "window_end": max_d,
            "clicks_28d": int(round(float(tot_clicks))),
            "impressions_28d": int(round(float(tot_imps))),
            "ctr_pct": ctr_pct,
            "urls_with_impressions": int(urls_with_imp or 0),
            "zero_click_urls": int(zero_click_urls or 0),
            "services_clicks": int(round(float(svc_clicks))),
            "services_impressions": int(round(float(svc_imps))),
            "services_avg_pos": round(float(svc_avg_pos), 2) if svc_avg_pos is not None else None,
            "buyer_clicks": int(round(float(buyer_clicks))),
            "buyer_impressions": int(round(float(buyer_imps))),
            "buyer_avg_pos": round(float(buyer_avg_pos), 2) if buyer_avg_pos is not None else None,
            "buyer_top10_count": int(buyer_top10),
            "per_url": per_url,
        }
    finally:
        conn.close()


def select_candidates(
    per_url: dict[str, dict],
    core_cities: set[str],
    protected_paths: set[str],
    valid_cities: set[str],
    blocked_paths: set[str],
    blocked_cities: set[str],
    max_promote: int,
    field_city_counts: dict[str, int] | None = None,
) -> list[dict]:
    counts = field_city_counts or {}
    priority_a: list[dict] = []
    for path, st in per_url.items():
        m = SERVICE_CITY_RE.match(path)
        if not m:
            continue
        service_slug, city_slug = m.group(1), m.group(2)
        if valid_cities and city_slug not in valid_cities:
            continue
        if service_slug == "buyer-inspection" and city_slug in core_cities:
            continue
        if path in protected_paths:
            continue
        if path in blocked_paths:
            continue
        if st["clicks"] >= 1 or (st["imps"] >= 50 and st["avg_pos"] <= 20.0):
            priority_a.append(
                {
                    "tier": "A_EVIDENCE",
                    "target": "CORE_METRO_CITIES" if service_slug == "buyer-inspection" else "PROTECTED_SERVICE_CITY_PATHS",
                    "value": city_slug if service_slug == "buyer-inspection" else path,
                    "url": path,
                    "clicks": int(round(st["clicks"])),
                    "impressions": int(round(st["imps"])),
                    "completed_reports": int(counts.get(city_slug, 0)),
                    "avg_pos": round(st["avg_pos"], 2),
                }
            )

    priority_a.sort(
        key=lambda r: (-r["clicks"], -r["impressions"], -r["completed_reports"], r["avg_pos"], r["url"])
    )

    selected: list[dict] = []
    chosen_cities: set[str] = set()
    chosen_paths: set[str] = set()

    for cand in priority_a:
        if len(selected) >= max_promote:
            break
        if cand["target"] == "CORE_METRO_CITIES":
            if cand["value"] in chosen_cities:
                continue
            chosen_cities.add(cand["value"])
        else:
            if cand["value"] in chosen_paths:
                continue
            chosen_paths.add(cand["value"])
        selected.append(cand)

    if len(selected) < max_promote:
        priority_a2: list[dict] = []
        for city_slug in sorted(valid_cities):
            if city_slug in core_cities or city_slug in chosen_cities or city_slug in blocked_cities:
                continue
            completed = int(counts.get(city_slug, 0))
            if completed < 10:
                continue
            buyer_st = per_url.get(f"/services/buyer-inspection/{city_slug}", {"clicks": 0.0, "imps": 0.0, "avg_pos": 999.0})
            guide_st = per_url.get(f"/service-areas/{city_slug}", {"clicks": 0.0, "imps": 0.0, "avg_pos": 999.0})
            combined_imps = buyer_st["imps"] + guide_st["imps"]
            priority_a2.append(
                {
                    "tier": "A2_FIELD_PROVEN_CITY",
                    "target": "CORE_METRO_CITIES",
                    "value": city_slug,
                    "url": f"/services/buyer-inspection/{city_slug}",
                    "clicks": int(round(buyer_st["clicks"] + guide_st["clicks"])),
                    "impressions": int(round(combined_imps)),
                    "completed_reports": completed,
                    "avg_pos": round(buyer_st["avg_pos"] if buyer_st["imps"] > 0 else guide_st["avg_pos"], 2),
                }
            )
        priority_a2.sort(
            key=lambda r: (-r["completed_reports"], -r["clicks"], -r["impressions"], r["avg_pos"], r["value"])
        )
        for cand in priority_a2:
            if len(selected) >= max_promote:
                break
            chosen_cities.add(cand["value"])
            selected.append(cand)

    if len(selected) < max_promote:
        priority_b: list[dict] = []
        for city_slug in sorted(valid_cities):
            if city_slug in core_cities or city_slug in chosen_cities or city_slug in blocked_cities:
                continue
            buyer_st = per_url.get(f"/services/buyer-inspection/{city_slug}", {"clicks": 0.0, "imps": 0.0, "avg_pos": 999.0})
            guide_st = per_url.get(f"/service-areas/{city_slug}", {"clicks": 0.0, "imps": 0.0, "avg_pos": 999.0})
            combined_imps = buyer_st["imps"] + guide_st["imps"]
            if combined_imps <= 0:
                continue
            priority_b.append(
                {
                    "tier": "B_NEXT_BUYER_CITY",
                    "target": "CORE_METRO_CITIES",
                    "value": city_slug,
                    "url": f"/services/buyer-inspection/{city_slug}",
                    "clicks": int(round(buyer_st["clicks"] + guide_st["clicks"])),
                    "impressions": int(round(combined_imps)),
                    "completed_reports": int(counts.get(city_slug, 0)),
                    "avg_pos": round(buyer_st["avg_pos"] if buyer_st["imps"] > 0 else guide_st["avg_pos"], 2),
                }
            )
        priority_b.sort(
            key=lambda r: (-r["completed_reports"], -r["clicks"], -r["impressions"], r["avg_pos"], r["value"])
        )
        for cand in priority_b:
            if len(selected) >= max_promote:
                break
            selected.append(cand)

    return selected


def send_ntfy(topic: str, title: str, message: str) -> bool:
    if not topic:
        return False
    url = f"https://ntfy.sh/{topic.strip()}"
    req = urllib.request.Request(
        url,
        data=message.encode("utf-8"),
        headers={"Title": title, "Tags": "chart_with_upwards_trend"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            return 200 <= resp.status < 300
    except (urllib.error.URLError, TimeoutError, OSError) as exc:
        print(f"[WARN] ntfy alert failed (non-fatal): {exc}")
        return False


def main() -> int:
    parser = argparse.ArgumentParser(description="Bi-weekly GSC consolidation & tiered pSEO governor.")
    parser.add_argument("--workspace", default=".", help="Path to foresight-website root.")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--dry-run", action="store_true", help="Evaluate without modifying lib/pseoIndexPolicy.js.")
    mode.add_argument("--apply", action="store_true", help="Apply up to 5 verified promotions when gates pass.")
    parser.add_argument("--ntfy", action="store_true", help=f"Send ntfy alert to default topic ({DEFAULT_NTFY_TOPIC}).")
    parser.add_argument("--ntfy-topic", default="", help="Send ntfy alert to the given topic.")
    parser.add_argument("--today", default="", help="Override ISO date YYYY-MM-DD (for testing).")
    args = parser.parse_args()

    root = Path(args.workspace).resolve()
    today_iso = args.today.strip() or dt.datetime.now(dt.timezone.utc).date().isoformat()
    today_date = dt.date.fromisoformat(today_iso)
    min_promote_date = dt.date.fromisoformat(BASELINE["min_promote_date"])

    policy_path = root / "lib" / "pseoIndexPolicy.js"
    db_path = root / ".analytics" / "traffic_intel.sqlite"
    brief_path = root / ".analytics" / "governor_brief.json"
    cities_path = root / "data" / "cities.json"
    telemetry_path = root / "data" / "local-field-telemetry.json"
    report_path = root / "data" / "pseo-tier-check-latest.json"

    policy_text = policy_path.read_text(encoding="utf-8")
    core_cities_list, _ = parse_js_set(policy_text, "CORE_METRO_CITIES")
    protected_paths_list, _ = parse_js_set(policy_text, "PROTECTED_SERVICE_CITY_PATHS")
    core_cities_set = set(core_cities_list)
    protected_paths_set = set(protected_paths_list)

    valid_cities = load_valid_cities(cities_path)
    field_city_counts = load_field_telemetry(telemetry_path)
    brief = load_governor_brief(brief_path)
    core_update_gate = brief.get("core_update_gate") or {}
    blocked_paths, blocked_cities, cannibal_count, mismatch_count = collect_blocked_paths_and_cities(brief)

    gsc = query_gsc_metrics(db_path)
    candidates: list[dict] = []
    promoted: list[dict] = []
    proof_met = False

    if gsc is None:
        decision = "HOLD_NO_DATA"
        reason = "No GSC rows found in .analytics/traffic_intel.sqlite."
        metrics_out = None
        deltas_out = None
    else:
        per_url = gsc.pop("per_url")
        metrics_out = gsc
        deltas_out = {
            "clicks_28d_delta": gsc["clicks_28d"] - BASELINE["baseline_28d_clicks"],
            "impressions_28d_delta": gsc["impressions_28d"] - BASELINE["baseline_28d_impressions"],
            "services_clicks_delta": gsc["services_clicks"] - BASELINE["baseline_services_clicks"],
            "services_avg_pos_delta": (
                round(gsc["services_avg_pos"] - BASELINE["baseline_services_avg_pos"], 2)
                if gsc["services_avg_pos"] is not None
                else None
            ),
        }

        active_rollout = bool(core_update_gate.get("active_rollout", False))
        allow_rewrites = bool(brief.get("allow_existing_page_rewrites", True))
        proof_met = (
            gsc["clicks_28d"] >= 25
            or (
                gsc["services_avg_pos"] is not None
                and gsc["services_avg_pos"] <= 25.4
                and gsc["clicks_28d"] >= 20
            )
            or gsc["buyer_top10_count"] >= 25
        )

        if today_date < min_promote_date:
            decision = "HOLD_SOAK_WINDOW"
            days_left = (min_promote_date - today_date).days
            reason = f"Soak window active until {BASELINE['min_promote_date']} ({days_left} days remaining)."
        elif active_rollout or not allow_rewrites:
            decision = "HOLD_CORE_UPDATE"
            reason = "Google Core Update gate is active; holding index policy steady."
        elif not proof_met:
            decision = "HOLD_CONSOLIDATING"
            reason = "Consolidation proof threshold not yet met (need >=25 clicks, or /services/ pos <=25.4 with >=20 clicks, or >=25 buyer-city URLs in top 10)."
        else:
            candidates = select_candidates(
                per_url=per_url,
                core_cities=core_cities_set,
                protected_paths=protected_paths_set,
                valid_cities=valid_cities,
                blocked_paths=blocked_paths,
                blocked_cities=blocked_cities,
                max_promote=BASELINE["max_promotions_per_run"],
                field_city_counts=field_city_counts,
            )
            if not candidates:
                decision = "HOLD_NO_CANDIDATES"
                reason = "Consolidation proof met, but zero eligible non-cannibalizing candidates matched promotion thresholds."
            elif args.apply:
                updated_core = list(core_cities_list)
                updated_prot = list(protected_paths_list)
                for cand in candidates:
                    if cand["target"] == "CORE_METRO_CITIES" and cand["value"] not in core_cities_set:
                        updated_core.append(cand["value"])
                        core_cities_set.add(cand["value"])
                        promoted.append(cand)
                    elif cand["target"] == "PROTECTED_SERVICE_CITY_PATHS" and cand["value"] not in protected_paths_set:
                        updated_prot.append(cand["value"])
                        protected_paths_set.add(cand["value"])
                        promoted.append(cand)
                if promoted:
                    update_policy_file(policy_path, updated_core, updated_prot)
                    decision = "PROMOTED"
                    reason = f"Promoted {len(promoted)} verified URLs into lib/pseoIndexPolicy.js."
                else:
                    decision = "HOLD_NO_CANDIDATES"
                    reason = "All matched candidates were already present in lib/pseoIndexPolicy.js."
            else:
                decision = "READY_TO_PROMOTE"
                reason = f"Dry-run: {len(candidates)} candidate(s) eligible for promotion on next --apply run."

    report = {
        "checked_on": today_iso,
        "generated_at": dt.datetime.now(dt.timezone.utc).isoformat(),
        "mode": "apply" if args.apply else "dry-run",
        "decision": decision,
        "reason": reason,
        "proof_met": proof_met,
        "baseline": BASELINE,
        "policy_counts": {
            "core_metro_cities": len(core_cities_set),
            "protected_service_city_paths": len(protected_paths_set),
            "valid_cities_total": len(valid_cities),
            "field_telemetry_cities": len(field_city_counts),
        },
        "core_update_gate": {
            "edit_mode": core_update_gate.get("edit_mode"),
            "readiness_mode": core_update_gate.get("readiness_mode"),
            "active_rollout": bool(core_update_gate.get("active_rollout", False)),
            "allow_existing_page_rewrites": bool(brief.get("allow_existing_page_rewrites", True)),
        },
        "alerts_summary": {
            "cannibalization_alerts": cannibal_count,
            "url_intent_mismatches": mismatch_count,
        },
        "metrics_28d": metrics_out,
        "deltas_vs_baseline": deltas_out,
        "candidates": candidates,
        "promoted": promoted,
    }

    report_path.parent.mkdir(parents=True, exist_ok=True)
    report_path.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")

    print("\n=== Bi-Weekly GSC Consolidation & Tiered pSEO Governor ===")
    print(f"Date: {today_iso} | Mode: {report['mode']} | Decision: {decision}")
    print(f"Reason: {reason}")
    if metrics_out and deltas_out:
        print(
            f"28d Window: {metrics_out['window_start']} to {metrics_out['window_end']} | "
            f"Clicks: {metrics_out['clicks_28d']} ({deltas_out['clicks_28d_delta']:+d}) | "
            f"Impressions: {metrics_out['impressions_28d']} ({deltas_out['impressions_28d_delta']:+d}) | "
            f"CTR: {metrics_out['ctr_pct']}%"
        )
        print(
            f"/services/* Clicks: {metrics_out['services_clicks']} ({deltas_out['services_clicks_delta']:+d}) | "
            f"/services/* Avg Pos: {metrics_out['services_avg_pos']} "
            f"({deltas_out['services_avg_pos_delta']:+.2f} vs 28.4) | "
            f"Buyer Top-10 URLs: {metrics_out['buyer_top10_count']}"
        )
    print(
        f"Policy: {report['policy_counts']['core_metro_cities']} core cities, "
        f"{report['policy_counts']['protected_service_city_paths']} protected service-city paths"
    )
    print(f"Alerts: {cannibal_count} cannibalization, {mismatch_count} intent mismatches")
    if promoted:
        print("Promoted:")
        for item in promoted:
            print(f"  + [{item['tier']}] {item['url']} -> {item['target']} ({item['value']})")
    elif candidates:
        print("Eligible candidates (dry-run):")
        for item in candidates:
            print(f"  - [{item['tier']}] {item['url']} -> {item['target']} ({item['value']})")
    print(f"Report written to: {report_path}\n")

    topic = args.ntfy_topic.strip() or (DEFAULT_NTFY_TOPIC if args.ntfy else "")
    if topic:
        if metrics_out and deltas_out:
            summary_line = (
                f"Decision: {decision} (promoted={len(promoted)})\n"
                f"28d: {metrics_out['clicks_28d']} clicks ({deltas_out['clicks_28d_delta']:+d}), "
                f"{metrics_out['impressions_28d']} imps ({deltas_out['impressions_28d_delta']:+d}), "
                f"CTR {metrics_out['ctr_pct']}%\n"
                f"/services/* avg pos: {metrics_out['services_avg_pos']} | "
                f"Buyer Top-10: {metrics_out['buyer_top10_count']}\n"
                f"{reason}"
            )
        else:
            summary_line = f"Decision: {decision}\n{reason}"
        send_ntfy(topic, f"Foresight pSEO Governor: {decision}", summary_line)

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
