---
name: traffic-intelligence
description: Native $0 cross-source website traffic, SEO, and conversion intelligence engine joining Google Search Console, GA4 funnels/revenue, PageSpeed Insights CWV, Git deploy commits, and live Google Core Update freeze locks into per-venture SQLite tables. Use whenever diagnosing traffic drops, finding high-revenue pages starving for search clicks, fixing leaky funnels, checking striking-distance keywords, detecting cannibalization/content decay, verifying Day-14/Day-28 experiments against control cohorts, or running weekly growth triage.
---

# Cross-Source Traffic & Revenue Intelligence (`traffic-intelligence`)

Deterministic, `$0.00`-marginal-cost Antigravity MCP server and CLI replacing paid analytics MCP wrappers (such as MeasureScale) with zero credit caps, zero third-party OAuth custody, and strict per-venture data isolation.

## Non-Negotiable Guardrails

1. **Google Core Update 4-State Gate & UK CMA Pre-Rollout Window (Rule 11.10)**: Always run `traffic_core_updates` (or `traffic_cli.py doctor`) first. Under the UK CMA Fair Ranking Conduct Requirement, Google now opens `Preannounced` incidents (`PRE_ROLLOUT_NOTICE`) 15–30 business days before releasing major updates:
   - `readiness_mode == "PRE_ROLLOUT_PREP_WINDOW"` (`edit_mode == "NORMAL"`): Safe window to ship approved content/internal-link improvements before rollout starts; automatically flips fail-closed to `FREEZE` the moment Google posts `"Released..."` / active rollout text on `status.search.google.com/incidents.json`.
   - `edit_mode == "FREEZE"` (active `Ranking` rollout or `<7` days post-completion): Run diagnostics and internal-link staging only, **never** live `<title>` or `<h1>` panic-edits.
2. **First-Party Telemetry Over Poisoned SERP Scrapers**: Google actively poisons/blocks logged-out third-party SERP scrapers and personalizes logged-in results. Rely on first-party GSC queries, GA4 `ai_assistant_sessions` velocity, `call_clicks`, and balanced-panel `DiD` cohorts rather than third-party rank trackers.
3. **Strict Venture Isolation (Rule 8)**: Every venture stores its own `.analytics/config.json`, `.analytics/service-account.json` (gitignored), and `.analytics/traffic_intel.sqlite` inside its own workspace directory. Never pool multiple independent ventures in one shared SQLite file.
4. **Compute in SQLite, Never Eyeball Raw JSON**: All URL canonicalization, cohort grouping, CTR upside math, `5+` word complex-query / spoke-dilution detection, `#CoreUpdate` Search Console feedback packets (`>=20%` unexplained cohort drop), and Difference-in-Differences (`DiD`) verification happen inside [analyzer.py](./scripts/analyzer.py).
5. **Phone & Offline Conversion Protection**: Service pages with `call_clicks` (`>=3%` session call rate) are automatically protected from false "leaky page" or 301-consolidation flags, and untracked channels (`untracked_direct_dial_calls`, `cookie_rejected_sessions`) are explicitly surfaced in `could_not_see`.
6. **Human-Gated `[1]..[N]` Triage**: Present proposed title, copy, spoke-consolidation, canonical, or redirect changes as a numbered `[1]..[N]` approval queue (`numbered-triage`). Never auto-push SEO tag rewrites unattended.

## MCP Tools & CLI Commands

MCP server `traffic-intelligence` ([mcp_server.py](./scripts/mcp_server.py)) and CLI ([traffic_cli.py](./scripts/traffic_cli.py)):

| MCP Tool | CLI Subcommand | Purpose |
|---|---|---|
| `traffic_doctor` | `doctor` | Check `.analytics/` isolation, Google OAuth readiness, Git repo, and live Core Update freeze gate. |
| `traffic_core_updates` | `core-updates` | Live check against `status.search.google.com/incidents.json`. |
| `traffic_pagespeed_check` | `pagespeed <url>` | Live `$0` PageSpeed Insights v5 CWV check (`LCP`, `INP`, `CLS`, score) stored in SQLite. |
| `traffic_sync` | `sync --days 56` | Index `git log` route deploys + pull paginated GSC (`25k`/batch) & GA4 landing-page revenue/events. |
| `traffic_full_audit` | `audit` | Run all 6 pre-joined views: segment drops + deploy SHA, starving money pages, leaky pages, striking distance, cannibalization, and AIO CTR compression. |
| `traffic_log_experiment` | *(via MCP / Python)* | Log an approved page change (`url`, `deployed_at`, `hypothesis`, `git_sha`) for cohort tracking. |
| `traffic_verify_experiment` | *(via MCP / Python)* | Compute Day-14 or Day-28 balanced-panel Difference-in-Differences (`DiD`) lift vs. untouched sibling pages. |
| `traffic_weekly_triage` | `triage --ntfy-topic ...` | Generate numbered `[1]..[N]` weekly action queue (+ optional `ntfy.sh` push). |
| `traffic_governor_cycle` | `autonomous_seo_governor.py govern` | Run full 92%-autonomous closed-loop cycle: sync Git/GSC/GA4 + custom call/conversion events, enforce Core Update freeze lock, export `.analytics/governor_brief.json`, verify Day-14/28 `DiD` experiments, and push `[1]..[N]` triage. |

## Standard Diagnostic Runbook

1. **Health & Rollout Check**:
   ```powershell
   python C:\Users\fores\.gemini\config\skills\traffic-intelligence\scripts\traffic_cli.py --workspace . doctor
   ```
2. **Sync Verifiable Data** (once `.analytics/config.json` is configured per [gcp-setup-runbook.md](./references/gcp-setup-runbook.md)):
   ```powershell
   python C:\Users\fores\.gemini\config\skills\traffic-intelligence\scripts\traffic_cli.py --workspace . sync --days 56
   ```
3. **Audit & Stage `[1]..[N]` Fixes**:
   Run `traffic_full_audit` or `traffic_weekly_triage`. Pair findings with `ai-search-visibility` (for `/llms.txt` & JSON-LD gaps) and `cro` (for leaky landing pages).
4. **Automate Weekly Pulse (Rule 13 Track 1)**:
   Copy [weekly-growth-pulse.yml](./references/weekly-growth-pulse.yml) into `<repo>/.github/workflows/weekly-growth-pulse.yml` to receive weekly smartphone triage alerts on `ntfy.sh/fores-antigravity-alerts-77` at `$0` runner cost.
