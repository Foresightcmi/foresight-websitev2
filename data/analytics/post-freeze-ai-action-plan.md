# Post-Freeze AI Mode & Search Console Action Plan — Foresight Home Inspections

**Generated**: 2026-12-18
**Verified GSC Window**: 2026-11-17 to 2026-12-15 (`https://www.fhinspectionsatl.com/`)
**Sources**: `data/analytics/gsc-generative-ai-latest.json`, `data/analytics/executive-gsc-briefing.md`, `.analytics/governor_brief.json`

## Core Update Freeze Gate

- **Current State**: `FREEZE_LOCKED` (`allow_existing_page_rewrites: false`)
- **Reason**: Google's December 2026 core update finished rolling out on **2026-12-18**, starting a 7-day cooldown.
- **Unlock Date**: **2026-12-25** (hold live `<title>`, `<h1>`, meta description, canonical, and 301 edits until after this date).
- **Upcoming Event**: Google preannounced the **January 2027 core update** (focused on freshness and longer, complex queries).

## Live AI Mode / AI Overview Baseline (2026-11-17 to 2026-12-15)

| Surface | Pages | Clicks | Impressions | CTR |
| --- | ---: | ---: | ---: | ---: |
| Generative AI Web (`scope=generativeAi`) | 301 | 34 | 4,053 | 0.84% |
| Web Multimodal (`type=webMultimodal`) | 3 | 0 | 5 | 0.00% |
| Generative AI Multimodal | 1 | 0 | 1 | 0.00% |
| Connected Platform Properties | 0 | — | — | — |

Key proof of why action-oriented and local-compliance pages beat generic summaries:
- `/` — 9 clicks / 274 AI impressions (**3.3% CTR**)
- `/service-areas/dekalb-county-compliance` — 4 clicks / 87 AI impressions (**4.6% CTR**)
- `/services` — 3 clicks / 84 AI impressions (**3.6% CTR**)
- `/quote` — 2 clicks / 82 AI impressions (**2.4% CTR**)
- `/blog/polybutylene-piping-atlanta-home-inspection-insurance-guide` — 2 clicks / 66 AI impressions (**3.0% CTR**)
- `/defects/stucco-eifs-moisture-inspection` — 1 click / 754 AI impressions (**0.1% CTR**) — educational guide only; Foresight does **not** perform EIFS/stucco inspections.

## Queued Actions (Execute After 2026-12-25)

### 1. WDO / Termite Cannibalization Consolidation
`governor_brief.json` flags `"wood destroying organism inspection georgia"` (**1,104 impressions, 0 clicks**) split across **9 competing URLs** (city spokes + `/videos/termite-and-wdo-inspections`), with 4 core termite pages directly competing:
- `/services/termite-inspection/smyrna` (314 impressions, pos 30.82 — governor's recommended hub candidate)
- `/videos/termite-and-wdo-inspections` (293 impressions, pos 35.87)
- `/services/termite-inspection/woodstock` (266 impressions, pos 32.38)
- `/services/termite-inspection/lawrenceville` (158 impressions, pos 28.84)
- `/services/termite-inspection/mcdonough` (17 impressions, pos 20.47)

**Action after freeze**: Designate one statewide Georgia WDO hub (`/services/termite-inspection` or the governor's chosen owner), tighten internal anchor links so city pages target city-specific queries (`termite inspection <city> ga`), and avoid rewriting city H1s until after 2026-12-25.

### 2. High-Impression, Zero-Click AI Page Upgrades
Target the highest-impression pages with **0 AI clicks** (`gsc-generative-ai-latest.json`) by adding interactive/downloadable assets AI Mode cannot satisfy inside a summary (do not change scope guardrails — never imply Foresight inspects stucco/EIFS):

1. `/blog/first-time-home-buyer-inspection-checklist-atlanta` (**235 AI impressions, 0 clicks**) — pair the checklist with a downloadable PDF/printable walkthrough and link straight to `/quote` and `/risk-scanner`.
2. `/service-areas/counties/cobb-county` (**179 AI impressions, 0 clicks**) — surface local Cobb housing-era defects, fee range table, and direct `/quote` action block near the top.
3. `/service-areas/johns-creek` (**157 AI impressions, 0 clicks**) — add original local field photo callouts and instant fee preview.
4. `/services/radon-testing` (**105 AI impressions, 0 clicks**) — add Georgia county radon zone context, continuous-monitor placement photo, and online scheduling CTA.
5. `/services/commercial-property-inspection/duluth` (**94 AI impressions, 0 clicks**) & `/alpharetta` (**87 AI impressions, 0 clicks**) — tighten commercial scope table and sample deliverable preview.
6. `/samples` (**80 AI impressions, 0 clicks**) — clarify title/snippet hook post-freeze so buyers know they can open an interactive full digital sample report.
7. `/defects/stucco-eifs-moisture-inspection` (**754 AI impressions, 1 click**) — keep the strict disclaimer that Foresight does **not** perform EIFS/stucco inspections; after freeze, tighten the guide around Georgia buyer red flags and linking clearly to general home inspection quotes (already reinforced with a hero `/quote` CTA during the freeze-safe pass).

### 3. Multimodal Search Expansion (Currently 5 Impressions / 0 Clicks)
- Only `/`, `/faq`, and `/services/sewer-scope-inspection/atlanta` registered multimodal impressions in the last 28 days.
- After freeze, pair top defect/service pages with original labeled field inspection photos (already indexed in `sitemap-images.xml`) and short 30–60s video clips with clear filenames and alt text describing the exact visible defect (crack, panel, moisture reading, sewer camera line).

### 4. January 2027 Core Update Readiness Checklist
- **Freshness**: Update verified "Last updated" dates only when adding substantive local data, pricing, or statutory updates (never superficial date bumps).
- **Complex/Conversational Queries**: Audit top service hubs to ensure clear, factual answers to multi-part buyer questions (pricing + turnaround + what's excluded + county compliance rules).
- **Thin/Templated Guardrail**: Keep `public/dossiers/*` (`3,697` files) blocked via `robots.js`, `next.config.mjs`, and route-level `X-Robots-Tag: noindex, nofollow`. Review city/service spokes with zero impressions over 90 days for pruning or consolidation.
- **Platform Properties**: Once YouTube, Instagram, and TikTok are verified inside Search Console Platform Properties, re-run `node scripts/fetch-gsc-analytics.mjs` so `platformProperties` populates automatically in `gsc-generative-ai-latest.json`.
