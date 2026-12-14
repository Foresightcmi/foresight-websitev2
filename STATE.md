# STATE.md — Foresight Home Inspections (`foresight-website`)
**Last Updated**: 2026-12-13T17:15:00Z (`2026-12-13` `12:15 PM ET`)
**Active Branch**: `main`

## 0. Completed Milestones (`2026-12-13` — DoH MX Fallback, Voice Live Upgrade, Telemetry Hardening, Freeze-Safe Additive Linking & Mirror Parity)
- **Outbound Pipeline DoH MX Fallback (`scripts/autonomous-due-diligence-engine.mjs`, `scripts/new-construction-outreach.mjs`)**:
  - Added HTTPS DNS-over-HTTPS fallback (`cloudflare-dns.com/dns-query`, secondary `dns.google/resolve`, 4s timeout) whenever local UDP `dns.resolveMx` fails with `EREFUSED`, `ETIMEOUT`, `ETIMEDOUT`, `ECONNREFUSED`, or `ESERVFAIL`, unblocking Metro Atlanta brokerages (`gmail.com`, `kw.com`, `compass.com`, `cbrealty.com`, `atlantafinehomes.com`).
- **Voice Live Model & Catalog Hygiene (`lib/gemini-model-resolver.mjs`, `app/api/voice/token/route.js`, `app/components/VoiceAgentModal.js`)**:
  - Removed deprecated legacy Gemini 4 tier from metered candidate matching, returned dynamically resolved `models/gemini-4-live` (`gemini-3.8-live` fallback) from `/api/voice/token`, and replaced the `models/gemini-3.1-flash-live-preview` fallback in `VoiceAgentModal.js`.
- **Telemetry & Mirror Parity (`.agents/skills/traffic-intelligence/scripts/google_connectors.py`, `GEMINI.md`, `AGENTS.md`)**:
  - Raised GSC `max_rows` from `50000` to `150000` and added 2-attempt `httpx.ConnectError` retry across GSC/GA4 requests; restored exact UTF-8 no-BOM parity between `GEMINI.md` and `AGENTS.md`.
- **Core-Update-Freeze Safe Additive Internal Linking (Zero `<title>` / `<h1>` Edits While `FREEZE_LOCKED`)**:
  - Added direct buyer-inspection hero CTA on `/service-areas/[city]` (including `/service-areas/fairburn` -> `/services/buyer-inspection/fairburn`), consolidated WDO/termite spoke anchors onto `/services/termite-inspection`, and added contextual internal links to `/services/buyer-inspection/acworth` and `/services/commercial-property-inspection/*` across `/services` and `/service-areas/counties/[county]`.

## 1. Completed Milestones (`2026-12-04` — Live Geo CDN Fix, 20-County 58-Neighborhood Expansion, Scrubbed Field Telemetry & GSC Intent Healing)
- **Live Geo-Personalization & Lowercase Base64 Redirect Rescue (`app/api/geo/route.js`, `next.config.mjs`, `GeoTrustBanner.js`, `GeoCityClientUpdater.js`)**:
  - Overrode `next.config.mjs` catch-all `CDN-Cache-Control`/`Vercel-CDN-Cache-Control` (`public, s-maxage=31536000`) on `/api/geo` with `private, no-store` + `Vary: x-vercel-ip-country-region, x-vercel-ip-city`, eliminating the stale `"Roanoke, VA"` global cache leak.
  - Added lowercase Base64 service prefix 301 redirects for all 11 services (rescuing `/services/bmv3lwnvbn` 404s) while preserving mixed-case rules and zero root middleware.
  - Updated `GeoCityClientUpdater.js` for synchronous city/county/neighborhood route matching, bot skip, `requestIdleCallback` lookup, and mobile CLS-locked `#geo-trust-city-pill`.
- **20-County Neighborhood Expansion (`28 -> 58` Hubs, `17` Atlanta Clusters) & Anti-Cannibalization (`data/neighborhoods-pseo.json`, `app/neighborhoods/[slug]/page.js`)**:
  - Added 30 unique architecture-grounded hubs covering all 20 counties and 6 Page-2 priority suburbs (`<= 0.293` max Jaccard similarity, zero banned copy, `$35,000` combined warranty parity, `/quote` + `tel:6784802110` CTAs).
  - Retitled `/neighborhoods/[slug]` to `${hood.name} Home & Condo Inspections (${hood.county} Co. GA) | Foresight` so `/services/buyer-inspection/{city}` retains sole ownership of `"home inspection {city}"`.
- **Privacy-Scrubbed Local Field Telemetry & Intent-Mismatch Mesh (`data/local-field-telemetry.json`, `LocalDispatchTelemetryCard.js`, `[city]/page.js`, `[county]/page.js`, `[service]/[city]/page.js`, `auto-heal-intent-mismatches.mjs`)**:
  - Aggregated `582` completed reports across `94` cities (`39` cities `>= 3`, `17` counties `>= 3`, zero PII/dates/addresses) into `LocalDispatchTelemetryCard` across city, county, neighborhood, and service-city templates.
  - Updated `counties/[county]/page.js` to link county cities directly to `/services/buyer-inspection/{city}` + county neighborhoods, scrubbed `[city]/page.js` buyer keyword cannibalization and `"miles from Lithonia HQ"` friction, and ran `auto-heal-intent-mismatches.mjs` (6 targets healed in `data/posts.json`).
  - Verified `47/47` unit tests, `15/15` `firstindex-truth-guard`, `6/6` `page1-guard.py`, `27/27` `audit-ai-citations`, `8/8` `performance-guard`, `0` drift in `sync-ecosystem-harmony`, and `1,305/1,305` pages built via `npm run build`.

## 1. Prior Milestones (`2026-11-30` — 90-Min Review Delay, 1,700/24h Quota Sync, Shadow Repeat-Agent Relationship Track, DD MX Gate & Competitor Review Recon)
- **90-Min Post-View Review Delay & Owner-Confirmed `1,700/24h` Quota (`905da001`, `9edd22ef`)**:
  - Updated `HOMEGAUGE_INITIAL_DELAY_MS` in `scripts/lib/review-requests.mjs` from `4h` to `1.5h` (`90 min`), aligned `GEMINI.md` <-> `AGENTS.md` to the owner-confirmed `1,700/24h` Foresight ceiling (`300/day` Workspace reserve), and centralized `FORESIGHT_DAILY_EMAIL_CEILING`.
- **Live Repeat-Agent Relationship Track (`scripts/lib/repeat-agent-track.mjs`, `scripts/repeat-agent-track.mjs`)**:
  - Owner-approved copy unlocked for `--live` weekday dispatches (`<=5/weekday`, `<=1/30d` per agent, `9–6 ET` network clock, holiday blackouts, 7-day cached DNS MX check, `18.5s` trickle pacing, `List-Unsubscribe`, RESPA Section 8 clean, Tri-Logo `.png` headers, and Barracuda/MetroBrokers/Ansley/opt-out/hard-bounce exclusions: `66` ranked repeat agents, `64` ready, `18` excluded; `8/8` unit tests passing).
- **Pre-Send 7-Day MX Gate & Competitor Review Dataset (`scripts/autonomous-due-diligence-engine.mjs`, `data/competitor-google-reviews.json`)**:
  - Added 7-day disk-cached DNS MX + syntax verification across all 6 `autonomous-due-diligence-engine.mjs` streams, mirrored `62` historical hard bounces into `data/unsubscribed_contacts.json`, and captured sourced competitor review counts in `data/competitor-google-reviews.json`.

## 1. Completed Milestones (`2026-11-29` — Core-Update-Safe FTC Schema Purge, Base64 404 Rescue, Call-First CRO & 100% AI Fanning)
- **Dec 2026 Core Update Safe Compliance & Call-First CRO (`edit_mode: FREEZE` respected on all ranking titles/H1s/canonicals)**:
  - Purged residual synthetic `Marcus Vance`/`Sarah Jenkins` JSON-LD `Review` arrays, physical `OfferShippingDetails`/`ReturnByMail` schema, and false `"345.00"` numeric `Offer` fallbacks on `Call for Quote` services from `app/layout.js` and `app/services/[service]/page.js` (locked via `autonomous-seo-agency-unison.test.mjs` `[4]`).
  - Added permanent `301` rescue redirects in `next.config.mjs` for `/services/bmV3LWNvbn(.*)` -> `/services/new-construction-inspection` (rescuing GA4's #6 page from 404) plus all sibling Base64 service slug prefixes.
  - Switched `StickyCallBar.js`, `app/services/[service]/page.js`, and `app/services/[service]/[city]/page.js` on all `Call for Quote` routes (`Commercial PCA`, `Sewer Scope`, `Mold`, `Radon`, `Pool`, `Termite`, `STR`) so `Call (678) 480-2110 — Instant Quote` + 1-tap `sms:` quote are primary instead of sending callers off-site to unpriced self-booking.
  - Healed `scripts/ai-fanning-engine.mjs` (`95%` -> **`100%` `37/37` GEO Surface Area**) and added `500` `InternalServerError` `application/problem+json` schemas across `/api/v1/*` in `public/openapi.json`.
  - Wired automated `T+24h` RESPA-compliant **Buyer's-Realtor Google Review Track** (`scripts/lib/realtor-review-track.mjs` + `review-request-engine.mjs realtor-reviews` + `run_review_and_reactivation_service.bat`), mining `<Person><PRole>Buyer Agent</PRole>` from uploaded `.hr5` reports (`444` completed Buyer-Agent jobs, `43` unique past-365d eligible agents queued at `<=4/weekday`, strict 1-ask-per-agent lifetime cap, Listing-Agent exclusion, 7-day cross-campaign cooldown, and `23/23` unit tests passing).
- **Prior Milestone (`2026-11-23` — 87-City pSEO Live Analytics Unison, FTC Schema & SAB/GEO Hardening)**:
- **Live GSC + GA4 Analytics -> 87-City pSEO Unison Engine (`scripts/live-analytics-pseo-sync.mjs`)**:
  - Replaced 78-city duplicate boilerplate tips with 87/87 unique GPS/corridor/ZIP/county-geotech & live Search Console demand blocks (`86/87` cities matched live GSC queries), purged legacy `$750` commercial / `$335` warranty / `$250` radon flat rates, injected YouTube `@fhinspectionsatl` + MICB `sameAs` across all 87 city schemas, and enforced canonical `/services/buyer-inspection/{city}` anchors.
  - Wired daily unison execution (`striking-distance-engine.mjs` -> `live-analytics-pseo-sync.mjs` -> `auto-heal-intent-mismatches.mjs` -> `firstindex-truth-guard.mjs --fix` -> `sync-ecosystem-harmony.mjs` -> `sync-email-campaign-bridge.mjs` -> `autonomous-pr-citation-dispatcher.mjs`) into `Antigravity_Autonomous_SEO_Governor` (`9:20 AM ET` Windows Task Scheduler), `weekly-seo-dominance.yml`, `foresight-agency-cloud-pulse.yml`, and 5x/day `Foresight_Constant_Daily_Health_Monitor`.
- **GEO SAB Privacy, FH Entity Disambiguation, RSL 1.0, CSP-Report-Only & FTC 16 CFR § 465.2 Schema Compliance**:
  - Scrubbed `1816 South Deshon Road`, `"HomeGauge"`, and markdown asterisks from `public/llms.txt`, `public/llms-full.txt`, and `app/faq/page.js`, adding explicit entity disambiguation (`Foresight Home Inspections, LLC — independent of Full House Inspections`).
  - Added `#aeo-direct-answer` BLUF blocks and `<=60`-char absolute titles (`From $345`) on `/quote`, `/repair-credit-calculator`, `/compare`, `/faq`, and `/about/christopher-boykin` (respecting `117` Core Update Top-3 frozen URLs).
  - Deployed `public/rsl.xml` (RSL 1.0), `Content-Security-Policy-Report-Only` + `rel="license"` HTTP headers in `next.config.mjs`, fixed IndexNow key `foresighthomeinspections2026`, removed synthetic `Marcus Vance` reviews & physical shipping schema under FTC 16 CFR § 465.2, and added Tri-Logo email fallback to `review-request-engine.mjs` when OpenSMS `:9292` is offline.

## 2. Verification Status (`2026-11-23`)
- `node scripts/firstindex-truth-guard.mjs`: **14/14 PASS (100%)**
- `python scripts/page1-guard.py`: **100% PASS**
- `node scripts/audit-ai-citations.mjs`: **27/27 PASS (100%)**
- `node scripts/sync-ecosystem-harmony.mjs`: **0 Drift Issues Across All Connected Engines**
- `node scripts/seo-health-check.mjs`: **0 Errors, 0 Warnings**
- `node scripts/performance-guard.mjs`: **8/8 PASS (100%)**
- `node --test scripts/__tests__/*.test.mjs`: **11/11 PASS (100%)**
