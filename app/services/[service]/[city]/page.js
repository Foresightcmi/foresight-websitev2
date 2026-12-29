import fs from 'fs';
import path from 'path';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import RelatedServiceAreas from '../../../components/RelatedServiceAreas';
import LocalDispatchTelemetryCard from '../../../components/LocalDispatchTelemetryCard';
import FieldVisualProofStrip from '../../../components/FieldVisualProofStrip';
import PractitionerProofCard from '../../../components/PractitionerProofCard';
import CityYouTubeProofCard from '../../../components/CityYouTubeProofCard';
import { buildServiceCitySeoMeta, buildServiceCityOfferSchema, buildSocialMeta } from '../../../../lib/pseoMetadata';
import { buildServiceCitySynthesis } from '../../../../lib/pseoLocalSynthesis';
import { shouldIndexServiceCity, shouldIndexNeighborhood } from '../../../../lib/pseoIndexPolicy';

const SITE_URL = 'https://www.fhinspectionsatl.com';

export const dynamic = 'force-static';
export const dynamicParams = false;

function loadServices() {
  const filePath = path.join(process.cwd(), 'data', 'services-pseo.json');
  const fileContents = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(fileContents);
}

function loadCities() {
  const filePath = path.join(process.cwd(), 'data', 'cities.json');
  const fileContents = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(fileContents);
}

function loadCountyCensus() {
  try {
    const filePath = path.join(process.cwd(), 'data', 'county-census-2024.json');
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return [];
  }
}

const fmtNum = (n) => (n === null || n === undefined ? 'N/A' : Number(n).toLocaleString('en-US'));
const fmtMoney = (n) => (n === null || n === undefined ? 'N/A' : `$${Math.round(Number(n)).toLocaleString('en-US')}`);
const fmtPct = (n) => (n === null || n === undefined ? 'N/A' : `${Number(n).toFixed(1)}%`);

const GF4_MUL = [
  [0, 0, 0, 0],
  [0, 1, 2, 3],
  [0, 2, 3, 1],
  [0, 3, 1, 2],
];

function fnvSeedIdx(seed, salt, modulo) {
  let h = 2166136261 >>> 0;
  const s = `${seed}|${salt}`;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h % modulo;
}

function makeOrthoPicker(seedInput) {
  const seen = {};
  const byKey = {};
  const baseSeed = String(seedInput ?? '0');
  return (arr, key = null) => {
    const n = arr.length;
    if (n <= 1) return arr[0];
    const groupKey = key ? key.replace(/^[qa](\d+)$/, 'qa$1') : null;
    if (groupKey && byKey[groupKey] !== undefined) {
      return arr[byKey[groupKey] % n];
    }
    const m = seen[n] || 0;
    seen[n] = m + 1;
    const salt = groupKey || `slot_${n}_${m}`;
    const idx = fnvSeedIdx(baseSeed, salt, n);
    if (groupKey) byKey[groupKey] = idx;
    return arr[idx];
  };
}

function buildServiceCityProtocol(svcSlug, city, county, zip, p, countyRank = 0) {
  const units = p ? fmtNum(p.housingUnits) : 'local';
  const pop = p ? fmtNum(p.population) : 'area';
  const medYr = p?.medianYearBuilt || 'mixed-era';
  const medVal = p ? fmtMoney(p.medianHomeValue) : 'area';
  const pre80 = p ? fmtPct(p.pctBuiltBefore1980) : 'older';
  const y20 = p ? fmtPct(p.pctBuilt2020Plus) : 'recent';
  const det = p ? fmtPct(p.pctSingleFamilyDetached) : 'detached';
  const own = p ? fmtPct(p.pctOwnerOccupied) : 'local';
  const topEra = p?.topEras?.[0]?.label?.toLowerCase() || 'dominant';
  const topCount = p?.topEras?.[0]?.count ? fmtNum(p.topEras[0].count) : 'local';
  const topEra2 = p?.topEras?.[1]?.label?.toLowerCase() || 'secondary';
  const rent = p ? fmtPct(p.pctRenterOccupied) : 'area';
  const zTxt = zip ? `ZIP ${zip}` : `${county} County`;
  const radon = p?.radonZoneLabel || 'Georgia EPA radon zones';
  const seed = `${city}|${svcSlug}|${zTxt}|${units}`;

  const specs = {
    'buyer-inspection': () => ({
      title: [`Resale Due-Diligence Scope in ${city}`, `${city} Buyer Inspection Field Checklist`, `Full-Home Buyer Review for ${zTxt}`, `What Two Inspectors Check in ${city}`],
      items: [
        [`4K aerial roof imaging over ${city}'s ${det} detached homes`, `aerial roof shingle, chimney, and valley flashing checks across ${zTxt}`, `steep-slope roof and kickout flashing review for ${medYr}-era ${city} houses`],
        [`thermal moisture scans targeting ${topCount} ${topEra} units (${pre80} pre-1980)`, `infrared wall-cavity and crawlspace moisture mapping in ${city}`, `non-invasive thermal checks across ${city}'s ${units} dwellings`],
        [`dead-front electrical panel, grounding, and GFCI/AFCI testing`, `main 200A breaker panel thermography and branch-circuit safety checks`, `service-entrance, subpanel, and wiring verification in ${county} County`],
        [`supply pressure, drain flow, and HVAC temperature-split load tests on ${medVal} homes`, `heating/cooling delta-T, water-heater venting, and visible pipe checks`, `mechanical, plumbing, and foundation drainage review before ${city} closing`]
      ],
      out: [`Same-day interactive digital report ready for Georgia Repair Amendment talks in ${city}.`, `Photo-backed Digital Repair Request export delivered under 24 hours for ${zTxt} buyers.`, `Itemized safety and capital-system findings formatted for ${city} closing-credit requests.`]
    }),
    'sewer-scope-inspection': () => ({
      title: [`200-Ft Sewer Video Scope in ${city}`, `${city} Main Drain Camera Checklist`, `Underground Sewer Line Check (${zTxt})`, `Fiber-Optic Sewer Line Review for ${city}`],
      items: [
        [`200-foot self-leveling HD fiber-optic push from cleanout to street tap in ${city}`, `full main-line sewer video run to the ${county} County municipal main or septic inlet`, `digital distance-counter lateral camera scan across ${zTxt} yards`],
        [`clay tile shifts, Orangeburg, and rusted cast-iron pipe detection (${pre80} pre-1980 stock)`, `cast-iron scaling and pipe joint separation checks across ${city}'s ${topEra} homes`, `tree-root blockage checks under mature ${city} trees (${units} homes)`],
        [`low pipe sags and standing-water depth checks in ${county} clay`, `settling soil sag checks beneath ${city} driveways and patios`, `water pressure shifts and broken pipe couplers along buried lines`],
        [`crushed PVC and construction-debris screening on ${y20} post-2020 ${city} lots`, `Schedule 40 PVC tie-in checks for newer ${city} subdivisions (${medYr} median year)`, `pre-closing dig risk screening protecting a ${medVal} ${city} purchase`]
      ],
      out: [`Shareable HD sewer video link with exact footage markers for ${city} plumbers.`, `Footage-stamped lateral video report delivered same day across ${zTxt}.`, `Clear underground drain footage ready for ${city} seller credit negotiation.`]
    }),
    'radon-testing': () => ({
      title: [`48-Hour Electronic Radon Check in ${city}`, `Closed-House Radon Monitoring (${zTxt})`, `${city} Indoor Radon Screening (${radon})`, `Continuous Hourly Radon Testing in ${city}`],
      items: [
        [`12-hour pre-test closed-house setup on the lowest livable floor in ${city}`, `EPA closed-house continuous monitor placement across ${zTxt} slabs and basements`, `tamper-monitored 48-hour electronic radon setup in ${county} County`],
        [`hourly pCi/L logging built for ${radon} across ${city}'s ${units} dwellings`, `48 consecutive hourly radon concentration points rather than passive charcoal vials`, `barometric, humidity, and hourly gas-spike tracking in ${city} (${pop} residents)`],
        [`foundation slab crack, sump crock, and dirt crawlspace entry-point review (${medYr} med. year)`, `soil-gas pathway checks across ${topCount} ${topEra} ${city} homes`, `sub-slab and basement perimeter seam checks (${det} detached stock)`],
        [`EPA 4.0 pCi/L action-threshold verification before ${city} due diligence closes`, `documented average pCi/L readings to price radon fans on ${medVal} homes`, `clear closed-house compliance log for ${county} County real estate addenda`]
      ],
      out: [`Automated 48-hour hourly pCi/L chart and EPA compliance summary for ${city}.`, `Time-stamped electronic radon graph delivered right at monitor pickup in ${zTxt}.`, `Clear EPA 4.0 pCi/L verification report ready for ${city} closing talks.`]
    }),
    'termite-inspection': () => ({
      title: [`Official GA WDO Termite Scope in ${city}`, `Subterranean Termite & Decay Review (${zTxt})`, `${city} Lender WDO Clearance Checklist`, `Wood-Destroying Organism Check in ${city}`],
      items: [
        [`foundation pier, stem-wall, and slab-edge mud-tube probing across ${city}`, `active subterranean termite shelter-tube tracing around ${zTxt} footings`, `perimeter soil-to-wood contact screening on ${city}'s ${det} detached homes`],
        [`sill-plate and floor-joist moisture readings against the 19% fungal decay threshold`, `crawlspace wood-decay fungus checks across ${topCount} ${topEra} ${city} dwellings`, `subfloor beam and band-joist sounding on ${pre80} pre-1980 ${city} stock`],
        [`powderpost beetle exit-hole, carpenter ant, and past drill-mark logging`, `prior chemical treatment evidence and damaged framing review in ${county} County`, `mulch-line, stucco-grade, and porch-step conducive condition mapping in ${city}`],
        [`Official Georgia Wood Infestation Report formatting for FHA, VA, and conventional lenders`, `closing-clearance WDO documentation protecting a ${medVal} ${city} purchase`, `licensed partner clearance aligned to ${city} due-diligence deadlines`]
      ],
      out: [`Official Georgia Wood Infestation Report accepted by ${city} mortgage lenders.`, `Lender-ready WDO clearance letter covering active pests and wood decay in ${zTxt}.`, `State-compliant termite and wood-rot findings formatted for ${city} closing.`]
    }),
    'new-construction-inspection': () => ({
      title: [`Pre-Closing New-Build Check in ${city}`, `Final New Construction Scope (${zTxt})`, `${city} Builder Walkthrough Checklist`, `Independent Final Phase Review in ${city}`],
      items: [
        [`lot grading slope, downspout splash routing, and siding clearance on ${y20} (2020+) ${city} lots`, `exterior envelope caulk, kickout flashing, and roof valley checks in ${zTxt}`, `4K aerial shingle alignment and exterior siding checks across ${county} County`],
        [`attic truss bracing, bath-fan exhaust ducts, and blown insulation depth checks`, `roof-framing clips, ridge vent airflow, and thermal bypass scans in ${city}`, `ceiling-joist and attic access weather-stripping checks for ${medVal} builds`],
        [`200A breaker labeling, GFCI/AFCI trip testing, and HVAC register airflow balance`, `water pressure, drain-trap leak tests, and condensate safety-switch verification`, `multi-zone heat-pump testing and breaker panel checks across ${city}`],
        [`appliance cycles, garage auto-reverse sensors, and stair handrail load checks`, `door/window sash latching and cabinet/tile finish alignment before ${city} closing`, `independent superintendent punch-list verification prior to closing funds`],
        [`final builder walkthrough across ${city}'s ${pop} residents and ${topEra2} housing areas`, `exterior meter bases, hose bib anti-siphon valves, and dryer booster ducts in ${zTxt} (${units} units)`, `garage fire-door self-closer springs, drywall fire taping, and attic scuttle gaskets in ${city}`]
      ],
      out: [`Trade-sorted builder punch list with photos ready before ${city} closing day.`, `Same-day superintendent correction list protecting your ${medVal} ${zTxt} build.`, `Clear new-build photo documentation delivered within 24 hours in ${city}.`]
    }),
    'pre-drywall-inspection': () => ({
      title: [`Phase 1 Open-Wall Framing Review in ${city}`, `Pre-Drywall Rough-In Scope (${zTxt})`, `${city} Framing & Rough-In Checklist`, `Bare-Stud Construction Check in ${city}`],
      items: [
        [`load-bearing stud notches, header bearing, hurricane ties, and truss gusset plates`, `shear-wall nailing, foundation sill bolts, and engineered beam pockets in ${city}`, `open structural framing alignment across ${y20} post-2020 ${county} County lots`],
        [`window sill pans, house-wrap seam tape, and flashing integration before siding`, `exterior sheathing fastener schedules and roof-deck H-clip review in ${zTxt}`, `weather-resistive barrier continuity checks prior to wall closure in ${city}`],
        [`protective nail plates over PEX/copper and Romex runs plus plumbing pressure gauges`, `rough electrical box fill, grounding paths, and DWV vent-stack slope in ${city}`, `sub-panel feeder routing and rough-in mechanical clearances on ${medVal} builds`],
        [`chase fireblocking, sealed HVAC trunk plenums, and dryer vent routing checks`, `draftstopping around tub drops, soffits, and attic pull-downs before insulation`, `open-cavity verification while ${city} trades can fix misses cleanly`],
        [`exterior brick-tie spacing, weep-screed clearance, and window tape lapping across ${zTxt} (${units} homes)`, `truss uplift clips, engineered I-joist web stiffeners, and shear-wall hold-downs in ${city} (${pop} residents)`, `bathroom exhaust termination boots and attic ridge-baffle spacing prior to ${county} County insulation`]
      ],
      out: [`Same-day open-wall framing and rough-in photo punch list for ${city} builders.`, `Rapid pre-insulation defect log delivered before sheetrock seals ${zTxt} walls.`, `Clear structural rough-in findings organized for your ${city} construction manager.`]
    })
  };

  Object.assign(specs, {
    '11-month-warranty-inspection': () => ({
      title: [`Day-330 Builder Warranty Check in ${city}`, `${city} 11-Month Punch-List Checklist`, `One-Year Warranty Review (${zTxt})`, `Pre-Expiration Builder Claim Scope in ${city}`],
      items: [
        [`first-year slab hairline cracking, truss-uplift drywall splits, and mortar separation`, `four-season foundation and framing movement tracking across ${city}'s ${y20} new builds`, `interior door racking, nail pops, and trim shrinkage logging in ${zTxt}`],
        [`4K aerial roof shingle lifting, vent-boot cracking, and valley flashing review`, `post-storm exterior sealant splits around windows, brick lintels, and siding in ${city}`, `thermal moisture mapping around showers and exterior walls (${medVal} market)`],
        [`HVAC supply-to-return delta-T, attic duct boot seals, and secondary drain pans`, `water-heater T&P discharge, plumbing shutoffs, and electrical breaker loads in ${city}`, `mechanical wear checks before ${county} County builder warranty cutoffs`],
        [`settled foundation backfill, eroded swales, and pooling gutter extensions`, `perimeter drainage grade drift after year one across ${city}'s ${det} detached lots`, `builder-portal claim documentation prior to Day 365 expiration`],
        [`caulk joint separation around tubs, shower curbs, kitchen backsplashes, and exterior trim in ${city} (${pop} residents)`, `stair-tread squeaks, truss-uplift ceiling cracks, and settled garage aprons across ${zTxt} (${own} owner-occupied)`, `warranty-window photo archive protecting a ${medVal} ${city} home (${rent} renter share, ${topEra2} growth era)`]
      ],
      out: [
        `Builder-portal warranty claim packet formatted before Day 365 in ${city}, organizing aerial roof views, thermal frames, and elevation notes by subcontractor trade.`,
        `Photo-backed 11-month defect summary ready for ${zTxt} builder warranty teams, pairing room-by-room defect callouts with IRC references and moisture readings.`,
        `Prioritized first-year claim documentation delivered within 24 hours in ${city}, built so homeowners can upload dated line items straight into national or custom builder portals.`
      ]
    }),
    'pre-listing-inspection': () => ({
      title: [`Seller Pre-Listing Scope in ${city}`, `Pre-MLS Seller Inspection Check (${zTxt})`, `${city} Listing-Prep Inspection Checklist`, `Pre-Market Repair Check for ${city} Sellers`],
      items: [
        [`safety-item triage for double-tapped breakers, missing GFCIs, and roof wear`, `early detection of deal-stalling electrical and roof defects in ${city}'s ${medYr} homes`, `pre-photo exterior and 4K roof screening across ${topCount} ${topEra} units`],
        [`infrared moisture scans behind showers, ceilings, and exterior doors in ${city}`, `concealed leak and attic insulation checks before buyer showings start in ${zTxt}`, `crawlspace humidity and vapor-barrier review (${pre80} pre-1980 ${city} stock)`],
        [`HVAC delta-T, water-heater venting, and visible supply/drain readiness checks`, `mechanical maintenance verification to support a ${medVal} ${city} list price`, `service-life transparency across ${own} owner-occupied ${county} County homes`],
        [`repair-vs-disclose prioritization so ${city} sellers control contractor costs`, `avoiding last-minute buyer closing-credit demands during Georgia due diligence`, `clean pre-listing summary for ${city} listing agents and buyers`],
        [`pre-MLS checks of attic venting, sump drains, and smoke/CO alarms across ${zTxt} (${pop} residents)`, `listing-ready defect checks built for ${city}'s ${topEra2} housing stock (${rent} renter, ${own} owner share)`]
      ],
      out: [`Prioritized seller fix-or-disclose roadmap before ${city} MLS photos go live.`, `Same-day pre-listing report helping ${zTxt} sellers protect closing net proceeds.`, `Actionable pre-market repair summary delivered within 24 hours in ${city}.`]
    }),
    'pool-inspection': () => ({
      title: [`NEC 680 Pool & Spa Review in ${city}`, `${city} Swimming Pool Safety Checklist`, `Backyard Pool Mechanical Scope (${zTxt})`, `Bonding & Pump Pool Check in ${city}`],
      items: [
        [`NEC 680 pool safety bonding lugs, underwater light GFCI trips, and junction boxes`, `shock-hazard electrical bonding checks at ${city} pool equipment pads`, `timer, automation panel, and grounded pump circuit checks in ${zTxt}`],
        [`variable-speed pump seals, filter PSI gauges, salt cells, and gas/heat-pump heaters`, `hydraulic manifold leak checks, backwash valves, and booster lines in ${city}`, `equipment-pad mechanical life checks protecting a ${medVal} ${county} purchase`],
        [`plaster delamination, waterline tile cracks, skimmer throats, and coping joints`, `red-clay pool deck settlement and mastic expansion-joint review in ${city}`, `structural shell and tile-line wear checks across ${det} detached ${city} lots`],
        [`self-closing/self-latching perimeter gates, door alarms, and VGB dual drain covers`, `child-barrier latch height and entrapment-cover safety review in ${zTxt}`, `complete pool safety checklist prior to ${city} due-diligence expiration`]
      ],
      out: [`Same-day pool mechanical, shell, and NEC 680 safety report for ${city} buyers.`, `Photo-tagged pool equipment and barrier findings delivered under 24 hours in ${zTxt}.`, `Clear repair-credit documentation for ${city} pool and spa systems.`]
    }),
    'mold-testing': () => ({
      title: [`Spore-Trap Mold & Air Check in ${city}`, `Indoor Air & Moisture Testing (${zTxt})`, `${city} Accredited Lab Mold Screening`, `Moisture & Spore Sampling Scope in ${city}`],
      items: [
        [`calibrated indoor spore-trap air cassettes paired with an outdoor ${city} baseline`, `timed living-room and basement air sampling against local ${zTxt} outdoor controls`, `independent AIHA-accredited lab spore counts for ${city} buyers and tenants`],
        [`crawlspace stack-effect moisture checks against the 19% wood-decay line`, `subfloor relative humidity testing across ${pre80} pre-1980 ${city} dwellings`, `basement masonry seepage and vapor-barrier review in ${county} County`],
        [`calibrated infrared camera scanning for cold evaporative wall and ceiling leaks`, `pinless hygrometer moisture tracing behind ${city} baths, windows, and siding`, `non-destructive water-source mapping across ${topCount} ${topEra} homes`],
        [`HVAC evaporator coil, drain-pan, and insulated trunk condensation inspection`, `supply-register mold checks on ${medVal} ${city} properties`, `leak-fix steps paired with accredited lab spore counts`]
      ],
      out: [`Independent AIHA-accredited laboratory spore report paired with ${city} moisture notes.`, `Indoor-vs-outdoor spore comparison and leak-source map for ${zTxt} properties.`, `Lab-certified indoor air quality findings formatted for ${city} negotiations.`]
    }),
    'commercial-property-inspection': () => ({
      title: [`Commercial PCA in ${city}`, `${city} Commercial Building Scope (${zTxt})`, `Capital Reserve & Building PCA in ${city}`, `Commercial Acquisition Review for ${city}`],
      items: [
        [`low-slope TPO, EPDM, and modified-bitumen roof ponding, seams, and scuppers`, `commercial parapet flashing, coping caps, and rooftop drainage checks in ${city}`, `4K aerial roof membrane scanning across ${county} County commercial corridors`],
        [`multi-ton rooftop HVAC units, heat exchangers, and 3-phase electrical panel thermal scans`, `commercial electrical distribution panels, backflow preventers, and plumbing risers`, `roof, HVAC, and plumbing life-expectancy tables for ${zTxt} retail, office, and flex assets`],
        [`asphalt parking-lot alligator cracking, concrete curbing, and stormwater catch basins`, `site retaining walls, exterior masonry joints, and loading-bay drainage in ${city}`, `exterior wall and window sealant review for ${city} (${pop} residents) investors`],
        [`fire-door closers, exit signage, immediate safety repairs, and 10-year capital reserves`, `immediate-vs-short-term cost tables for ${city} underwriting`, `lender-ready commercial condition summary across ${zTxt}`]
      ],
      out: [`Property Condition Report with capital-reserve table for ${city}.`, `Executive commercial acquisition findings and immediate repair table in ${zTxt}.`, `Clear commercial building and equipment reserve report for ${city} buyers.`]
    })
  });

  const s = specs[svcSlug] ? specs[svcSlug]() : null;
  if (!s) return null;
  const pickProto = makeOrthoPicker(countyRank);
  return {
    heading: pickProto(s.title),
    checkpoints: s.items.map((pool) => pickProto(pool)),
    deliverable: pickProto(s.out),
  };
}

function buildServiceCityDeepSection(svcSlug, city, county, zip, p, countyRank = 0) {
  const units = p ? fmtNum(p.housingUnits) : 'local';
  const pop = p ? fmtNum(p.population) : 'area';
  const medYr = p?.medianYearBuilt || 'mixed-era';
  const medVal = p ? fmtMoney(p.medianHomeValue) : 'local';
  const pre80 = p ? fmtPct(p.pctBuiltBefore1980) : 'older';
  const y20 = p ? fmtPct(p.pctBuilt2020Plus) : 'recent';
  const det = p ? fmtPct(p.pctSingleFamilyDetached) : 'detached';
  const att = p ? fmtPct(p.pctAttachedOrMultiUnit) : 'attached';
  const own = p ? fmtPct(p.pctOwnerOccupied) : 'local';
  const topEra = p?.topEras?.[0]?.label?.toLowerCase() || 'primary';
  const zTxt = zip ? `ZIP ${zip}` : `${county} County`;
  const radon = p?.radonZoneLabel || 'Georgia EPA radon zone';
  const ortho = makeOrthoPicker(countyRank);
  const pick = (k, arr) => ortho(arr, k);

  const map = {
    'buyer-inspection': () => ({
      p1: pick('p1', [
        `During a resale buyer walkthrough in ${city} (${zTxt}), our lead CMI starts on the roof, siding, grading, and foundation. Meanwhile, our second inspector tests outlets, 200A panels, supply plumbing, and HVAC splits across ${city}'s ${det} detached and ${att} attached homes.`,
        `Closing on a ${medVal} house in ${city} requires checking major systems before due diligence ends. One inspector covers exterior walls, 4K aerial roof views, and crawlspace framing while partner two evaluates appliances, switchgear, and infrared moisture paths indoors.`,
        `Because ${pre80} of ${city}'s ${units} dwellings predate 1980 (${medYr} median build year), dividing structural and mechanical duties between two certified inspectors prevents rushed attic or crawlspace reviews under tight Georgia contracts.`,
        `On resale homes across ${zTxt} (${pop} residents), our paired inspection crew runs parallel attic, roof, electrical, and plumbing evaluations so hidden structural or moisture flaws surface before your Georgia option window closes.`
      ]),
      p2: pick('p2', [
        `Every buyer report in ${city} separates active safety defects from routine upkeep so your agent can send a tight Georgia Repair Amendment instead of a cluttered punch list.`,
        `Within hours of finishing in ${zTxt}, you receive photo-linked findings and a Digital Repair Request Builder export built to support seller credits on a ${medVal} purchase.`,
        `Purchasing inside ${county} County rarely leaves margin for surprise replacements; clear thermal imagery and IRC citations help sellers approve closing credits quickly.`,
        `Your same-day ${city} inspection summary groups roof, electrical, HVAC, and drainage items by priority so buyers and agents price repairs accurately.`
      ]),
      p3: pick('p3', [
        `Home buyers evaluating ${topEra} residences across ${city} (${own} owner-occupied) use our calibrated thermal scans and 4K roof imaging to verify whether recent cosmetic flips hide legacy wiring, damp crawlspaces, or worn mechanicals.`,
        `Before waiving contingencies on a ${medVal} ${zTxt} contract, buyers get two certified eyes checking attic ventilation, subfloor moisture levels, and water-heater combustion safety with zero solo-inspector shortcuts.`,
        `Whether your ${city} contract covers a ${det} detached yard lot or an attached townhome, our ${county} County buyer team coordinates lockbox access via active SUPRA eKEY to fit short closing schedules.`
      ]),
      faqs: [
        { q: pick('q1', [`How long does a two-inspector buyer inspection take in ${city}, GA?`, `Should buyers attend the closing walkthrough of a ${city} home inspection?`, `What happens during the final walkthrough of a ${city} buyer inspection?`]), a: pick('a1', [`Plan on two to three hours depending on square footage and crawlspace access in ${city} (${zTxt}). Buyers are welcome during the final 30 minutes so we can review shutoffs, panel labeling, and priority defects on site.`, `Most ${city} residential visits take two to three hours with two inspectors working in parallel across ${medYr}-era systems. Joining the closing recap lets you view aerial roof photos and thermal scans before the digital file arrives.`, `Expect roughly 2.5 hours on a typical ${medVal} ${city} house. Attending the wrap-up lets you ask questions directly beside the electrical panel, HVAC unit, and attic access.`]) },
        { q: pick('q2', [`Do ${city} buyer inspections include thermal imaging and aerial roof views?`, `Are infrared moisture scans extra on a ${city} home buyer inspection?`, `How do you inspect steep roofs on ${city} buyer inspections?`]), a: pick('a2', [`Yes. Both calibrated infrared thermal scanning and 4K aerial roof imagery are included at zero extra charge on every ${city} buyer inspection (Homes From $345, Condos From $295).`, `Neither costs extra in ${zTxt}. Every full ${city} residential evaluation includes non-invasive thermal wall and ceiling scans plus high-resolution aerial views of steep or tall roof planes.`, `When pitch, wet shingles, or height make walking unsafe in ${county} County, our 4K aerial documents flashing, chimneys, and valley wear cleanly as part of your standard ${city} buyer fee.`]) },
        { q: pick('q3', [`Can ${city} buyers turn inspection findings into a Georgia Repair Amendment?`, `How fast is the digital report ready for ${city} due diligence?`, `What warranty protection backs a full ${city} buyer inspection?`]), a: pick('a3', [`Yes. Your ${city} report includes our Digital Repair Request Builder so you and your agent can export photo-backed repair or credit items straight into a Georgia amendment within 24 hours.`, `Interactive web and PDF reports arrive within 24 hours (often same evening) in ${zTxt}, paired with $35,000 in combined protection ($10,000 Elite Master Warranty + $25,000 InterNACHI Honor Guarantee, $0 deductible).`, `Every full buyer evaluation in ${city} delivers same-day digital documentation plus $35,000 in zero-deductible combined protection covering qualifying post-closing surprises.`]) }
      ]
    }),
    '11-month-warranty-inspection': () => ({
      p1: pick('p1', [
        `Around month eleven in ${city} (${zTxt}), your builder's workmanship coverage is weeks from expiring. We log first-year lumber shrinkage, drywall nail pops, settled slab backfill, and HVAC airflow drift across ${city}'s ${y20} post-2020 homes while corrections remain free.`,
        `Four Georgia seasons in a newer ${city} house expose hidden defects that looked crisp at closing. Our two-inspector warranty team enters the attic, flies the roof with a 4K aerial, and runs infrared wall scans before Day 365.`,
        `Across ${county} County subdivisions where ${y20} of ${city}'s ${units} units went up since 2020, builders rarely volunteer warranty work without dated photographic documentation submitted prior to year one.`,
        `Protecting a ${medVal} new-home warranty in ${zTxt} means verifying flashing, grading swales, caulk joints, and mechanical seals before the builder transfers maintenance responsibility to you.`,
        `Before Day 365 closes on your ${city} build (${pop} residents, ${det} detached share), our two-inspector review logs exterior caulk separation, roof valley fasteners, and HVAC static pressure while fixes stay free.`
      ]),
      p2: pick('p2', [
        `Every 11-month punch list in ${city} is organized by room and trade so you can upload items directly into national or custom builder warranty portals.`,
        `Homeowners protecting a ${medVal} ${city} build routinely recover thousands in covered flashing, drainage, framing, and HVAC fixes from a From $345 evaluation.`,
        `Booking at Month 10.5 in ${zTxt} gives your ${city} warranty manager time to schedule roofers, plumbers, and framers before your coverage cutoff.`,
        `Clear thermal frames and roof photos remove back-and-forth debate when submitting first-year defect claims across ${county} County.`
      ]),
      p3: pick('p3', [
        `First-year expansion and contraction in ${county} County red clay shifts driveway aprons, porch steps, and downspout splash grades around ${city}'s ${det} detached lots, making perimeter drainage one of our highest-value checks.`,
        `Attic trusses and unsealed bath-fan ducts on newer ${city} builds (${medYr} median year) frequently loosen during the first summer cooling cycle; catching them at Month 11 keeps repair bills off your own ledger.`,
        `Whether you own a detached home or townhome (${att} attached share in ${city}), our two-inspector walkthrough documents exterior envelope and mechanical wear before Day 365.`,
        `Before your builder closes the Year-1 ticket portal in ${zTxt}, independent documentation confirms roof flashing, window seals, and HVAC static balance across ${city}'s ${units}-home market.`,
        `Year-one moisture cycles across ${county} County soil frequently expose driveway slab cracks, gutter splash washouts, and loose attic duct collars across ${city}'s ${medYr}-median housing stock.`
      ]),
      p4: pick('p4', [
        `Before our warranty crew arrives in ${city}, walk every room with blue painter tape marking squeaky subfloors, sticking interior doors, mortar hairlines, and slow tub drains so we verify underlying framing or plumbing causes.`,
        `Keep attic access closets, electrical panel fronts, and crawlspace doors clear in ${zTxt} so our two inspectors can examine truss webs, bath-vent terminations, and foundation beams without delay.`,
        `Pull your original ${county} County closing binder and builder warranty booklet ahead of our ${city} visit; matching our dated photos directly to your builder's performance manual speeds trade dispatch.`,
        `Verify both heating and cooling zones, irrigation timers, and garage doors are powered on in ${city} so mechanical checks capture real operating deltas before your warranty anniversary.`
      ]),
      p5: pick('p5', [
        `During your first year living inside ${zTxt} (${units} total ${city} dwellings, ${medVal} median home value), seasonal wood-framing drying and summer roof heat reveal hairline flashing gaps and duct-boot leaks worth capturing before Day 365.`,
        `Newer ${county} County homeowners in ${city} (${pop} residents, ${y20} built since 2020) regularly recover roof-valley fixes, grading re-slopes, and HVAC air-balance adjustments once our two inspectors document defects with calibrated photos.`,
        `Rather than relying on a casual builder courtesy walk across ${city}'s ${det} detached and ${att} attached neighborhoods, an independent CMI punch list separates structural settlement and moisture faults from minor drywall nail pops.`,
        `Submitting dated thermal frames and 4K roof shots ahead of Day 365 gives ${city} owners (${own} owner-occupied, ${medYr} median year) clear written backing if subcontractor scheduling slips past your closing anniversary.`,
        `On ${topEra} and recent ${county} County subdivisions around ${zTxt}, documenting condensate pan switches, exterior trim sealants, and slab apron cracks at Month 11 keeps year-two maintenance off your personal budget.`
      ]),
      faqs: [
        { q: pick('q1', [`When is the ideal week to schedule an 11-month warranty inspection in ${city}?`, `How early before Day 365 should ${city} owners book a builder warranty check?`, `Is Month 10 too early for an 11-month home warranty review in ${city}?`, `What month gives ${city} homeowners the smartest timing for a warranty check?`]), a: pick('a1', [`Book between Month 10 and Month 11 after closing in ${city} (${zTxt}) so your builder has 30 full days to dispatch trades before Day 365. Homes and townhomes start From $345 (condos From $295).`, `Aim for 30 to 45 days ahead of your one-year closing anniversary in ${county} County. That leaves room for warranty intake review and subcontractor scheduling in ${city}.`, `Month 10.5 is ideal in ${zTxt} because seasonal settling has already appeared while your builder's written claim window remains fully open.`, `Targeting week 44 to week 47 after closing in ${city} gives you four seasons of weather exposure plus plenty of lead time for roof and HVAC subcontractors.`]) },
        { q: pick('q2', [`Will ${city} builders accept an independent 11-month inspection report?`, `How should ${city} homeowners submit 11-month defects to their builder?`, `Do national homebuilders honor third-party 11-month punch lists in ${city}?`, `Can I send your ${city} warranty report straight to my builder portal?`]), a: pick('a2', [`Yes. Warranty departments across ${county} County rely on photo-labeled defect lists to route roofers, electricians, and plumbers. Our ${city} reports tag exact rooms and elevations.`, `Upload our PDF summary and annotated photos straight into your builder's online warranty portal in ${zTxt} at least two weeks before expiration so every claim is date-stamped.`, `Production and custom builders in ${city} routinely approve clear, standard-referenced items showing missing flashing, loose ductwork, or drainage erosion.`, `Yes. Each finding in your ${city} digital report carries clear callouts and thermal or aerial frames formatted for quick warranty-desk upload.`]) },
        { q: pick('q3', [`What defects appear most often during ${city} 11-month warranty inspections?`, `What systems do you inspect on a one-year builder warranty visit in ${city}?`, `Are aerial roof and thermal checks included in ${city} 11-month pricing?`, `Do you inspect grading and downspouts on ${city} 11-month visits?`]), a: pick('a3', [`Top findings in ${city} (${zTxt}) include separated exterior caulking, lifted roof shingles, settled foundation backfill, uninsulated attic hatches, and HVAC condensate or airflow faults.`, `We check roof valleys by 4K aerial, exterior siding and grading, attic framing and insulation, plumbing fixtures, 200A panels, and infrared wall moisture across your ${medVal} ${city} home.`, `Yes. Calibrated infrared imaging and 4K aerial roof views are built into our From $345 single-family and townhome rates across ${county} County.`, `Yes. Settled foundation backfill, eroded swales, and pooling gutter discharge rank among our highest-impact Year-1 findings in ${city}.`]) },
        { q: pick('q4', [`Do 11-month warranty visits in ${city} catch hidden attic or crawlspace leaks?`, `How long does an 11-month builder warranty evaluation take in ${city}?`, `Should ${city} homeowners stay on site during an 11-month check?`, `Does an 11-month check inspect exterior siding caulking and grading in ${city}?`]), a: pick('a4', [`Yes. Climbing into ${city} attics and scanning ceiling joints with infrared cameras routinely exposes slipped vent boots and duct condensation before drywall stains appear.`, `Expect two to three hours in ${zTxt} with two certified inspectors splitting exterior roof/envelope checks from interior mechanical and electrical tests.`, `Homeowners in ${county} County are welcome throughout or for the final 30-minute walkthrough so we can point out every warranty item before you file your builder ticket.`, `Yes. Exterior fiber-cement joints, window perimeter sealants, brick weep holes, and negative lot drainage are thoroughly photographed on every ${city} warranty evaluation.`]) }
      ]
    }),
    'new-construction-inspection': () => ({
      p1: pick('p1', [
        `Ahead of your final builder orientation in ${city} (${zTxt}), our two-inspector team independently verifies lot grading, roof valleys, attic insulation depth, panel labeling, and multi-zone HVAC operation across ${city}'s ${y20} post-2020 stock.`,
        `Municipal officials in ${county} County spend minutes per trade, often missing finish, kickout-flashing, and duct-sealing shortcuts. We spend hours testing accessible systems on your ${medVal} ${city} build prior to closing.`,
        `On newly finished ${city} properties (${det} detached, ${att} attached), our final-phase walkthrough checks kitchen appliances, GFCI/AFCI trips, drainage slope, and thermal envelope sealing before funds wire.`,
        `Independent final-phase reviews in ${zTxt} catch loose attic trusses, reversed outlet polarity, and exterior siding clearance gaps before your closing signature locks in builder handoff.`
      ]),
      p2: pick('p2', [
        `Bringing an independent photo report to your ${city} builder walkthrough keeps repair clarity on your side while closing funds remain in escrow.`,
        `Site superintendents across ${zTxt} prefer a trade-sorted defect list because framing, roofing, and plumbing crews can close out items cleanly before move-in.`,
        `Final New Construction inspections in ${city} start From $345 (Pre-Drywall From $275), giving buyers impartial verification separate from builder sales staff.`,
        `Same-day digital reporting ensures your ${county} County agent and closing attorney have documented correction items without delaying settlement.`
      ]),
      p3: pick('p3', [
        `Rapid build cycles across ${city} (${units} total housing units, ${y20} completed since 2020) mean subcontractors frequently overlap on final trim week; independent testing confirms heating, cooling, and plumbing fixtures actually perform under load.`,
        `Our 4K aerial roof checks nail pops, pipe-boot collars, and ridge vents that ground-level blue-tape walks in ${city} never spot, protecting your ${medVal} new-build investment from day-one leaks.`,
        `Pairing a final inspection in ${zTxt} with thermal scanning catches missing wall batts and unsealed attic pull-down stairs before summer utility bills arrive.`,
        `Independent closing-week verification in ${city} gives new-home buyers trade-ready punch lists covering roof flashing, plumbing valves, and mechanical startups.`
      ]),
      p4: pick('p4', [
        `Confirm with your ${city} sales counselor that permanent electric power, water pressure, gas lines, and installed kitchen appliances are live 24 hours ahead of our final new-construction appointment.`,
        `Ask your ${zTxt} site superintendent whether exterior grading, sod, and driveway concrete are finished so our crew can evaluate lot drainage and splash-block routing accurately.`,
        `Bring our trade-sorted ${county} County photo punch list to your builder orientation; superintendents resolve documented flashing, ductwork, and panel items faster before closing day.`,
        `Request a quick follow-up re-check if your ${city} builder corrects major structural, roof, or HVAC findings so repairs are verified before signing settlement documents.`
      ]),
      p5: pick('p5', [
        `On new construction across ${zTxt} (${units} total ${city} dwellings, ${y20} completed since 2020), independent final testing verifies every breaker circuit, plumbing trap, and attic baffle before your builder warranty clock begins.`,
        `Closing on a ${medVal} newly built ${city} property (${pop} residents) moves cleanly when our two certified inspectors deliver an itemized, photo-tagged builder orientation packet within 24 hours.`,
        `From exterior brick weep-hole clearance to attic knee-wall insulation in ${county} County, our closing-week evaluation confirms your ${city} home (${det} detached, ${att} attached) matches written build specs.`,
        `Bringing calibrated infrared scans and 4K aerial roof photos to your ${zTxt} pre-closing walkthrough helps get framing, flashing, and HVAC slips fixed while closing funds are still in escrow.`
      ]),
      faqs: [
        { q: pick('q1', [`Why hire an independent new-build inspector if ${county} County already approved my ${city} home?`, `Does a ${city} Certificate of Occupancy replace a private final inspection?`, `What does a private final inspector catch in ${city} that code inspectors miss?`, `Are municipal code sign-offs enough on a ${city} new construction home?`]), a: pick('a1', [`County officials confirm minimum code milestones in brief visits, not workmanship flaws like missing kickout flashing, crushed attic ducts, or reversed outlets. Final inspections in ${city} start From $345.`, `No. A municipal sign-off in ${county} County verifies basic code compliance, whereas our two-inspector ${city} check tests every accessible outlet, valve, roof plane, and HVAC split.`, `We routinely flag unsealed bath vents, missing window flashing, unbalanced registers, and grading slopes toward ${zTxt} foundations that brief code walks overlook.`, `No. Local permit sign-offs spend minutes per trade, while our two certified inspectors spend hours checking attic insulation, roof planes, and heating/cooling performance in ${city}.`]) },
        { q: pick('q2', [`When should buyers schedule a final new construction inspection in ${city}, GA?`, `How many days before blue-tape orientation should I book in ${city}?`, `Should utilities be active for a ${city} final new-build inspection?`, `What utilities must be turned on before a ${city} final walkthrough?`]), a: pick('a2', [`Book 3 to 5 days ahead of your builder blue-tape walk in ${city} (${zTxt}) once water, gas, power, and appliances are operational so trades can clear corrections prior to closing.`, `Target the week before your closing orientation in ${county} County, right after final clean and utility activation, leaving time for a clean ${city} punch-list turnaround.`, `Yes. Active power, water, and gas in ${city} allow full testing of HVAC temperature splits, water heaters, ovens, dishwashers, and GFCI/AFCI safety devices.`, `Electric power, water supply, and gas service should all be turned on in ${zTxt} so heating, cooling, hot water, and built-in appliances operate under full test load.`]) },
        { q: pick('q3', [`Can ${city} new-build buyers bundle Pre-Drywall and Final phase checks?`, `What does a Final New Construction inspection cost in ${city}?`, `Are thermal and aerial roof checks included on ${city} new builds?`, `How soon after a ${city} final inspection do we receive the punch list?`]), a: pick('a3', [`Yes. Many ${county} County buyers schedule Phase 1 Pre-Drywall (From $275) before insulation and Phase 2 Final (From $345) before closing for complete structural and mechanical visibility in ${city}.`, `Final New Construction inspections in ${city} (${zTxt}) start From $345 with two certified inspectors, 4K aerial roof photos, calibrated infrared scans, and 24-hour digital reports.`, `Every final new-build visit in ${city} includes thermal insulation-gap checks and aerial 4K roof imaging at no extra fee.`, `Same-day interactive digital reports arrive within 24 hours in ${zTxt} so your agent can deliver trade-grouped punch items ahead of your builder orientation.`]) },
        { q: pick('q4', [`Do ${city} homebuilders allow third-party inspectors before closing?`, `Does a final new-build inspection cover attic insulation and roof flashing in ${city}?`, `What happens if major defects show up before closing on a ${city} new build?`]), a: pick('a4', [`Yes. Most national and custom builders across ${county} County allow independent inspectors carrying general liability insurance and active certification credentials like our CMI team in ${city}.`, `Yes. We walk accessible attic platforms to measure insulation depth and fly a 4K aerial over ${zTxt} roof valleys, chimneys, and ridge vents.`, `Documented mechanical, flashing, or framing findings give ${city} buyers solid grounds to require builder completion prior to closing escrow.`]) }
      ]
    }),
    'pre-drywall-inspection': () => ({
      p1: pick('p1', [
        `Phase 1 Pre-Drywall in ${city} (${zTxt}) is the only stage when bare studs, engineered trusses, foundation sill bolts, rough plumbing stacks, and wiring sit open before sheetrock goes up.`,
        `Across ${city}'s ${y20} post-2020 builds in ${county} County, spotting over-notched load-bearing studs, missing nail plates, unsealed window sill pans, and absent hurricane ties at rough-in takes trades minutes to correct.`,
        `Evaluating open framing on a ${medVal} ${city} new build lets our two-inspector crew check fireblocking, draftstopping, tub-drop sealing, and HVAC trunk hangers before insulation batts go up.`,
        `Before wallboard closes up your ${zTxt} frame (${det} detached, ${att} attached builds), we walk every bare room verifying truss gussets, roof decking clips, and plumbing pressure gauges.`
      ]),
      p2: pick('p2', [
        `Correcting a misplaced vent stack or missing joist hanger before drywall in ${city} costs your builder a fraction of cutting finished ceilings after closing.`,
        `Schedule your ${zTxt} pre-drywall visit right after rough plumbing, rough electrical, and HVAC duct trunks pass and right before insulation installers arrive.`,
        `Pre-Drywall inspections in ${city} start From $275 with same-day photo reports so construction schedules stay moving.`,
        `Site managers across ${county} County clear photo-marked bare-stud items quickly while framing, plumbing, electrical, and HVAC crews are still on site.`
      ]),
      p3: pick('p3', [
        `Open-cavity verification in ${city} catches subtle framing shortcuts, like cut web members, unbolted sill plates, and unsealed exterior sheathing seams, that thermal cameras alone cannot fully expose after closing.`,
        `In fast-moving ${county} County subdivisions (${units} total ${city} dwellings), our pre-drywall checklist gives buyers a permanent photo record of every wall cavity showing wire and pipe paths for future renovations.`,
        `Pair Phase 1 Pre-Drywall (From $275) with Phase 2 Final New Construction (From $345) to track your ${medVal} ${city} build from bare framing through closing orientation.`
      ]),
      p4: pick('p4', [
        `Ask your ${city} construction superintendent to confirm rough-in mechanical stickers are posted and drywall stacks have not been loaded inside tight framing closets before our Phase 1 visit.`,
        `On bare-stud sites across ${zTxt}, our photo archive documents stud spacing, buried water-line chases, and blocked TV mounts you can reference years after moving in.`,
        `Early open-wall checks in ${county} County keep framing crews on track because missing hurricane straps, bent truss plates, or cracked headers take minutes to swap prior to drywall.`
      ]),
      faqs: [
        { q: pick('q1', [`What construction milestone is right for a pre-drywall inspection in ${city}?`, `When should I notify my ${city} builder about a Phase 1 pre-drywall visit?`, `How long does a pre-drywall inspection take in ${city}?`]), a: pick('a1', [`Book in ${city} (${zTxt}) after framing, roof dry-in, windows, rough plumbing, electrical, and HVAC rough-in finish, right before insulation starts. Pricing starts From $275.`, `Give your ${county} County construction manager 5 to 7 days notice so we can inspect ${city} open framing right after rough mechanicals pass and before drywall crews stage boards.`, `It depends on the size of the ${city} home and how far along the builder is. Two inspectors work at the same time, one on framing and structure, one on plumbing, electrical and HVAC. You get the interactive digital report the same day, and always within 24 hours, so your builder can fix things before drywall goes up.`]) },
        { q: pick('q2', [`What defects does a ${city} pre-drywall inspector catch before sheetrock?`, `Why pay for a pre-drywall review if ${county} County checks framing in ${city}?`, `Do you inspect plumbing water pressure tests during ${city} pre-drywall?`]), a: pick('a2', [`Open-wall reviews in ${county} County catch missing structural hold-downs, over-notched joists, absent nail plates over PEX and Romex, unsealed window pans, and missing fireblocking hidden permanently by drywall.`, `County rough-in inspections last minutes per trade. Our two-inspector ${city} (${zTxt}) walkthrough inspects sheathing nails, truss ties, draftstopping, and window flashing in detail.`, `Yes. We read active supply-line pressure and DWV standing-water gauges, check slope on drain runs, and confirm steel nail guards protect pipes near ${city} stud faces.`]) },
        { q: pick('q3', [`How fast is a ${city} pre-drywall report delivered so framing stays on schedule?`, `What does a Phase 1 Pre-Drywall inspection cost in ${city}, GA?`, `Will my ${city} builder fix items noted on a pre-drywall photo list?`]), a: pick('a3', [`We deliver photo-tagged pre-drywall reports same day (within 24 hours) in ${city} (${zTxt}) so framing and rough-in trades can resolve misses before insulation goes up.`, `Phase 1 Pre-Drywall inspections in ${city} start From $275 with two certified inspectors, detailed open-wall photo logs, and clear trade-sorted recommendations.`, `Builders across ${county} County typically welcome clean pre-drywall findings because fixing a truss clip or flashing strip on open studs is far cheaper than warranty drywall repairs.`]) }
      ]
    }),
    'pre-listing-inspection': () => ({
      p1: pick('p1', [
        `Sellers in ${city} (${own} owner-occupied, ${medVal} median home value) book a pre-listing inspection ahead of photography so hidden roof wear, breaker flaws, or damp crawlspaces never stall buyer financing under contract.`,
        `Across ${city}'s ${topEra} housing stock (${medYr} median build year, ${pre80} pre-1980), buyer inspectors routinely flag aged water heaters, ungrounded outlets, or chimney flashing. Discovering them early puts ${zTxt} sellers in command.`,
        `Our two-inspector pre-listing walkthrough evaluates the exact structural, infrared thermal, 4K aerial roof, and mechanical assemblies a buyer's team will examine across ${city}.`,
        `Preparing a ${medVal} house for MLS launch in ${county} County works smoother when major safety or moisture defects are documented and resolved before the first showing.`
      ]),
      p2: pick('p2', [
        `Fixing affordable safety items with your chosen contractor in ${city} prevents rushed buyer credit demands that often run triple actual trade cost.`,
        `Listing agents across ${county} County pair pre-listing reports with repair invoices to reassure buyers and cut days on market in ${zTxt}.`,
        `Pre-listing inspections in ${city} start From $345 for single-family houses and townhomes and From $295 for condos, delivered same day.`,
        `Knowing roof age, HVAC delta-T, and panel condition upfront helps ${city} sellers price cleanly and hold net proceeds at the closing table.`
      ]),
      p3: pick('p3', [
        `In competitive ${city} neighborhoods (${units} total dwellings, ${det} detached), an unexpected crawlspace leak or obsolete breaker panel discovered during a buyer's 10-day option period regularly triggers contract termination or heavy price cuts.`,
        `Our pre-market report gives ${zTxt} homeowners a clear divide between urgent safety items worth fixing immediately and cosmetic wear better handled through transparent Georgia Seller Property Disclosures.`,
        `Both calibrated thermal imaging and 4K aerial roof imagery come standard on every ${city} seller evaluation so you see the exact evidence a buyer's inspector will produce.`
      ]),
      p4: pick('p4', [
        `Before your ${city} pre-listing appointment, replace burned-out bulbs, clear utility closets around water heaters and furnaces, and keep attic stairs accessible so zero areas read as restricted.`,
        `Sharing completed licensed-contractor receipts alongside our ${zTxt} pre-market report gives buyer agents hard assurance and curbs nitpicky renegotiation requests.`,
        `In ${county} County resale markets where buyers compare multiple listings in one weekend, proactive pre-listing repairs remove the biggest obstacle to fast, clean closings.`
      ]),
      p5: pick('p5', [
        `On ${city} resale homes (${medVal} median value, ${pre80} built before 1980), addressing roof boot cracks, minor plumbing drips, and electrical labeling ahead of contract prevents buyers from inflating ${zTxt} closing-credit demands.`,
        `When ${county} County buyers tour a ${city} house (${units} dwellings, ${own} owner-occupied) backed by a clean two-inspector report and trade receipts, offers move through due diligence with far fewer surprises.`,
        `Pre-listing thermal scans and 4K aerial roof views give ${city} homeowners and listing agents (${pop} residents) transparent pricing ammunition before the first weekend open house in ${zTxt}.`,
        `Resolving flagged safety and drainage defects on your own schedule in ${city} (${medYr} median build year) keeps trade costs predictable instead of surrendering rushed seller concessions.`
      ]),
      faqs: [
        { q: pick('q1', [`Does a pre-listing inspection help ${city} sellers prevent renegotiation price drops?`, `Why should ${city} homeowners inspect before going live on MLS?`, `How does a pre-market inspection protect equity on a ${city} sale?`]), a: pick('a1', [`Yes. Spotting roof, electrical, or moisture defects before listing a ${medVal} ${city} home lets you price accurately or repair safety items affordably instead of conceding inflated buyer credits under deadline.`, `Discovering active leaks, double-tapped breakers, or aged HVAC units before showings in ${county} County cuts out surprise buyer demands during Georgia due diligence.`, `Sellers in ${zTxt} who resolve safety findings upfront keep their own contractor pricing and avoid last-minute closing extensions.`]) },
        { q: pick('q2', [`Should ${city} sellers repair every item on a pre-listing inspection report?`, `What pre-listing repairs give ${city} sellers the highest return before MLS?`, `Do I have to disclose pre-listing findings when selling in ${city}, GA?`]), a: pick('a2', [`Prioritize active water leaks, electrical safety faults, missing GFCIs, and HVAC failures first in ${city} (${zTxt}). Minor cosmetic wear can simply be disclosed while major defects stay off the negotiation table.`, `Focus on low-cost, high-friction items like GFCI outlets, TPR discharge pipes, loose handrails, roof flashing caulk, and HVAC servicing before ${county} County showings begin.`, `Georgia sellers must disclose known material defects; addressing safety items with paid receipts turns a disclosure into buyer confidence on your ${city} listing.`]) },
        { q: pick('q3', [`How early before listing photos should ${city} sellers schedule an inspection?`, `What does a pre-listing home inspection cost in ${city}, GA?`, `Do ${city} pre-listing visits include aerial roof and infrared thermal scans?`]), a: pick('a3', [`Book 2 to 3 weeks ahead of MLS photography in ${city} (${zTxt}) so you have unhurried time to gather trade quotes and finish any repairs before buyers walk through.`, `Single-family pre-listing inspections in ${city} start and townhomes From $345, or condos From $295, led by two certified inspectors with 24-hour digital reports.`, `Yes. Calibrated thermal scans and 4K aerial roof imagery are included at no extra fee on every ${county} County seller evaluation.`]) }
      ]
    }),
    'sewer-scope-inspection': () => ({
      p1: pick('p1', [
        `Pushing a 200-foot self-leveling fiber-optic camera down the main drain in ${city} (${zTxt}) exposes cracked clay tile, heavy cast-iron flaking, tree-root balls, and sunken PVC bellies buried beneath yards that visual checks miss.`,
        `With ${pre80} of ${city}'s ${units} dwellings built prior to 1980 (${topEra} dominant era), aging sewer laterals running to ${county} County street taps routinely hide root intrusions and offset joints.`,
        `Even across newer ${city} subdivisions (${y20} built 2020+), grading equipment often crushes Schedule 40 PVC or leaves gravel and construction debris lodged inside buried lines.`,
        `Underground drain failures on a ${medVal} ${zTxt} purchase stay completely invisible inside the house until slow drains back up after closing; a fiber-optic push documents the entire buried pipe before contingencies expire.`
      ]),
      p2: pick('p2', [
        `Distance counters stamped directly onto your ${city} HD video show plumbers exact depth and footage from the house cleanout, speeding repair estimates during due diligence.`,
        `Call (678) 480-2110 for Quote to add a sewer lateral scope to your ${zTxt} inspection and protect your purchase from five-figure yard excavation.`,
        `Every sewer scope in ${county} County delivers shareable video footage showing pipe material transitions from house foundation all the way to the municipal tap.`,
        `Documenting standing water, offset clay joints, or cast-iron corrosion gives ${city} buyers hard video evidence for Georgia closing-credit negotiations.`
      ]),
      p3: pick('p3', [
        `Mature oak and pine root systems across ${city}'s ${det} detached lots seek moisture inside tiny mortar cracks along terracotta and cast-iron laterals, turning minor seepage into full blockage within months.`,
        `Expansive ${county} County red clay shifts vertically during drought and heavy rain cycles, creating low-slope pipe bellies beneath ${city} driveways and patios that trap solids.`,
        `Whether evaluating a ${medYr}-era resale home or a brand-new build in ${zTxt}, running our 200-foot camera before closing takes under an hour and removes one of real estate's costliest blind spots.`
      ]),
      faqs: [
        { q: pick('q1', [`Where does the sewer camera enter a property in ${city}, GA?`, `Do I need an exterior cleanout for a ${city} sewer scope?`, `How far does your fiber-optic sewer camera travel in ${city}?`]), a: pick('a1', [`We enter through an accessible exterior or basement cleanout cap in ${city} (${zTxt}) and push up to 200 feet to the street main or septic inlet. Call (678) 480-2110 for Quote.`, `Most ${county} County homes have a 3-inch or 4-inch cleanout near the foundation or basement stack; our technicians locate accessible cleanouts before running the line in ${city}.`, `Our 200-foot rigid push-rod camera reaches from the house cleanout across the yard to the ${city} municipal tap, recording HD video with live footage markers.`]) },
        { q: pick('q2', [`Should buyers scope the sewer line on a newer ${city} house?`, `What pipe materials fail most often in ${city} sewer scopes?`, `Can a sewer camera spot hidden bellies under ${city} driveways?`]), a: pick('a2', [`Yes. Even on ${y20} post-2020 ${city} lots, heavy site machinery can crack PVC elbows or bury construction mortar inside drain runs. Call (678) 480-2110 for Quote.`, `Across ${city}'s ${pre80} pre-1980 housing stock, corroded cast iron, offset vitrified clay tile, and brittle Orangeburg pitch-fiber lines produce the highest replacement bills.`, `Yes. While running water through the drain in ${zTxt}, our self-leveling camera head clearly shows submerged bellies where clay soil movement caused the lateral to sag.`]) },
        { q: pick('q3', [`How do ${city} buyers receive their sewer lateral inspection video?`, `How do I get pricing for a sewer scope in ${city}, GA?`, `Can plumbers quote repairs straight from your ${city} sewer video?`]), a: pick('a3', [`You receive a shareable digital HD video link paired with exact distance markers and written findings within 24 hours in ${city} (${zTxt}).`, `Because lateral access and property layout vary across ${county} County, Call (678) 480-2110 for Quote to bundle a sewer scope with your inspection or book standalone.`, `Yes. Licensed ${city} plumbers use our footage-stamped video to identify material type, blockage distance, and spot-repair vs full-liner options quickly.`]) }
      ]
    }),
    'radon-testing': () => ({
      p1: pick('p1', [
        `Indoor radon gas rises from uranium-bearing Piedmont granite through hairline slab cracks, basement wall seams, and vented crawlspaces across ${city} (${county} County, ${radon}).`,
        `Unlike passive charcoal vials that give a single averaged estimate, calibrated electronic continuous monitors capture 48 consecutive hourly pCi/L readings plus humidity and tilt-tamper checks inside your ${city} (${zTxt}) home.`,
        `Two neighboring houses in ${city}'s ${units}-unit housing stock (${medYr} median year) can register 1.2 pCi/L and 8.6 pCi/L during the same week; 48-hour electronic monitoring is the sole reliable way to know.`,
        `Protecting indoor air on a ${medVal} ${zTxt} purchase starts with testing the lowest livable level before closing so radon fan costs stay in seller talks instead of your own budget.`
      ]),
      p2: pick('p2', [
        `Keep windows and outside doors closed (beyond quick normal entry) for 12 hours before and throughout the 48-hour test in ${city} so readings follow EPA home-sale rules.`,
        `When your ${zTxt} average reaches 4.0 pCi/L or higher, our hourly report backs up a seller credit for a radon system right away. Call (678) 480-2110 for Quote.`,
        `Barometric swings and storm fronts across ${county} County can spike hourly soil-gas pressure; electronic continuous logging captures peaks that single-point tests miss.`,
        `Pickup at hour 48 produces an on-site electronic graph ready to attach to your ${city} due-diligence amendment the same day.`
      ]),
      p3: pick('p3', [
        `Both finished basements and ground-level concrete slabs across ${city}'s ${det} detached and ${att} attached properties can draw radon upward through stack effect whenever HVAC systems run.`,
        `Because ${city} sits in ${radon}, EPA guidance recommends verifying indoor levels during every real estate transaction regardless of whether a home was built before 1980 (${pre80}) or after 2020 (${y20}).`,
        `Call (678) 480-2110 for Quote to place our continuous monitor two days ahead of your ${zTxt} inspection so pickup lines up cleanly with your walkthrough.`
      ]),
      faqs: [
        { q: pick('q1', [`What closed-house rules apply during a 48-hour radon test in ${city}?`, `Can the AC or furnace run during radon monitoring in ${city}?`, `How do you detect window tampering during a ${city} radon test?`]), a: pick('a1', [`Exterior windows and doors must stay closed (beyond normal entry and exit) starting 12 hours before setup through all 48 hours in ${city} (${zTxt}), with HVAC operating normally. Call (678) 480-2110 for Quote.`, `Yes. Central heating and cooling run normally during ${county} County radon testing; only fresh-air ventilation dampers or whole-house attic fans should remain off for 48 hours.`, `Our continuous radon monitors track hourly barometric pressure, temperature, humidity, and motion alerts inside ${city} homes so unusual ventilation shifts show immediately.`]) },
        { q: pick('q2', [`How quickly are electronic radon monitor results ready in ${city}, GA?`, `What radon level calls for a radon fan in ${city}?`, `Can slab homes without basements test high for radon in ${city}?`]), a: pick('a2', [`Electronic continuous monitors generate hourly pCi/L graphs immediately at pickup after 48 hours in ${county} County with zero waiting for mail-in labs.`, `The U.S. EPA recommends installing a sub-slab radon vent system at 4.0 pCi/L or higher, and considering one between 2.0 and 3.9 pCi/L across ${city} (${radon}).`, `Yes. Slab-on-grade houses in ${zTxt} pull soil gas through plumbing openings, expansion seams, and concrete cracks just as easily as basement homes.`]) },
        { q: pick('q3', [`How do I schedule 48-hour radon testing alongside a ${city} home inspection?`, `Why choose electronic CRM monitoring over hardware-store radon kits in ${city}?`, `How do I get a quote for radon testing in ${city}, GA?`]), a: pick('a3', [`Call (678) 480-2110 for Quote to coordinate drop-off 48 hours before or on your ${city} inspection date so results clear well ahead of Georgia due-diligence deadlines.`, `Electronic continuous monitors log 48 hourly data points and tamper telemetry accepted by ${county} County closing attorneys, unlike passive mail-in canisters.`, `Because setup and retrieval routing varies across ${zTxt} and ${county} County, Call (678) 480-2110 for Quote for standalone or bundled radon testing.`]) }
      ]
    }),
    'termite-inspection': () => ({
      p1: pick('p1', [
        `Warm, moist ${county} County soils sustain year-round eastern subterranean termite colonies that reach ${city} (${zTxt}) framing through expansion seams, foundation piers, and stucco edges touching grade.`,
        `Coordinated with licensed Georgia pest partners, our WDO evaluation probes sill plates, floor joists, crawlspace girders, and exterior wood trim across ${city}'s ${det} detached and ${att} attached stock.`,
        `Because ${pre80} of ${city}'s ${units} homes date prior to 1980, moisture-softened crawlspace lumber and older chemical drill marks require careful checking for wood-decay fungus and powderpost beetles.`,
        `Protecting a ${medVal} purchase in ${zTxt} means confirming active wood-destroying insects and past structural damage before mortgage underwriting clears closing.`
      ]),
      p2: pick('p2', [
        `Mortgage underwriters for FHA, VA, and conventional loans across ${city} require the Official Georgia Wood Infestation Inspection Report on approved state forms prior to funding.`,
        `Call (678) 480-2110 for Quote to coordinate WDO clearance alongside your ${zTxt} home inspection so lender paperwork stays right on schedule.`,
        `Our partner inspection separates active insect infestations from previous damage and conducive moisture conditions so ${county} County buyers negotiate treatments cleanly.`,
        `Same-visit scheduling avoids juggling separate pest appointments during tight ${city} due-diligence windows.`
      ]),
      p3: pick('p3', [
        `Mulch beds piled against siding, leaking porch steps, and unvented dirt crawlspaces across ${city} (${medYr} median build year) create prime subterranean mud-tube highways right into band joists.`,
        `Even newer ${city} builds (${y20} post-2020) lose soil-treatment continuity when landscaping, patio pours, or fence posts disturb perimeter termiticide barriers.`,
        `Pairing licensed Georgia WDO clearance with crawlspace moisture readings gives ${zTxt} buyers both lender paperwork and confidence about the framing.`
      ]),
      faqs: [
        { q: pick('q1', [`How long is an Official Georgia Wood Infestation Report valid for ${city} closings?`, `Do VA and FHA loans require a termite clearance letter in ${city}, GA?`, `Who signs the Official Georgia WDO Report for ${city} properties?`]), a: pick('a1', [`Most Georgia mortgage lenders accept the Official Wood Infestation Report for 30 to 90 days prior to closing in ${city} (${zTxt}). Call (678) 480-2110 for Quote.`, `VA loans and many FHA or conventional underwriters across ${county} County require a clean state WDO report before releasing closing funds in ${city}.`, `Official Georgia Wood Infestation Inspection Reports are executed through licensed Georgia pest-control partners coordinated directly with your ${city} appointment.`]) },
        { q: pick('q2', [`What wood-destroying organisms are checked in a ${city} WDO inspection?`, `Does a ${city} termite inspection check for crawlspace wood-decay fungus?`, `What conducive conditions trigger flags on a ${city} termite report?`]), a: pick('a2', [`The Georgia state clearance checks eastern subterranean termites, drywood termites, powderpost beetles, old house borers, and wood-decaying fungi across accessible ${city} framing.`, `Yes. Subfloor wood moisture above 19% supports fungal rot on ${city}'s ${pre80} pre-1980 crawlspace joists and is explicitly documented on Georgia WDO forms.`, `Wood-to-soil contact, heavy mulch against foundations, stucco below grade, and standing crawlspace moisture are common ${county} County findings flagged for correction.`]) },
        { q: pick('q3', [`Can I bundle termite clearance with my ${city} home inspection?`, `How do I get pricing for a WDO termite inspection in ${city}, GA?`, `What happens if active termites are found during ${city} due diligence?`]), a: pick('a3', [`Yes. Coordinating both visits in ${city} (${zTxt}) keeps lockbox access simple and keeps your Georgia option period on track. Call (678) 480-2110 for Quote.`, `Because foundation footprint and crawlspace access vary across ${county} County, Call (678) 480-2110 for Quote for standalone or bundled WDO coordination.`, `Active findings give ${city} buyers documented grounds to request licensed perimeter treatment and structural framing repair before closing.`]) }
      ]
    }),
    'mold-testing': () => ({
      p1: pick('p1', [
        `Humid Georgia summers pull damp outdoor air into vented ${city} (${zTxt}) crawlspaces and leaky wall cavities, feeding concealed fungal growth behind sheetrock and around HVAC cooling coils.`,
        `Our mold and air test collects indoor spore-trap samples from living areas and basements alongside a fresh ${city} outdoor sample for independent AIHA-accredited lab counts.`,
        `Combining laboratory spore analysis with calibrated infrared moisture scanning across ${city}'s ${medYr}-era dwellings shows both airborne spore elevations and the exact moisture source behind them.`,
        `Evaluating musty basements, past roof stains, or damp crawlspaces on a ${medVal} ${zTxt} property turns subjective odor worries into objective laboratory numbers.`
      ]),
      p2: pick('p2', [
        `Accredited lab reports break down spore genera (including Cladosporium, Penicillium/Aspergillus, and Stachybotrys) against same-day ${county} County outdoor controls.`,
        `Call (678) 480-2110 for Quote to schedule air-cassette or surface-swab mold sampling in ${city} whenever water stains, musty smells, or crawlspace dampness surface.`,
        `Because we do independent testing with zero mold-cleanup upsells, ${zTxt} buyers and homeowners get honest lab numbers.`,
        `Pairing surface tape-lifts with indoor air cassettes confirms whether visible framing discoloration in ${city} is active microbial growth or inactive staining.`
      ]),
      p3: pick('p3', [
        `With ${pre80} of ${city}'s ${units} units predating 1980 and warm summer dew points across ${county} County, stack-effect airflow pulls up to half of crawlspace air straight into first-floor rooms.`,
        `Moisture meters and thermal scans trace cold damp spots behind ${city} showers, windows, and HVAC ducts so contractors fix the actual water source.`,
        `Every sample ships under chain-of-custody to an independent AIHA-accredited lab so ${zTxt} buyers, tenants, and listing agents get defensible documentation.`
      ]),
      faqs: [
        { q: pick('q1', [`Why take an outdoor control air sample during mold testing in ${city}?`, `What spore types does an accredited lab identify for ${city} homes?`, `Should I choose air cassettes or surface swabs in ${city}, GA?`]), a: pick('a1', [`Outdoor Georgia air always carries background fungal spores; comparing indoor ${city} (${zTxt}) zones against a same-day outdoor baseline tells the lab whether indoor growth is amplifying counts. Call (678) 480-2110 for Quote.`, `Independent AIHA-accredited labs quantify indoor-vs-outdoor counts across Cladosporium, Aspergillus/Penicillium, Chaetomium, and Stachybotrys markers in ${county} County.`, `Air cassettes measure breathable airborne spores across a room in ${city}, while surface swabs confirm exact genus on visible crawlspace or drywall spots; many buyers pair both.`]) },
        { q: pick('q2', [`When do ${city} mold lab results come back?`, `Do you also do mold cleanup in ${city}, GA?`, `Can mold testing find hidden wall leaks in ${city} houses?`]), a: pick('a2', [`Independent AIHA-accredited lab results normally arrive in 24 to 48 business hours after sample delivery from ${county} County.`, `No. Foresight only does unbiased testing and leak tracing in ${city} (${zTxt}), so you never have to worry about a cleanup sales pitch.`, `Yes. We pair air sampling with infrared thermal cameras and moisture meters to find hidden leaks or condensation inside ${city} walls.`]) },
        { q: pick('q3', [`How many air samples should I order for a ${city} home?`, `How do I get pricing for mold and indoor air testing in ${city}?`, `When is mold sampling recommended during ${city} due diligence?`]), a: pick('a3', [`Most ${city} (${zTxt}) screenings use one outdoor baseline plus two to three interior cassettes targeting basements, crawlspaces, and primary living floors. Call (678) 480-2110 for Quote.`, `Pricing scales with total air cassettes and swab samples needed for your ${county} County property; Call (678) 480-2110 for Quote.`, `Order lab sampling in ${city} whenever you notice musty odors, past plumbing leaks, elevated crawlspace humidity, or unverified basement staining.`]) }
      ]
    }),
    'pool-inspection': () => ({
      p1: pick('p1', [
        `Backyard pools and attached spas across ${city} (${zTxt}) combine water, high-amp electrical circuits, gas or heat-pump heaters, and expansive ${county} County clay soils beneath concrete decks.`,
        `We test NEC Article 680 pool safety bonding, underwater light GFCI trips, variable-speed pump seals, filter pressure, saltwater cells, skimmers, and gate latches across ${city}'s ${medVal} housing market.`,
        `On ${city}'s ${det} detached lots (${medYr} median build year), hidden plumbing manifold leaks, cracked plaster shells, and shifted pool-deck coping routinely trigger five-figure post-closing bills if left unchecked.`,
        `Evaluating equipment pads, automation relays, and perimeter child barriers in ${zTxt} gives buyers documented safety and mechanical clarity before Georgia due diligence ends.`
      ]),
      p2: pick('p2', [
        `Spotting an unbonded light niche, leaking heater core, or delaminating plaster before closing shields ${city} buyers from costly surprise repairs. Call (678) 480-2110 for Quote.`,
        `Bundling a pool and spa review with your ${zTxt} home inspection produces one clear, photo-backed report within 24 hours.`,
        `Equipment-pad pressure checks and electrical safety tests give ${county} County buyers solid proof to negotiate repair credits before closing.`,
        `Clear pool documentation separates immediate electrical or fence safety hazards from seasonal cosmetic maintenance in ${city}.`
      ]),
      p3: pick('p3', [
        `Mastic expansion-joint splits around ${city} pool decks let rainwater saturate ${county} County red clay underneath coping stones, accelerating structural deck settlement and tile-line cracks.`,
        `Our NEC 680 review verifies bonded ladders, handrails, pumps, heaters, and wet-niche light junction boxes across ${zTxt} gunite, fiberglass, and vinyl-liner pools.`,
        `Call (678) 480-2110 for Quote to schedule pool and spa testing alongside your residential evaluation or as a standalone ${city} visit.`
      ]),
      faqs: [
        { q: pick('q1', [`Can a backyard pool be inspected in winter or when cloudy in ${city}, GA?`, `What pool electrical safety checks do you run in ${city}?`, `Does a pool inspection include attached hot tubs and spas in ${city}?`]), a: pick('a1', [`We inspect pumps, heaters, NEC 680 bonding, decking, and barrier gates year-round in ${city} (${zTxt}), though clear unfrozen water allows complete underwater shell and light visibility. Call (678) 480-2110 for Quote.`, `We verify NEC Article 680 bonding lugs, GFCI trip response on underwater lights and pad outlets, junction-box height, and grounded disconnect switches across ${county} County.`, `Yes. Spillover spas, blower switches, heater bypass valves, and automated actuators are evaluated alongside the main pool in ${city}.`]) },
        { q: pick('q2', [`What defects turn up most often on ${city} pool inspections?`, `Do you inspect pool fencing and child-safety barrier gates in ${city}?`, `Can a pool inspection detect leaking pumps or cracked coping in ${city}?`]), a: pick('a2', [`Missing GFCI light protection, broken bonding wires, worn pump shaft seals, cracked deck mastic, and gates failing to self-latch are our top ${county} County findings.`, `Yes. We verify self-closing, self-latching perimeter gates, latch elevation, door alarms where applicable, and VGB dual anti-entrapment drain covers in ${city} (${zTxt}).`, `We run pumps and heaters under normal pressure to identify shaft-seal drips, filter leaks, skimmer cracks, and displaced coping stones across ${city} properties.`]) },
        { q: pick('q3', [`How do I get pricing for a pool and spa inspection in ${city}?`, `How quickly do ${city} pool inspection reports arrive?`, `Is a pool check automatically included in a standard ${city} home inspection?`]), a: pick('a3', [`Because pool systems range from basic vinyl basins to automated saltwater gunite spas in ${county} County, Call (678) 480-2110 for Quote.`, `Photo-backed pool and spa reports arrive within 24 hours (typically same evening) in ${city} (${zTxt}) ready for Georgia due-diligence talks.`, `Swimming pools and spas are specialized mechanical systems quoted separately from standard residential inspections; Call (678) 480-2110 for Quote to bundle both in ${city}.`]) }
      ]
    }),
    'commercial-property-inspection': () => ({
      p1: pick('p1', [
        `Commercial buyers acquiring retail strip centers, flex warehouses, offices, or multifamily buildings in ${city} (${zTxt}, ${pop} residents) rely on Property Condition Assessments covering roof membranes, RTUs, 3-phase switchgear, and site drainage.`,
        `Our commercial building review logs deferred maintenance, immediate life-safety hazards, exterior drainage issues, and multi-year capital reserve needs across ${county} County corridors (we do not perform ADA assessments).`,
        `Before closing on a commercial asset in ${city}, two certified inspectors inspect low-slope TPO/EPDM roof ponds, parapet flashing, commercial HVAC heat exchangers, and parking-lot drainage.`,
        `Independent reporting in ${zTxt} gives investors, lenders, and syndication partners verifiable repair tables ahead of commercial financing lock.`
      ]),
      p2: pick('p2', [
        `Every ${city} PCA aligns immediate safety repair ranges with 5-to-10-year capital replacement reserves so lenders and partners underwrite cleanly. Call (678) 480-2110 for Quote.`,
        `Call (678) 480-2110 for Quote with building square footage, roof type, and unit count in ${zTxt} for a custom commercial quote.`,
        `Combining 4K aerial roof views with calibrated infrared electrical panel scans speeds underwriting on ${county} County retail, office, and warehouse acquisitions.`,
        `Clear executive summaries let commercial brokers and attorneys turn needed roof, HVAC, plumbing, or electrical repairs into price reductions in ${city}.`
      ]),
      p3: pick('p3', [
        `Low-slope commercial roofs across ${county} County face intense summer UV load and ponding around scuppers; documenting membrane seams and rooftop unit curb flashing early prevents costly tenant interior leaks.`,
        `Our commercial walkthrough verifies fire-door closers, illuminated exit signage, backflow preventers, asphalt paving fatigue, and stormwater catch basins across ${city}'s active business districts.`,
        `Whether evaluating a single-tenant storefront, medical suite, church, or light-industrial warehouse in ${zTxt}, every PCA is scoped directly to building size and mechanical complexity.`
      ]),
      faqs: [
        { q: pick('q1', [`Does Foresight follow national standards for commercial inspections in ${city}, GA?`, `What commercial property types do you inspect around ${city}?`, `Does a ${city} commercial inspection cover flat TPO and EPDM roofs?`]), a: pick('a1', [`Yes. Our ${city} (${zTxt}) Property Condition Assessments check building exteriors, flat roofs, HVAC, plumbing, electrical systems, and upcoming capital repair costs. Call (678) 480-2110 for Quote.`, `We inspect retail storefronts, strip plazas, office suites, medical spaces, warehouses, churches, and small multifamily assets across ${county} County.`, `Yes. We evaluate low-slope TPO, EPDM, modified-bitumen, and metal roof membranes plus parapet coping, scuppers, and rooftop HVAC curbs in ${city}.`]) },
        { q: pick('q2', [`Do ${city} commercial reports include immediate vs long-term repair tables?`, `Do you inspect 3-phase electrical panels and RTUs in ${city} commercial buildings?`, `How far in advance should buyers book a commercial PCA in ${city}?`]), a: pick('a2', [`Yes. Every ${city} (${zTxt}) report organizes findings into immediate life-safety items and short-to-long-term capital reserve projections for underwriting.`, `We perform visual and calibrated infrared scanning on accessible commercial switchgear, subpanels, rooftop packaged HVAC units, and domestic plumbing risers across ${county} County.`, `Call (678) 480-2110 for Quote as soon as your commercial letter of intent or contract executes in ${city} so tenant-access scheduling stays ahead of due diligence.`]) },
        { q: pick('q3', [`How is a commercial property inspection priced in ${city}, GA?`, `Can you inspect multi-unit investment buildings in ${city}?`, `Do commercial PCA visits in ${city} include site parking and drainage?`]), a: pick('a3', [`Commercial fees depend on gross square footage, roof complexity, unit count, and mechanical equipment in ${county} County; Call (678) 480-2110 for Quote.`, `Yes. We inspect duplexes, fourplexes, mixed-use storefronts, and commercial multifamily buildings across ${city} (${zTxt}).`, `Yes. Asphalt alligator cracking, concrete curbing, retaining walls, and stormwater drainage are all documented in your ${city} PCA (note: we do not perform ADA assessments).`]) }
      ]
    })
  };
  return map[svcSlug] ? map[svcSlug]() : null;
}

function toSlug(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function normalizeServiceSlug(slug) {
  if (slug === 'termite-wdo-inspection') return 'termite-inspection';
  if (slug === 'pool-spa-inspection') return 'pool-inspection';
  if (slug === 'home-buyer-inspection') return 'buyer-inspection';
  return slug;
}

const SERVICE_DEFECT_MAP = {
  'sewer-scope-inspection': [
    {
      title: 'Polybutylene (Quest) Plumbing Defect Evaluation',
      slug: '/defects/polybutylene-pipe-plumbing-defect-inspection',
      desc: 'Micro-fractures, acetal insert fitting degradation, and interior burst hazards in Georgia homes.'
    },
    {
      title: 'Atlanta Red Clay Soil & Foundation Settlement',
      slug: '/blog/atlanta-red-clay-soil-foundation-settlement',
      desc: 'Expansive red clay soil shear forces causing underground sewer lateral bellies and joint offsets.'
    }
  ],
  'radon-testing': [
    {
      title: 'Hidden Dangers of Radon Gas in Georgia Granite',
      slug: '/blog/hidden-dangers-of-radon-gas-georgia',
      desc: 'Radioactive decay across Georgia Piedmont granite belts entering homes through slabs and crawlspaces.'
    },
    {
      title: 'Crawlspace Moisture, Wood Rot & Fungus Guide',
      slug: '/defects/crawlspace-fungus-joist-rot-inspection',
      desc: 'Vented crawlspaces trapping high humidity, wood-rot fungus, and underground radon.'
    }
  ],
  'termite-inspection': [
    {
      title: 'Crawlspace Moisture, Wood Rot & Joist Defect Guide',
      slug: '/defects/crawlspace-fungus-joist-rot-inspection',
      desc: 'Subterranean termite mud tubes and wood rot weakening crawlspace floor framing.'
    },
    {
      title: 'Roof Flashing & Chimney Water Leak Guide',
      slug: '/defects/unsealed-roof-flashing-water-leak-inspection',
      desc: 'Leaks around roof-to-wall flashing and siding joints that attract wood-destroying pests.'
    }
  ],
  'new-construction-inspection': [
    {
      title: 'Roof Flashing & Chimney Water Leak Guide',
      slug: '/defects/unsealed-roof-flashing-water-leak-inspection',
      desc: 'Rushed builder shortcuts, missing kickout flashing, and unsealed roof valleys.'
    },
    {
      title: 'HVAC Heat Exchanger & Air Duct Defect Inspection',
      slug: '/defects/heat-exchanger-hvac-inspection',
      desc: 'Pinched flex ducts, poor airflow, and heating or cooling setup mistakes.'
    }
  ],
  'buyer-inspection': [
    {
      title: 'Federal Pacific & Zinsco Electrical Panel Hazards',
      slug: '/defects/federal-pacific-zinsco-panel-inspection',
      desc: 'Breakers failing to trip under heavy electrical load, loose busbar heat, and panel fire hazards.'
    },
    {
      title: 'Crawlspace Moisture, Wood Rot & Joist Defect Guide',
      slug: '/defects/crawlspace-fungus-joist-rot-inspection',
      desc: 'Elevated Georgia crawlspace humidity, subfloor fungal decay, and structural wood rot checks.'
    },
    {
      title: 'Polybutylene Pipe Plumbing Failure Risks',
      slug: '/defects/polybutylene-pipe-plumbing-defect-inspection',
      desc: 'Pre-1996 residential plumbing systems subject to sudden catastrophic pressure failure.'
    }
  ],
  'pre-listing-inspection': [
    {
      title: 'Federal Pacific & Zinsco Breaker Fire Risks',
      slug: '/defects/federal-pacific-zinsco-panel-inspection',
      desc: 'Identify obsolete panels prior to buyer discovery and negotiation repair escrow demands.'
    },
    {
      title: 'Roof Flashing & Chimney Water Intrusion Analysis',
      slug: '/defects/unsealed-roof-flashing-water-leak-inspection',
      desc: 'Eliminate roof leaks before the buyer submits an inspection contingency amendment.'
    }
  ],
  '11-month-warranty-inspection': [
    {
      title: 'Roof Flashing & Envelope Water Intrusion Inspections',
      slug: '/defects/unsealed-roof-flashing-water-leak-inspection',
      desc: 'Document builder envelope defects and missing flashing while builder warranties remain in force.'
    },
    {
      title: 'HVAC Heat Exchanger & Airflow Balancing',
      slug: '/defects/heat-exchanger-hvac-inspection',
      desc: 'Verify builder HVAC installations meet manufacturer specifications and supply airflow requirements.'
    }
  ],
  'mold-testing': [
    {
      title: 'Crawlspace Moisture, Wood Rot & Fungus Guide',
      slug: '/defects/crawlspace-fungus-joist-rot-inspection',
      desc: 'Mold spore sources in damp crawlspaces rising into living rooms and bedrooms.'
    },
    {
      title: 'Roof Flashing & Chimney Water Leak Guide',
      slug: '/defects/unsealed-roof-flashing-water-leak-inspection',
      desc: 'Active roof-flashing and chimney leaks feeding indoor mold growth behind ceilings and drywall.'
    }
  ],
  'pool-inspection': [
    {
      title: 'Roof Flashing & Yard Drainage Guide',
      slug: '/defects/unsealed-roof-flashing-water-leak-inspection',
      desc: 'Yard drainage slope, retaining wall water pressure, and patio pooling leaks.'
    },
    {
      title: 'Atlanta Red Clay Soil & Foundation Movement',
      slug: '/blog/atlanta-red-clay-soil-foundation-settlement',
      desc: 'Shrinking and swelling Georgia clay affecting pool shells, underground pipes, and decks.'
    }
  ],
  'pre-drywall-inspection': [
    {
      title: 'Roof Flashing & Wall Sheathing Water Leak Guide',
      slug: '/defects/unsealed-roof-flashing-water-leak-inspection',
      desc: 'Inspect house wrap, flashing kickouts, and window pan flashing before drywall seals them.'
    },
    {
      title: 'Aluminum & Branch Circuit Electrical Inspection',
      slug: '/defects/aluminum-wiring-inspection',
      desc: 'Inspect framing wire runs, outlet box setup, and steel nail plates before drywall goes up.'
    }
  ],
  'commercial-property-inspection': [
    {
      title: 'HVAC Heat Exchanger & Commercial Roof Top Units',
      slug: '/defects/heat-exchanger-hvac-inspection',
      desc: 'Commercial rooftop HVAC checks, heat exchanger safety, and airflow testing.'
    },
    {
      title: 'Commercial Roof Flashing & Parapet Leaks',
      slug: '/defects/unsealed-roof-flashing-water-leak-inspection',
      desc: 'Flat roof ponding, scupper drains, and exterior wall leak checks.'
    }
  ]
};

// ---------------------------------------------------------------------------
// Static params – generates 462 routes (6 services x 77 cities)
// ---------------------------------------------------------------------------
export async function generateStaticParams() {
  const services = loadServices();
  const cities = loadCities();

  const params = [];
  for (const service of services) {
    for (const city of cities) {
      params.push({
        service: service.slug,
        city: toSlug(city['City Name']),
      });
    }
  }
  return params;
}

const SERVICE_SOCIAL_IMAGES = {
  'sewer-scope-inspection': '/images/sewer-scope.png',
  'pool-spa-inspection': '/images/pool-inspecting.png',
  'pool-inspection': '/images/pool-inspecting.png',
  'thermal-imaging': '/images/christopher-boykin-thermal-imaging-inspection-atlanta-ga.webp',
  'mold-testing': '/images/christopher-boykin-thermal-imaging-inspection-atlanta-ga.webp',
  'mold-inspection': '/images/christopher-boykin-thermal-imaging-inspection-atlanta-ga.webp',
  'termite-inspection': '/images/crawlspace.png',
  'termite-wdo-inspection': '/images/crawlspace.png',
  '11-month-warranty-inspection': '/images/luxury-home.jpg',
  'pre-listing-inspection': '/images/luxury-home.jpg',
  'new-construction-inspection': '/images/luxury-home.jpg',
  'pre-drywall-inspection': '/images/luxury-home.jpg',
  'commercial-property-inspection': '/images/luxury-home.jpg',
  'buyer-inspection': '/images/two-inspectors-electrical-panel-inspection.jpg',
  'home-buyer-inspection': '/images/two-inspectors-electrical-panel-inspection.jpg',
};

function resolveVerifiedServiceImage(normalizedService, rawService) {
  const rel = SERVICE_SOCIAL_IMAGES[normalizedService] || SERVICE_SOCIAL_IMAGES[rawService];
  if (!rel) return undefined;
  const diskPath = path.join(process.cwd(), 'public', rel.replace(/^\//, ''));
  return fs.existsSync(diskPath) ? rel : undefined;
}

// ---------------------------------------------------------------------------
// Metadata – SEO titles, descriptions, OpenGraph, canonical
// ---------------------------------------------------------------------------
export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const services = loadServices();
  const cities = loadCities();

  const normalizedService = normalizeServiceSlug(resolvedParams.service);
  const serviceData = services.find(s => s.slug === normalizedService);
  const cityData = cities.find(c => toSlug(c['City Name']) === resolvedParams.city);

  if (!serviceData || !cityData) {
    return { title: 'Service Not Found | Foresight Home Inspections' };
  }

  const cityName = cityData['City Name'];
  const county = cityData.County || 'Georgia';
  const serviceName = serviceData.name;
  const { title, description } = buildServiceCitySeoMeta(serviceData, cityName);
  const canonicalUrl = `${SITE_URL}/services/${normalizedService}/${resolvedParams.city}`;
  const isBuyerHub = normalizedService === 'buyer-inspection';

  const socialImage = resolveVerifiedServiceImage(normalizedService, resolvedParams.service);
  const indexable = shouldIndexServiceCity(normalizedService, resolvedParams.city);

  return {
    title: {
      absolute: title,
    },
    description,
    keywords: [
      `${serviceName.toLowerCase()} ${cityName} GA`,
      `top-rated ${serviceName.toLowerCase()} ${cityName} GA`,
      `${serviceName.toLowerCase()} cost ${cityName}`,
      `${serviceName.toLowerCase()} near me ${cityName}`,
      ...(isBuyerHub ? [`certified home inspector ${cityName} GA`, `home inspection ${cityName} GA`] : []),
      `${serviceName.toLowerCase()} ${county} County GA`,
      `foresight home inspections ${cityName}`
    ],
    ...buildSocialMeta({
      title,
      description,
      url: canonicalUrl,
      image: socialImage,
      imageAlt: `${serviceName} in ${cityName}, GA — Foresight Home Inspections`,
    }),
    alternates: {
      canonical: canonicalUrl,
    },
    robots: indexable ? { index: true, follow: true } : { index: false, follow: true },
  };
}

// ---------------------------------------------------------------------------
// Main Page Component
// ---------------------------------------------------------------------------
export default async function ServiceCityPage({ params }) {
  const resolvedParams = await params;
  const services = loadServices();
  const cities = loadCities();

  const normalizedService = normalizeServiceSlug(resolvedParams.service);
  const serviceData = services.find(s => s.slug === normalizedService);
  const cityData = cities.find(c => toSlug(c['City Name']) === resolvedParams.city);

  if (!serviceData || !cityData) {
    notFound();
  }

  const cityName = cityData['City Name'];
  const county = cityData.County || 'Georgia';
  const countySlug = `${toSlug(county)}-county`;
  const zip = cityData.Zip || '';
  const serviceName = serviceData.name;
  const canonicalUrl = `${SITE_URL}/services/${normalizedService}/${resolvedParams.city}`;

  const synthesis = buildServiceCitySynthesis(normalizedService, resolvedParams.city);
  const profile = synthesis?.profile || null;
  const orthoSeed = `${resolvedParams.city}|${normalizedService}|${zip}|${county}`;
  const protocol = buildServiceCityProtocol(normalizedService, cityName, county, zip, profile, orthoSeed);
  const deepSection = buildServiceCityDeepSection(normalizedService, cityName, county, zip, profile, orthoSeed);
  const ui = synthesis?.uiCopy || null;
  const countyCensusList = loadCountyCensus();
  const countyWikidataUri = countyCensusList.find(
    c => c.slug === countySlug || String(c.county || '').toLowerCase() === county.toLowerCase()
  )?.wikidataUri || null;

  // Use the 2 service-differentiated 2024 Census FAQs + 3 service×city FAQs (5 total, >=4 required)
  const baseFaqs = (synthesis?.faqs && synthesis.faqs.length >= 2)
    ? synthesis.faqs.slice(0, 2)
    : serviceData.faqs.slice(0, 2).map(f => ({ q: f.q.replace(/{city}/g, cityName), a: f.a.replace(/{city}/g, cityName) }));
  const processedFaqs = [...baseFaqs, ...(deepSection?.faqs || [])];

  const svcIdx = Math.max(0, services.findIndex(s => s.slug === normalizedService));
  const otherServices = services.filter(s => s.slug !== normalizedService && shouldIndexServiceCity(s.slug, resolvedParams.city));
  const rotatedServices = otherServices.length
    ? [...otherServices.slice(svcIdx % otherServices.length), ...otherServices.slice(0, svcIdx % otherServices.length)]
    : [];
  const buyerSvc = otherServices.find(s => s.slug === 'buyer-inspection');
  const relatedCityServices = [
    ...(buyerSvc ? [buyerSvc] : []),
    ...rotatedServices.filter(s => s.slug !== 'buyer-inspection'),
  ].slice(0, 4);

  const serviceImages = {
    'sewer-scope-inspection': `${SITE_URL}/images/sewer-scope.png`,
    'pool-spa-inspection': `${SITE_URL}/images/pool-inspecting.png`,
    'pool-inspection': `${SITE_URL}/images/pool-inspecting.png`,
    'thermal-imaging': `${SITE_URL}/images/christopher-boykin-thermal-imaging-inspection-atlanta-ga.webp`,
    'mold-testing': `${SITE_URL}/images/christopher-boykin-thermal-imaging-inspection-atlanta-ga.webp`,
    'mold-inspection': `${SITE_URL}/images/christopher-boykin-thermal-imaging-inspection-atlanta-ga.webp`,
    'termite-inspection': `${SITE_URL}/images/crawlspace.png`,
    'termite-wdo-inspection': `${SITE_URL}/images/crawlspace.png`,
    '11-month-warranty-inspection': `${SITE_URL}/images/luxury-home.jpg`,
    'pre-listing-inspection': `${SITE_URL}/images/luxury-home.jpg`,
    'new-construction-inspection': `${SITE_URL}/images/luxury-home.jpg`,
    'pre-drywall-inspection': `${SITE_URL}/images/luxury-home.jpg`,
    'commercial-property-inspection': `${SITE_URL}/images/luxury-home.jpg`,
    'buyer-inspection': `${SITE_URL}/images/two-inspectors-electrical-panel-inspection.jpg`,
    'home-buyer-inspection': `${SITE_URL}/images/two-inspectors-electrical-panel-inspection.jpg`
  };
  const primaryProductImage = serviceImages[normalizedService] || serviceImages[resolvedParams.service] || `${SITE_URL}/images/two-inspectors-electrical-panel-inspection.jpg`;

  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${canonicalUrl}#service`,
    "name": `${serviceName} in ${cityName}, GA`,
    "url": canonicalUrl,
    "image": primaryProductImage,
    "serviceType": serviceName,
    "speakable": {
      "@type": "SpeakableSpecification",
      "cssSelector": ["#aeo-direct-answer", "h1"]
    },
    "provider": {
      "@id": `${SITE_URL}/#business`
    },
    "areaServed": {
      "@type": "City",
      "name": cityName,
      ...(profile?.wikidataUri ? { "sameAs": profile.wikidataUri } : {}),
      ...(zip ? { "postalCode": zip } : {}),
      "geo": {
        "@type": "GeoCoordinates",
        "latitude": cityData.Latitude || "33.7490",
        "longitude": cityData.Longitude || "-84.3880"
      },
      "containedInPlace": {
        "@type": "AdministrativeArea",
        "name": `${county} County`,
        ...(countyWikidataUri ? { "sameAs": countyWikidataUri } : {}),
        "containedInPlace": { "@type": "State", "name": "Georgia" }
      }
    },
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": `${canonicalUrl}#webpage`,
      "url": canonicalUrl,
      "dateModified": "2026-12-08",
      "reviewedBy": {
        "@type": "Person",
        "@id": `${SITE_URL}/#person-christopher-boykin`,
        "name": "Christopher Boykin"
      }
    },
    ...(buildServiceCityOfferSchema(serviceData, canonicalUrl, cityName, false)
      ? { "offers": buildServiceCityOfferSchema(serviceData, canonicalUrl, cityName, false) }
      : {})
  };

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": `${serviceName} Package in ${cityName}, GA`,
    "description": `Two-inspector ${serviceName.toLowerCase()} in ${cityName}, GA led by Certified Master Inspector Christopher Boykin of Foresight Home Inspections. Includes infrared thermal cameras, a digital report within 24 hours, and up to $35,000 in combined protection on qualifying home inspections ($10,000 Elite Master Warranty + $25,000 InterNACHI Honor Guarantee, $0 deductible).`,
    "image": [
      primaryProductImage,
      `${SITE_URL}/images/luxury-home.jpg`,
      `${SITE_URL}/images/Logopng.png`
    ],
    "sku": `FHI-${toSlug(serviceName)}-${toSlug(cityName)}`.toUpperCase(),
    "brand": {
      "@type": "Brand",
      "name": "Foresight Home Inspections, LLC"
    },
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.8",
      "reviewCount": "53",
      "bestRating": "5",
      "worstRating": "1"
    }
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": processedFaqs.map(f => ({
      "@type": "Question",
      "name": f.q,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": f.a.replace(/<[^>]*>/g, '')
      }
    }))
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": SITE_URL },
      { "@type": "ListItem", "position": 2, "name": "Services", "item": `${SITE_URL}/services` },
      { "@type": "ListItem", "position": 3, "name": serviceName, "item": `${SITE_URL}/services/${normalizedService}` },
      { "@type": "ListItem", "position": 4, "name": `${cityName}, GA`, "item": canonicalUrl }
    ]
  };

  // Select nearby indexable cities for footer cross-linking (rotated per city so county peers vary order)
  const countySiblings = cities.filter(c => {
    const cs = toSlug(c['City Name']);
    return cs !== resolvedParams.city && c.County === county && shouldIndexServiceCity(normalizedService, cs);
  });
  const cityRotIdx = cities.findIndex(c => toSlug(c['City Name']) === resolvedParams.city);
  const rotOff = countySiblings.length ? Math.max(0, cityRotIdx) % countySiblings.length : 0;
  const nearbyCities = [...countySiblings.slice(rotOff), ...countySiblings.slice(0, rotOff)].slice(0, 8);

  const PROTECTED_11MO_CITIES = new Set(['acworth', 'alpharetta', 'atlanta', 'kennesaw', 'marietta', 'sandy-springs', 'smyrna', 'woodstock']);
  const keepLegacyDirectAnswer = normalizedService === '11-month-warranty-inspection' && PROTECTED_11MO_CITIES.has(resolvedParams.city);
  const topEraLabel = profile?.topEras?.[0]?.label?.toLowerCase() || 'mixed-era';
  const eraChecks = synthesis?.eraChecks?.primary || ['roof flashing', 'foundation drainage', 'HVAC performance'];
  const buildCityDirectAnswer = () => {
    if (normalizedService === 'buyer-inspection') {
      return (
        <>
          Buying in {cityName}? Foresight inspects {cityName} homes From $345 (condos From $295) with two inspectors on site and an interactive digital report the same day. {cityName} homes lean toward {topEraLabel} construction, so we pay extra attention to {eraChecks[0]}, {eraChecks[1]} and {eraChecks[2]}. Call (678) 480-2110 or check your price with our <Link href="/quote" style={{ color: 'var(--color-red)', textDecoration: 'underline', fontWeight: 600 }}>online quote calculator</Link>.
        </>
      );
    }
    if (normalizedService === 'pre-drywall-inspection') {
      return `Building in ${cityName}? Pre-drywall inspections with Foresight start From $275. Two certified inspectors walk the open framing before insulation and drywall go up, checking ${eraChecks[0]}, ${eraChecks[1]} and ${eraChecks[2]}. You get a photo-backed punch list the same day. Final New Construction checks start From $345.`;
    }
    if (normalizedService === 'new-construction-inspection') {
      return `Closing on a new build in ${cityName}? A final new construction inspection with Foresight starts From $345. Two certified inspectors check the roof, attic, electrical, plumbing, HVAC, and ${eraChecks[0]}, giving you a same-day photo punch list to hand your builder before closing.`;
    }
    if (normalizedService === '11-month-warranty-inspection') {
      return `Approaching year one in your ${cityName} new build? Foresight's 11-month builder warranty inspection starts From $345 (houses and townhomes). Two inspectors document roof flashing, plumbing drips, HVAC wear, and ${eraChecks[0]} in a photo punch list so you can file builder warranty claims before Day 365.`;
    }
    if (normalizedService === 'pre-listing-inspection') {
      return `Listing a home in ${cityName}? A pre-listing inspection with Foresight starts From $345 for a house or townhome and From $295 for a condo. Two inspectors check ${eraChecks[0]}, ${eraChecks[1]} and major systems so you can repair or disclose items before going on the market.`;
    }
    if (normalizedService === 'radon-testing') {
      return `Testing for radon in ${cityName}? Radon testing is quoted by phone at (678) 480-2110 because setup depends on the home. We place a 48-hour continuous electronic monitor in the lowest livable level of your ${county} County home and deliver an hourly EPA report against the 4.0 pCi/L action level.`;
    }
    if (normalizedService === 'sewer-scope-inspection') {
      return `Checking underground drain lines in ${cityName}? Sewer scope pricing is quoted by phone at (678) 480-2110. A camera runs through the main sewer line from the house toward the street so you can see roots, cracks, bellies, or breaks in ${topEraLabel} ${cityName} pipes before closing.`;
    }
    if (normalizedService === 'mold-testing') {
      return `Need mold or air quality testing in ${cityName}? Pricing is quoted by phone at (678) 480-2110 based on sample count. We take indoor air samples and an outdoor control sample for an accredited lab report showing spore types and counts alongside infrared moisture checks.`;
    }
    if (normalizedService === 'termite-inspection') {
      return `Need a termite or WDO letter in ${cityName}? Call (678) 480-2110 for a quote to bundle an Official Georgia Wood Infestation Report with your home inspection. Licensed specialists check crawlspaces, sill plates, and foundations for subterranean termites, beetles, and wood decay.`;
    }
    if (normalizedService === 'pool-inspection') {
      return `Buying a ${cityName} home with a pool or spa? Pool evaluations are quoted by phone at (678) 480-2110. Certified specialists check pumps, filters, heaters, NEC 680 electrical bonding, shell surfaces, and safety barriers before your Georgia due diligence deadline ends.`;
    }
    return `Buying commercial property in ${cityName}? Property Condition Assessments across ${county} County are quoted by phone at (678) 480-2110. Two certified inspectors review flat roofs, rooftop HVAC units, 3-phase electrical panels, plumbing, and exterior drainage (we do not perform ADA assessments), with reserve tables delivered in 24 to 48 hours.`;
  };

  return (
    <>
      {/* ── JSON-LD SCHEMAS ─────────────────────────────────────────── */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, '\\u003c') }}
      />

      {/* ── VISIBLE BREADCRUMB NAVIGATION ───────────────────────────── */}
      <nav aria-label="Breadcrumb" style={{ background: '#f8fafc', padding: '0.75rem 0', borderBottom: '1px solid #e2e8f0' }}>
        <div className="container">
          <ol style={{ listStyle: 'none', display: 'flex', flexWrap: 'wrap', gap: '0.5rem', margin: 0, padding: 0, fontSize: '0.85rem' }}>
            <li><Link href="/" style={{ color: 'var(--color-gray-dark)', textDecoration: 'none' }}>Home</Link></li>
            <li style={{ color: 'var(--color-gray-mid)' }}>/</li>
            <li><Link href="/services" style={{ color: 'var(--color-gray-dark)', textDecoration: 'none' }}>Services</Link></li>
            <li style={{ color: 'var(--color-gray-mid)' }}>/</li>
            <li><Link href={`/services/${normalizedService}`} style={{ color: 'var(--color-gray-dark)', textDecoration: 'none' }}>{serviceName}</Link></li>
            <li style={{ color: 'var(--color-gray-mid)' }}>/</li>
            <li style={{ color: 'var(--color-red)', fontWeight: 600 }}>{cityName}, GA</li>
          </ol>
        </div>
      </nav>

      {/* ── HERO SECTION ───────────────────────────────────────────── */}
      <section className="hero" style={{ padding: '4rem 0 5rem' }}>
        <div className="container hero-content" style={{ position: 'relative', zIndex: 2, textAlign: 'center', maxWidth: '920px' }}>
          <span className="badge" style={{ marginBottom: '1rem', display: 'inline-block' }}>
            {serviceData.icon} {serviceData.badge}
          </span>
          <h1 style={{ fontSize: '2.75rem', marginBottom: '1.25rem', lineHeight: 1.2, color: '#FFFFFF', textShadow: '0 2px 16px rgba(0,0,0,0.6)' }}>
            {serviceData.h1Title ? serviceData.h1Title.replace(/{city}/g, cityName) : `${cityName}, GA ${serviceName}`}: <span style={{ color: 'var(--color-gold)', textShadow: '0 2px 14px rgba(212, 175, 55, 0.35)' }}>{ui?.h1Suffix || 'Certified 2-Inspector Team'}</span>
          </h1>
          <p style={{ maxWidth: '750px', margin: '0 auto 2.5rem', fontSize: '1.15rem', lineHeight: 1.6, color: '#F1F5F9', textShadow: '0 1px 4px rgba(0,0,0,0.6)' }}>
            {synthesis?.headlineSummary || serviceData.heroSub.replace(/{city}/g, cityName)}
          </p>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            {serviceData.price === 'Call for Quote' ? (
              <>
                <a
                  href="tel:6784802110"
                  className="btn btn-primary"
                  style={{ padding: '1rem 2.5rem', fontSize: '1.1rem' }}
                  data-call-source={`pseo_primary_${serviceData.slug}_${resolvedParams.city}`}
                >
                  Call (678) 480-2110 — Instant Quote
                </a>
                <a
                  href={`sms:+16784802110?body=${encodeURIComponent(`Hi Christopher, I need a quote for ${serviceName} in ${cityName}, GA.`)}`}
                  className="btn btn-outline"
                  style={{ padding: '1rem 2.5rem', fontSize: '1.1rem', borderColor: 'var(--color-white)', color: 'var(--color-white)' }}
                >
                  Text for Fast Quote
                </a>
              </>
            ) : (
              <>
                <a
                  href="https://schedulenow.homegauge.com/11ec7d41-999d-45c5-9ccd-df7d23ece8b6/schedule"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                  style={{ padding: '1rem 2.5rem', fontSize: '1.1rem' }}
                >
                  Schedule {serviceName}
                </a>
                <a
                  href="tel:6784802110"
                  className="btn btn-outline"
                  style={{ padding: '1rem 2.5rem', fontSize: '1.1rem', borderColor: 'var(--color-white)', color: 'var(--color-white)' }}
                  data-call-source={`pseo_${serviceData.slug}_${resolvedParams.city}`}
                >
                  Call 678-480-2110
                </a>
              </>
            )}
          </div>
          {serviceData.slug !== 'buyer-inspection' && (
            <p style={{ marginTop: '1.25rem', fontSize: '0.95rem', color: '#E2E8F0' }}>
              Under contract on a resale home in {cityName}? See our primary{' '}
              <Link href={`/services/buyer-inspection/${resolvedParams.city}`} style={{ color: 'var(--color-gold)', fontWeight: 700, textDecoration: 'underline' }}>
                Home Inspection in {cityName}, GA (From $345)
              </Link>.
            </p>
          )}
        </div>
      </section>

      {/* ── AEO / GEO DIRECT ANSWER SUMMARY BOX (AI Overviews & Answer Engines) ── */}
      <section style={{ background: '#f8fafc', padding: '2rem 0', borderBottom: '1px solid #e2e8f0' }}>
        <div className="container" style={{ maxWidth: '950px' }}>
          <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderLeft: '5px solid var(--color-red)', borderRadius: 'var(--radius-md)', padding: '1.5rem', boxShadow: '0 2px 6px rgba(0,0,0,0.03)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <h2 style={{ fontSize: '1.15rem', color: '#0f172a', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {ui?.aeoHeading || `What does a ${serviceName.toLowerCase()} in ${cityName}, GA cost and cover?`}
              </h2>
              <span style={{ fontSize: '0.78rem', background: '#f8fafc', color: '#334155', border: '1px solid #cbd5e1', padding: '0.2rem 0.6rem', borderRadius: '4px', fontWeight: 600 }}>
                Reviewed by Christopher Boykin, CMI #MICB-1082
              </span>
            </div>
            <p id="aeo-direct-answer" style={{ fontSize: '1.02rem', lineHeight: 1.6, color: '#0f172a', fontWeight: 500, margin: '0 0 0.75rem 0' }}>
              {synthesis?.aioCitableBlock || buildCityDirectAnswer()}
            </p>
            <p style={{ fontSize: '0.84rem', color: '#475569', margin: '0 0 0.75rem 0', paddingLeft: '0.7rem', borderLeft: '3px solid #cbd5e1' }}>
              {ui?.aeoSubnote || `Two inspectors working in parallel keep ${cityName} appointments thorough without solo fatigue, and same-day reporting protects your Georgia due diligence clock.`}
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid #f1f5f9', fontSize: '0.875rem', color: '#475569' }}>
              <div><strong>Price:</strong> {serviceData.price}</div>
              <div><strong>Inspectors:</strong> 2 Certified</div>
              <div><strong>Rating:</strong> 4.8★ (53 Reviews)</div>
              <div><strong>Protection:</strong> {serviceData.price === 'Call for Quote' ? '$35K w/ Full Home' : '$35,000 ($0 Ded.)'}</div>
            </div>
            {serviceData.slug !== 'buyer-inspection' && (
              <div style={{ marginTop: '0.75rem', paddingTop: '0.65rem', borderTop: '1px dashed #e2e8f0', fontSize: '0.875rem', color: '#334155' }}>
                Buying a home in {cityName}? View our primary{' '}
                <Link href={`/services/buyer-inspection/${resolvedParams.city}`} style={{ color: 'var(--color-red)', fontWeight: 700, textDecoration: 'underline' }}>
                  Home Inspection &amp; Home Inspector in {cityName}, GA (From $345)
                </Link>{' '}
                guide. &bull; Regional hub:{' '}
                <Link href={`/services/${serviceData.slug}`} style={{ color: 'var(--color-red)', fontWeight: 600, textDecoration: 'underline' }}>
                  {normalizedService === 'commercial-property-inspection'
                    ? 'Commercial Real Estate Due Diligence Inspection Services (Metro Atlanta Hub)'
                    : `Metro Atlanta & Georgia ${serviceName} Hub`}
                </Link>
                {normalizedService === '11-month-warranty-inspection' && county === 'Cobb' && resolvedParams.city !== 'marietta' && (
                  <>
                    {' '}&bull; Marietta &amp; East Cobb:{' '}
                    <Link href="/services/11-month-warranty-inspection/marietta" style={{ color: 'var(--color-red)', fontWeight: 700, textDecoration: 'underline' }}>
                      Builder 11-Month Warranty Inspections in Marietta, GA
                    </Link>
                  </>
                )}
                {['11-month-warranty-inspection', 'pre-listing-inspection', 'commercial-property-inspection'].includes(normalizedService) && (
                  <>
                    {' '}&bull; County guide:{' '}
                    <Link href={`/service-areas/counties/${countySlug}`} style={{ color: '#0f172a', fontWeight: 600, textDecoration: 'underline' }}>
                      {county} County Home Inspections
                    </Link>
                  </>
                )}
                .
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── SERVICE SCOPE, PRICING CARD & PROTOCOL ──────────────────── */}
      <section className="section bg-white">
        <div className="container" style={{ maxWidth: '940px' }}>
          <div className="grid grid-2" style={{ gap: '2.25rem', alignItems: 'start', marginBottom: '2.25rem' }}>
            <div>
              <span className="badge" style={{ background: 'var(--color-red-light)', color: 'var(--color-red)', fontWeight: 600, padding: '0.35rem 0.9rem', borderRadius: '50px', fontSize: '0.82rem', marginBottom: '0.8rem', display: 'inline-block' }}>
                {serviceData.badge} &bull; {cityName}, GA
              </span>
              <h2 style={{ fontSize: '1.7rem', marginBottom: '0.8rem', lineHeight: 1.25 }}>
                {synthesis?.paragraphs?.[0]?.heading || `${serviceName} Scope in ${cityName} (${county} County)`}
              </h2>
              <p style={{ color: 'var(--color-gray-dark)', fontSize: '1rem', lineHeight: 1.7, marginBottom: '0.85rem' }}>
                {synthesis?.paragraphs?.[0]?.body || serviceData.overview.replace(/{city}/g, cityName)}
              </p>
              <p style={{ color: '#475569', fontSize: '0.9rem', lineHeight: 1.55, margin: '0 0 0.5rem' }}>
                <strong>{ui?.standardsLabel || 'Standards:'}</strong> {ui?.standardsLine || serviceData.standards}
              </p>
              <p style={{ color: '#475569', fontSize: '0.9rem', lineHeight: 1.55, margin: 0 }}>
                <strong>{ui?.equipmentLabel || 'Equipment:'}</strong> {ui?.equipmentLine || serviceData.equipment}
              </p>
            </div>

            <div className="card card-premium bg-dark" style={{ background: 'var(--color-dark)', color: 'white', padding: '2rem', textAlign: 'center', borderRadius: 'var(--radius-lg)' }}>
              <h3 style={{ color: 'white', fontSize: '1.35rem', marginBottom: '0.4rem' }}>{serviceName} — {cityName}</h3>
              <div style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--color-gold)', margin: '0.4rem 0', lineHeight: 1.15 }}>
                {serviceData.price}
              </div>
              <p style={{ color: '#E2E8F0', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
                {ui?.cardSub || serviceData.priceDetails}
              </p>
              <ul style={{ textAlign: 'left', listStyle: 'none', padding: 0, margin: '0 0 1.25rem 0', color: '#F8FAFC', fontSize: '0.9rem', display: 'grid', gap: '0.45rem' }}>
                {(ui?.cardBullets || [
                  serviceData.price === 'Call for Quote' ? '$35,000 Combined Warranty — Included when bundled with a Full Residential Inspection' : '$35,000 Combined Protection ($0 Deductible)',
                  'Certified Master Inspector® Led Team',
                  'Interactive Digital Report Within 24 Hours'
                ]).map((b, idx) => (
                  <li key={idx}><span style={{ color: 'var(--color-gold)', fontWeight: 700 }}>✓</span> {b}</li>
                ))}
              </ul>
              <Link href="/quote" className="btn btn-primary" style={{ width: '100%', display: 'block' }}>
                {serviceData.price === 'Call for Quote' ? 'Request Custom Quote' : 'Calculate Instant Quote'}
              </Link>
            </div>
          </div>

          {protocol && (
            <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderLeft: '5px solid var(--color-red)', borderRadius: 'var(--radius-md)', padding: '1.5rem 1.75rem', marginBottom: '2rem' }}>
              <h2 style={{ fontSize: '1.3rem', color: '#0f172a', margin: '0 0 0.75rem' }}>{protocol.heading}</h2>
              {deepSection?.p1 && (
                <p style={{ fontSize: '0.96rem', lineHeight: 1.65, color: '#334155', margin: '0 0 0.85rem' }}>{deepSection.p1}</p>
              )}
              <ul style={{ margin: '0 0 0.9rem', paddingLeft: '1.2rem', display: 'grid', gap: '0.5rem', fontSize: '0.94rem', lineHeight: 1.6, color: '#334155' }}>
                {protocol.checkpoints.map((pt, i) => (
                  <li key={i}>{pt}</li>
                ))}
              </ul>
              {deepSection?.p2 && (
                <p style={{ fontSize: '0.95rem', lineHeight: 1.65, color: '#334155', margin: '0 0 0.7rem' }}>{deepSection.p2}</p>
              )}
              {deepSection?.p3 && (
                <p style={{ fontSize: '0.95rem', lineHeight: 1.65, color: '#334155', margin: '0 0 0.7rem' }}>{deepSection.p3}</p>
              )}
              {deepSection?.p4 && (
                <p style={{ fontSize: '0.95rem', lineHeight: 1.65, color: '#334155', margin: '0 0 0.7rem' }}>{deepSection.p4}</p>
              )}
              {deepSection?.p5 && (
                <p style={{ fontSize: '0.95rem', lineHeight: 1.65, color: '#334155', margin: '0 0 0.75rem' }}>{deepSection.p5}</p>
              )}
              <p style={{ margin: 0, fontSize: '0.9rem', color: '#0f172a', fontWeight: 600 }}>
                Deliverable: {protocol.deliverable}
              </p>
            </div>
          )}

          {synthesis?.localWalkthrough && (
            <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderLeft: '5px solid #0f172a', borderRadius: 'var(--radius-md)', padding: '1.5rem 1.75rem', marginBottom: '2rem' }}>
              <h2 style={{ fontSize: '1.3rem', color: '#0f172a', margin: '0 0 0.75rem' }}>{synthesis.localWalkthrough.heading}</h2>
              {synthesis.localWalkthrough.paragraphs.map((para, idx) => (
                <p key={idx} style={{ fontSize: '0.95rem', lineHeight: 1.65, color: '#334155', margin: '0 0 0.75rem' }}>{para}</p>
              ))}
              <ul style={{ margin: '0 0 0.85rem', paddingLeft: '1.2rem', display: 'grid', gap: '0.45rem', fontSize: '0.92rem', lineHeight: 1.55, color: '#334155' }}>
                {synthesis.localWalkthrough.checkpoints.map((pt, i) => (
                  <li key={i}>{pt}</li>
                ))}
              </ul>
              <p style={{ margin: 0, fontSize: '0.9rem', color: '#0f172a', fontWeight: 600 }}>{synthesis.localWalkthrough.deliverable}</p>
            </div>
          )}

          {synthesis?.fieldFindingsSection && (
            <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: 'var(--radius-md)', padding: '1.5rem 1.75rem', marginBottom: '2rem' }}>
              <h2 style={{ fontSize: '1.3rem', color: '#0f172a', margin: '0 0 0.75rem' }}>{synthesis.fieldFindingsSection.heading}</h2>
              {synthesis.fieldFindingsSection.paragraphs.map((para, idx) => (
                <p key={idx} style={{ fontSize: '0.95rem', lineHeight: 1.65, color: '#334155', margin: idx === synthesis.fieldFindingsSection.paragraphs.length - 1 ? 0 : '0 0 0.8rem' }}>{para}</p>
              ))}
            </div>
          )}

          {synthesis?.neighborComparisonBrief && (
            <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderTop: '4px solid var(--color-gold)', borderRadius: 'var(--radius-md)', padding: '1.5rem 1.75rem', marginBottom: '2rem' }}>
              <h2 style={{ fontSize: '1.28rem', color: '#0f172a', margin: '0 0 0.7rem' }}>{synthesis.neighborComparisonBrief.heading}</h2>
              <p style={{ fontSize: '0.94rem', lineHeight: 1.65, color: '#334155', margin: '0 0 0.85rem' }}>{synthesis.neighborComparisonBrief.concessionLine}</p>
              <ul style={{ margin: '0 0 0.9rem', paddingLeft: '1.2rem', display: 'grid', gap: '0.4rem', fontSize: '0.9rem', lineHeight: 1.55, color: '#334155' }}>
                {synthesis.neighborComparisonBrief.neighborSentences.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ul>
              <ul style={{ margin: '0 0 0.9rem', paddingLeft: '1.2rem', display: 'grid', gap: '0.4rem', fontSize: '0.9rem', lineHeight: 1.55, color: '#334155' }}>
                {synthesis.neighborComparisonBrief.eraReplacementLines.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ul>
              <ul style={{ margin: 0, paddingLeft: '1.2rem', display: 'grid', gap: '0.35rem', fontSize: '0.88rem', lineHeight: 1.5, color: '#475569' }}>
                {synthesis.neighborComparisonBrief.tradeLines.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ul>
            </div>
          )}

          {profile && (
            <div style={{ border: '1px solid #cbd5e1', borderRadius: 'var(--radius-md)', overflow: 'hidden', background: '#ffffff' }}>
              <div style={{ background: '#0f172a', color: '#ffffff', padding: '0.75rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                <h2 style={{ fontSize: '1rem', margin: 0, color: '#ffffff' }}>{ui?.censusTitle || `2024 Census Housing Stock — ${cityName} (${profile.medianYearBuilt} Med. Year • ${fmtMoney(profile.medianHomeValue)} Med. Value)`}</h2>
                <span style={{ fontSize: '0.78rem', color: '#fbbf24', fontWeight: 600 }}>{fmtPct(profile.pctSingleFamilyDetached)} Detached &bull; {profile.radonZoneLabel}</span>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ background: '#f1f5f9', borderBottom: '1px solid #cbd5e1', color: '#0f172a' }}>
                      <th style={{ padding: '0.5rem 0.95rem' }}>{ui?.eraCols?.[0] || `${cityName} Era`}</th>
                      <th style={{ padding: '0.5rem 0.95rem' }}>{ui?.eraCols?.[1] || 'Homes'}</th>
                      <th style={{ padding: '0.5rem 0.95rem' }}>{ui?.eraCols?.[2] || 'Share'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {profile.eraRows.map((row, idx) => (
                      <tr key={row.key} style={{ borderBottom: '1px solid #e2e8f0', background: idx % 2 === 1 ? '#f8fafc' : '#ffffff' }}>
                        <td style={{ padding: '0.45rem 0.95rem', fontWeight: 600, color: '#0f172a' }}>{row.label}</td>
                        <td style={{ padding: '0.45rem 0.95rem', color: '#334155' }}>{fmtNum(row.count)}</td>
                        <td style={{ padding: '0.45rem 0.95rem', fontWeight: 700, color: '#0f172a' }}>{row.sharePct}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p style={{ margin: 0, padding: '0.6rem 1.25rem', fontSize: '0.76rem', color: '#64748b', background: '#f8fafc', borderTop: '1px solid #e2e8f0' }}>
                {synthesis?.sourceCitation || profile.sourceCitation}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ── LOCAL DEFECT RISK MATRIX, REPAIR CREDITS & JURISDICTION ─── */}
      <section className="section bg-gray-light">
        <div className="container" style={{ maxWidth: '940px' }}>
          {synthesis?.paragraphs?.slice(1).map((para, idx) => (
            <div key={idx} className="card" style={{ background: '#ffffff', padding: '1.6rem', borderRadius: 'var(--radius-md)', borderLeft: idx % 2 === 0 ? '4px solid var(--color-red)' : '4px solid var(--color-dark)', marginBottom: '1.25rem' }}>
              <h2 style={{ fontSize: '1.3rem', color: '#0f172a', margin: '0 0 0.55rem' }}>{para.heading}</h2>
              <p style={{ fontSize: '0.97rem', lineHeight: 1.7, color: 'var(--color-gray-dark)', margin: 0 }}>{para.body}</p>
            </div>
          ))}

          {synthesis?.defectRiskMatrix?.length > 0 && (
            <div style={{ marginBottom: '2rem', border: '1px solid #cbd5e1', borderRadius: 'var(--radius-md)', overflow: 'hidden', background: '#ffffff' }}>
              <div style={{ background: '#0f172a', color: '#ffffff', padding: '0.8rem 1.25rem', fontWeight: 700, fontSize: '1rem' }}>
                {ui?.riskMatrixTitle || `${cityName} ${serviceName} Risk Matrix (${county} County${zip ? ` • ZIP ${zip}` : ''})`}
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ background: '#f1f5f9', borderBottom: '1px solid #cbd5e1', color: '#0f172a' }}>
                      <th style={{ padding: '0.55rem 0.85rem' }}>{ui?.riskCols?.[0] || 'System Priority'}</th>
                      <th style={{ padding: '0.55rem 0.85rem' }}>{ui?.riskCols?.[1] || 'Risk'}</th>
                      <th style={{ padding: '0.55rem 0.85rem' }}>{ui?.riskCols?.[2] || 'Local Trigger'}</th>
                      <th style={{ padding: '0.55rem 0.85rem' }}>{ui?.riskCols?.[3] || 'Field Verification'}</th>
                      <th style={{ padding: '0.55rem 0.85rem' }}>{ui?.riskCols?.[4] || 'ZIP Credit Range'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {synthesis.defectRiskMatrix.map((row, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #e2e8f0', background: idx % 2 === 1 ? '#f8fafc' : '#ffffff' }}>
                        <td style={{ padding: '0.55rem 0.85rem', fontWeight: 700, color: '#0f172a' }}>{row.system}</td>
                        <td style={{ padding: '0.55rem 0.85rem', fontWeight: 700, color: row.riskLevel === 'High' ? '#991b1b' : '#b45309' }}>{row.riskLevel}</td>
                        <td style={{ padding: '0.55rem 0.85rem', color: '#334155' }}>{row.localTrigger}</td>
                        <td style={{ padding: '0.55rem 0.85rem', color: '#334155' }}>{row.inspectionCheck}</td>
                        <td style={{ padding: '0.55rem 0.85rem', fontWeight: 700, color: '#0f172a', whiteSpace: 'nowrap' }}>{row.repairCreditRange}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {synthesis?.repairCreditScenarios?.length > 0 && (
            <div style={{ marginBottom: '2rem' }}>
              <h2 style={{ fontSize: '1.4rem', color: '#0f172a', marginBottom: '1rem' }}>
                {ui?.creditHeading || `ZIP ${zip || cityName} Repair Credit Scenarios`}
              </h2>
              <div className="grid grid-3" style={{ gap: '1rem', marginBottom: '1.25rem' }}>
                {synthesis.repairCreditScenarios.map((sc) => (
                  <div key={sc.tradeId} style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderTop: '3px solid var(--color-red)', borderRadius: 'var(--radius-md)', padding: '1.15rem' }}>
                    <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginBottom: '0.25rem' }}>{sc.codeRef}</div>
                    <h3 style={{ fontSize: '1rem', color: '#0f172a', margin: '0 0 0.35rem' }}>{sc.label}</h3>
                    <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--color-red)', marginBottom: '0.4rem' }}>{sc.rangeText}</div>
                    <p style={{ fontSize: '0.86rem', color: '#475569', lineHeight: 1.5, margin: 0 }}>{sc.negotiationNote}</p>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                <Link href="/repair-credit-calculator" className="btn btn-primary" style={{ fontSize: '0.85rem', padding: '0.55rem 1rem' }}>Repair Credit Calculator &rarr;</Link>
                <Link href="/home-system-lifespan-calculator" className="btn btn-outline" style={{ fontSize: '0.85rem', padding: '0.55rem 1rem', background: '#ffffff' }}>System Lifespan Calculator &rarr;</Link>
                <Link href="/defects" className="btn btn-outline" style={{ fontSize: '0.85rem', padding: '0.55rem 1rem', background: '#ffffff' }}>Defect Guides</Link>
                <Link href="/compare" className="btn btn-outline" style={{ fontSize: '0.85rem', padding: '0.55rem 1rem', background: '#ffffff' }}>Inspector Comparisons</Link>
              </div>
            </div>
          )}

          <div className="card" style={{ background: '#ffffff', padding: '1.5rem', borderRadius: 'var(--radius-md)', borderTop: '4px solid var(--color-red)' }}>
            {synthesis?.fieldTelemetryNote && (
              <p style={{ fontSize: '0.93rem', lineHeight: 1.6, color: '#0f172a', marginBottom: '0.9rem', background: '#f8fafc', padding: '0.7rem 1rem', borderRadius: '6px', borderLeft: '3px solid var(--color-gold)' }}>
                {synthesis.fieldTelemetryNote}
              </p>
            )}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
              <Link href={`/service-areas/counties/${countySlug}`} style={{ color: 'var(--color-red)', fontWeight: 700, fontSize: '0.9rem', textDecoration: 'underline' }}>
                {county} County Hub &rarr;
              </Link>
              <Link href={`/service-areas/${resolvedParams.city}`} style={{ color: '#0f172a', fontWeight: 600, fontSize: '0.9rem', textDecoration: 'underline' }}>
                {cityName} Risk Guide &rarr;
              </Link>
              {profile?.exactNeighborhoods?.map((n) => (
                shouldIndexNeighborhood(n.slug) ? (
                  <Link key={n.slug} href={`/neighborhoods/${n.slug}`} style={{ fontSize: '0.84rem', background: '#f1f5f9', color: '#0f172a', padding: '0.25rem 0.65rem', borderRadius: '999px', textDecoration: 'none', border: '1px solid #cbd5e1' }}>
                    {n.name}
                  </Link>
                ) : (
                  <span key={n.slug} style={{ fontSize: '0.84rem', background: '#f8fafc', color: '#475569', padding: '0.25rem 0.65rem', borderRadius: '999px', border: '1px solid #e2e8f0' }}>
                    {n.name}
                  </span>
                )
              ))}
            </div>
          </div>
        </div>
      </section>

      <LocalDispatchTelemetryCard cityName={cityName} citySlug={resolvedParams.city} countyName={county} zip={zip} />

      <section className="section bg-white" style={{ padding: '2.5rem 0' }}>
        <div className="container" style={{ maxWidth: '940px' }}>
          <h2 style={{ fontSize: '1.35rem', color: '#0f172a', marginBottom: '1rem', textAlign: 'center' }}>
            {cityName}, GA Service Territory Map ({county} County)
          </h2>
          <div style={{ width: '100%', height: '290px', borderRadius: 'var(--radius-md)', overflow: 'hidden', border: '1px solid #e2e8f0' }}>
            <iframe
              title={`Foresight Home Inspections ${serviceName} - ${cityName}, GA`}
              width="100%"
              height="100%"
              style={{ border: 0 }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              src={`https://maps.google.com/maps?q=${encodeURIComponent(`${cityName}, GA`)}&t=&z=12&ie=UTF8&iwloc=&output=embed`}
            />
          </div>
        </div>
      </section>

      {/* ── FAQ ACCORDION (CITY-COHORT DIFFERENTIATED) ──────────────── */}
      <section className="section bg-white" style={{ borderTop: '1px solid #e2e8f0' }}>
        <div className="container" style={{ maxWidth: '880px' }}>
          <div className="section-title text-center">
            <h2>{ui?.faqHeading || `${serviceName} FAQs for ${cityName}, GA`}</h2>
          </div>
          <div>
            {processedFaqs.map((faq, i) => (
              <details
                key={i}
                style={{
                  border: '1px solid var(--color-gray-mid)',
                  borderRadius: 'var(--radius-md)',
                  marginBottom: '0.85rem',
                  padding: '1.1rem 1.35rem',
                  background: 'var(--color-gray-light)',
                }}
              >
                <summary style={{ fontWeight: 700, cursor: 'pointer', fontSize: '1.05rem', color: 'var(--color-dark)' }}>
                  {faq.q}
                </summary>
                <div
                  style={{ marginTop: '0.75rem', marginBottom: 0, lineHeight: 1.7, color: 'var(--color-gray-dark)', fontSize: '0.97rem' }}
                  dangerouslySetInnerHTML={{ __html: faq.a }}
                />
              </details>
            ))}
          </div>
        </div>
      </section>

      <FieldVisualProofStrip
        locationLabel={`${cityName}, GA`}
        countyName={county}
        canonicalUrl={canonicalUrl}
      />

      <PractitionerProofCard
        cityName={cityName}
        citySlug={resolvedParams.city}
        countyName={county}
      />

      <CityYouTubeProofCard
        citySlug={cityData.Slug}
        serviceSlug={serviceData.slug}
        cityName={cityData['City Name']}
      />

      {/* ── SIBLING SERVICES, DIAGNOSTIC GUIDES & NEARBY COMMUNITIES ── */}
      <section className="section bg-gray-light" style={{ borderTop: '1px solid var(--color-gray-mid)' }}>
        <div className="container" style={{ maxWidth: '940px' }}>
          <div style={{ marginBottom: '2rem' }}>
            <h2 style={{ fontSize: '1.3rem', marginBottom: '1rem', color: 'var(--color-dark)', textAlign: 'center' }}>
              {ui?.relatedHeading || `Related ${serviceName} Defect Guides for ${cityName}`}
            </h2>
            <div style={{ display: 'flex', gap: '0.65rem', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '1.15rem' }}>
              {(SERVICE_DEFECT_MAP[normalizedService] || SERVICE_DEFECT_MAP['buyer-inspection']).map((item, idx) => (
                <Link key={idx} href={item.slug} style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderLeft: '4px solid var(--color-red)', borderRadius: 'var(--radius-sm)', padding: '0.6rem 1rem', textDecoration: 'none', color: '#0f172a', fontWeight: 600, fontSize: '0.88rem' }}>
                  {item.title} &rarr;
                </Link>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '0.65rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              {normalizedService === 'termite-inspection' ? (
                <Link href="/services/termite-inspection" className="btn btn-primary" style={{ fontSize: '0.85rem' }}>
                  Georgia Wood Destroying Organism (WDO) &amp; Termite Inspection Hub &rarr;
                </Link>
              ) : normalizedService === 'commercial-property-inspection' ? (
                <Link href="/services/commercial-property-inspection" className="btn btn-primary" style={{ fontSize: '0.85rem' }}>
                  Commercial Real Estate Due Diligence Inspection Services Hub &rarr;
                </Link>
              ) : (
                <Link href={`/services/${normalizedService}`} className="btn btn-primary" style={{ fontSize: '0.85rem' }}>
                  Georgia {serviceName} Hub &amp; Pricing &rarr;
                </Link>
              )}
              <Link href="/samples" className="btn btn-outline" style={{ fontSize: '0.85rem', background: 'white', borderColor: 'var(--color-gold)', color: '#0f172a' }}>
                4 Real Sample Reports &rarr;
              </Link>
              <Link href={`/service-areas/${resolvedParams.city}`} className="btn btn-outline" style={{ fontSize: '0.85rem', background: 'white', borderColor: 'var(--color-red)', color: 'var(--color-red)' }}>
                {cityName} Local Guide
              </Link>
              {relatedCityServices.map(s => (
                <Link key={s.slug} href={`/services/${s.slug}/${resolvedParams.city}`} className="btn btn-outline" style={{ fontSize: '0.85rem', background: 'white' }}>
                  {s.slug === 'buyer-inspection' ? `Buyer Inspection ${cityName} (From $345)` : `${s.name} — ${cityName}`}
                </Link>
              ))}
              {serviceData.relatedBlogSlug && (
                <Link href={`/blog/${serviceData.relatedBlogSlug}`} style={{ background: '#0f172a', color: '#ffffff', borderRadius: 'var(--radius-sm)', padding: '0.55rem 0.95rem', fontSize: '0.85rem', fontWeight: 600, textDecoration: 'none' }}>
                  {serviceName} Guide &rarr;
                </Link>
              )}
              <Link href="/risk-scanner" style={{ background: '#ffffff', border: '1px solid var(--color-gold)', borderRadius: 'var(--radius-sm)', padding: '0.55rem 0.95rem', fontSize: '0.85rem', color: '#0f172a', fontWeight: 600, textDecoration: 'none' }}>
                Era Risk Scanner &rarr;
              </Link>
            </div>
          </div>

          <h3 style={{ fontSize: '1.15rem', marginBottom: '0.9rem', textAlign: 'center' }}>
            {ui?.nearbyHeading || `${serviceName} Nearby in ${county} County`}
          </h3>
          <div style={{ display: 'flex', gap: '0.65rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href={`/service-areas/counties/${countySlug}`} className="btn btn-outline" style={{ fontSize: '0.86rem', background: 'white', borderColor: 'var(--color-red)', color: 'var(--color-red)' }}>
              {county} County Hub
            </Link>
            {nearbyCities.map(nc => (
              <Link key={nc['City Name']} href={`/services/${resolvedParams.service}/${toSlug(nc['City Name'])}`} className="btn btn-outline" style={{ fontSize: '0.86rem', background: 'white' }}>
                {nc['City Name']}, GA
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── INTERNAL LINKING MESH ───────────────────────────────────── */}
      <RelatedServiceAreas currentCitySlug={resolvedParams.city} serviceSlug={resolvedParams.service} />
    </>
  );
}
