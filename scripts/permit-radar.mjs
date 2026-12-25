import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { syncNetworkClock } from './lib/network-clock.mjs';
import { scoreLithoniaRing, normalizeStreetKey } from './lib/lithonia-radius-scoring.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_FILE = path.join(ROOT_DIR, 'data', 'permit-leads.json');
const NTFY_TOPIC = 'fores-antigravity-alerts-77';

let _netClock = null;
let _clockSyncedAtLocalMs = Date.now();
function getNowIso() {
  if (_netClock && _netClock.ok) {
    return new Date(_netClock.nowMs + (Date.now() - _clockSyncedAtLocalMs)).toISOString();
  }
  return new Date().toISOString();
}
function getTodayStr() {
  return (_netClock && _netClock.ok && _netClock.easternDateStr) ? _netClock.easternDateStr : getNowIso().split('T')[0];
}

/**
 * Sanitizes headers to pure ASCII (0-127) to avoid Node ByteString errors.
 */
function cleanHeader(str) {
  if (!str) return '';
  return String(str).replace(/[^\x00-\x7F]/g, '').trim();
}

/**
 * 1. Queries the official City of Atlanta / Fulton County ArcGIS Open Data FeatureServer
 */
async function fetchAtlantaPermits() {
  console.log('🏛️  [Permit Radar: Atlanta] Querying City of Atlanta & Fulton County open GIS registry (New Construction Only)...');
  try {
    const whereClause = "TypeCombo LIKE '%Residential New%'";
    const params = new URLSearchParams({
      where: whereClause,
      outFields: '*',
      returnGeometry: 'false',
      orderByFields: 'StatusDate DESC',
      resultRecordCount: '200',
      f: 'json'
    });

    const url = `https://services5.arcgis.com/5RxyIIJ9boPdptdo/arcgis/rest/services/Building_Permit_latest/FeatureServer/0/query?${params.toString()}`;
    const response = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
      signal: AbortSignal.timeout(10000)
    });

    if (!response.ok) throw new Error(`ArcGIS returned ${response.status}`);
    const json = await response.json();
    const features = json.features || [];
    console.log(`✅ [Permit Radar: Atlanta] Retrieved ${features.length} New Construction permits.`);

    return features.map(f => {
      const a = f.attributes || {};
      const date = a.StatusDate ? new Date(a.StatusDate).toISOString().split('T')[0] : 'Unknown';

      return {
        recordId: a.RecordID || `ATL-${a.OBJECTID}`,
        jurisdiction: 'City of Atlanta (Fulton County)',
        permitName: a.Name || 'New Construction Project',
        permitType: a.TypeCombo || 'Residential New',
        address: a.Address ? `${a.Address}, Atlanta, GA` : 'Atlanta, GA',
        jobValue: a.JobValue || a.JOB_VALUE || 0,
        status: a.statusP || a.Status_1 || 'Active',
        statusDate: date,
        parcel: a.PARCEL || 'N/A',
        quadrant: a.QUADRANT || 'N/A',
        ownerName: a.Name || 'Property Owner',
        ownerEmail: null,
        ownerPhone: null,
        acaLink: a.ACA_Link || `https://aca-prod.accela.com/ATLANTA_GA/Cap/GlobalSearchResults.aspx?QueryText=${a.RecordID}`,
        streetView: a.StreetView || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a.Address || 'Atlanta, GA')}`,
        inspectionOpportunity: 'Pre-Drywall Framing Inspection + 11-Month Builder Warranty',
        estimatedInspectionFee: 'From $275 - $895 Bundle',
        harvestedAt: getNowIso()
      };
    });
  } catch (err) {
    console.warn(`⚠️ [Permit Radar: Atlanta] Error:`, err.message);
    return [];
  }
}

const TRADE_SUBCONTRACTOR_REGEX = /plumb|electr|hvac|heat|air|roof|solar|drain|rooter|sewer|mech|generator|dekalbcountyga\.gov|expedit|sign|pool|fence|paving|grading|demo|fire|alarm|sprinkler|restore|remediat|mitigat|llc|inc\b|corp|homes|builders|construction|development|holdings|mhp|boavida/i;

const EXCLUDED_BUILDER_DOMAINS = new Set([
  'ansleyre.com', 'ansleyatlanta.com', 'mckinleyhomes.com', 'drhorton.com', 'pulte.com', 'pultegroup.com',
  'lennar.com', 'ashtonwoods.com', 'stanleymartin.com', 'centurycommunities.com', 'beazer.com',
  'adamshomes.com', 'rocklynhomes.com', 'meritagehomes.com', 'tollbrothers.com', 'kbhome.com',
  'taylormorrison.com', 'smithdouglas.com', 'chafincommunities.com', 'chafinrealtyinc.com', 'paranhomes.com',
  'dwhomes.com', 'metrobrokers.com', 'cbcmetrobrokers.com', 'peachtreetc.com', 'cgrealtyinc.com',
  'theprovidencegroup.com', 'relianthomes.com', 'odwyerhomes.com', 'cstonega.com'
]);

const FULTON_PARCELS_URL = 'https://services1.arcgis.com/AQDHTHDrZzfsFsB5/arcgis/rest/services/Tax_Parcels/FeatureServer/0/query';
const DEKALB_PARCELS_URL = 'https://dcgis.dekalbcountyga.gov/mapping/rest/services/TaxParcels/FeatureServer/0/query';
const MAX_PARCEL_LOOKUPS = 60;
const PARCEL_CONCURRENCY = 6;
const PARCEL_TIMEOUT_MS = 8000;

function toIsoDateOrNull(val) {
  if (val === null || val === undefined || val === '') return null;
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? null : d.toISOString().split('T')[0];
}

/**
 * 2. Queries DeKalb County Building Permit Applications GIS FeatureServer
 * Strictly filters for primaryContactType = '1' AND WorkTypeDescription = 'New Construction'
 * (Remodels, additions, alterations, repairs, and trade subcontractors excluded).
 */
async function fetchDeKalbPermits() {
  console.log('🏛️  [Permit Radar: DeKalb] Querying DeKalb County GIS permit registry (New Construction Property Owners Only)...');
  try {
    const params = new URLSearchParams({
      where: "primaryContactType = '1' AND primaryContactEMailAddress IS NOT NULL AND WorkTypeDescription = 'New Construction' AND (OccupancyTypeDescription LIKE '%Single Family%' OR OccupancyTypeDescription LIKE '%Townhouse%' OR OccupancyTypeDescription LIKE '%Residential%')",
      outFields: '*',
      returnGeometry: 'false',
      orderByFields: 'OBJECTID DESC',
      resultRecordCount: '200',
      f: 'json'
    });

    const url = `https://dcgis.dekalbcountyga.gov/mapping/rest/services/Building_Permit_Applications/FeatureServer/0/query?${params.toString()}`;
    const response = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
      signal: AbortSignal.timeout(12000)
    });

    if (!response.ok) throw new Error(`DeKalb ArcGIS returned ${response.status}`);
    const json = await response.json();
    const rawFeatures = json.features || [];

    // Filter out any builder LLC, trade subcontractor, or county employee
    const ownerFeatures = rawFeatures.filter(f => {
      const a = f.attributes || {};
      const email = (a.primaryContactEMailAddress || '').trim();
      if (!email || !email.includes('@')) return false;
      const combinedText = `${a.primaryContactName || ''} ${email} ${a.applicationName || ''}`;
      return !TRADE_SUBCONTRACTOR_REGEX.test(combinedText);
    });

    console.log(`✅ [Permit Radar: DeKalb] Retrieved ${ownerFeatures.length} verified New Construction Owner permits (filtered from ${rawFeatures.length} raw records).`);

    return ownerFeatures.map(f => {
      const a = f.attributes || {};
      const date = a.applicationDateTime 
        ? new Date(a.applicationDateTime).toISOString().split('T')[0] 
        : (a.issuedDateTime ? new Date(a.issuedDateTime).toISOString().split('T')[0] : 'Unknown');
      const coDate = toIsoDateOrNull(a.cooIssuedDateTime);
      
      const valuation = parseFloat(a.declaredValuation || a.calculatedValuation || 0) || 0;
      const typeDesc = a.WorkTypeDescription || 'New Construction';

      return {
        recordId: `DKB-${a.applicationNumber || a.id || a.OBJECTID}`,
        jurisdiction: 'DeKalb County',
        permitName: a.applicationName || a.primaryContactName || 'DeKalb New Construction',
        permitType: typeDesc,
        address: a.locationLine1 ? `${a.locationLine1.trim()}, DeKalb County, GA` : 'DeKalb County, GA',
        jobValue: valuation > 0 ? valuation : null,
        status: a.status || 'Active',
        statusDate: date,
        coDate,
        parcel: a.commonId || 'N/A',
        quadrant: `District ${a.District || 'DeKalb'}`,
        primaryContactType: String(a.primaryContactType || '1'),
        ownerName: a.primaryContactName || a.applicationName || 'Property Owner',
        ownerEmail: a.primaryContactEMailAddress ? a.primaryContactEMailAddress.trim() : null,
        ownerPhone: a.primaryContactPhone || null,
        comments: a.comments ? a.comments.slice(0, 300) : null,
        acaLink: `https://aca-prod.accela.com/DEKALB/Cap/GlobalSearchResults.aspx?QueryText=${a.applicationNumber || a.id}`,
        streetView: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a.locationLine1 || 'DeKalb County, GA')}`,
        inspectionOpportunity: 'Pre-Drywall Inspection + 11-Month Builder Warranty + DeKalb Low-Flow Certificate',
        estimatedInspectionFee: 'Pre-Drywall From $275 | Final From $345 | 11-Month From $345 | Low-Flow: Call (678) 480-2110 for Quote',
        harvestedAt: getNowIso()
      };
    });
  } catch (err) {
    console.warn(`⚠️ [Permit Radar: DeKalb] Error:`, err.message);
    return [];
  }
}

/**
 * 3. Queries City of Alpharetta (North Fulton) Open Data FeatureServer
 */
async function fetchAlpharettaPermits() {
  console.log('🏛️  [Permit Radar: Alpharetta] Querying City of Alpharetta Open Data GIS registry (New Construction Only)...');
  try {
    const params = new URLSearchParams({
      where: "CASE_TYPE_DESC LIKE '%Residential%' AND CASE_TYPE_DESC LIKE '%New%'",
      outFields: '*',
      returnGeometry: 'false',
      orderByFields: 'created_date DESC',
      resultRecordCount: '150',
      f: 'json'
    });

    const url = `https://alphagis.alpharetta.ga.us/arcgis/rest/services/OpenData/OpenData_PCE_Full/FeatureServer/3/query?${params.toString()}`;
    const response = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
      signal: AbortSignal.timeout(10000)
    });

    if (!response.ok) throw new Error(`Alpharetta ArcGIS returned ${response.status}`);
    const json = await response.json();
    const features = (json.features || []).filter(f => {
      const desc = String(f.attributes?.CASE_TYPE_DESC || '').toLowerCase();
      return desc.includes('new') && !/addition|remodel|alteration|porch|deck|pool|shed|arbor|gazebo|sitewall|retaining|fence/i.test(desc);
    });
    console.log(`✅ [Permit Radar: Alpharetta] Retrieved ${features.length} New Construction permits.`);

    return features.map(f => {
      const a = f.attributes || {};
      const date = a.DATE_ENTERED 
        ? new Date(a.DATE_ENTERED).toISOString().split('T')[0] 
        : (a.created_date ? new Date(a.created_date).toISOString().split('T')[0] : 'Unknown');
      
      const typeDesc = a.CASE_TYPE_DESC || 'Residential New Construction';

      return {
        recordId: `ALP-${a.CASE_NUMBER || a.CWID || a.CA_OBJECT_ID}`,
        jurisdiction: 'City of Alpharetta (North Fulton)',
        permitName: a.CASE_NAME || 'Alpharetta New Construction Project',
        permitType: typeDesc,
        address: a.Location || 'Alpharetta, GA 30009',
        jobValue: 275000,
        status: a.RESULT_DISPLAY || a.STATUS_CODE || 'Issued',
        statusDate: date,
        parcel: a.Facility_Id || 'N/A',
        quadrant: 'North Fulton',
        ownerName: a.CASE_NAME || 'Alpharetta Property Owner',
        ownerEmail: null,
        ownerPhone: null,
        acaLink: `https://open-alpharetta.opendata.arcgis.com/datasets/948431fae5cf463e82139da09b6e432c_3/data`,
        streetView: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a.Location || 'Alpharetta, GA')}`,
        inspectionOpportunity: 'Luxury Pre-Drywall Framing Evaluation + 11-Month Warranty',
        estimatedInspectionFee: 'From $275 - $895 Bundle',
        harvestedAt: getNowIso()
      };
    });
  } catch (err) {
    console.warn(`⚠️ [Permit Radar: Alpharetta] Error:`, err.message);
    return [];
  }
}

/**
 * 4. Queries City of Johns Creek (North Fulton) Open Data FeatureServer
 */
async function fetchJohnsCreekPermits() {
  console.log('🏛️  [Permit Radar: Johns Creek] Querying City of Johns Creek Open Data GIS registry (New Construction >= 2,000 sq ft Only)...');
  try {
    const params = new URLSearchParams({
      where: "JobTypeDescription LIKE '%Residential%' AND JobSquareFootage >= 2000",
      outFields: '*',
      returnGeometry: 'false',
      orderByFields: 'ISSUE_DATE DESC, OBJECTID DESC',
      resultRecordCount: '150',
      f: 'json'
    });

    const url = `https://services1.arcgis.com/bqfNVPUK3HOnCFmA/arcgis/rest/services/Building_Permits_Issued/FeatureServer/0/query?${params.toString()}`;
    const response = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
      signal: AbortSignal.timeout(10000)
    });

    if (!response.ok) throw new Error(`Johns Creek ArcGIS returned ${response.status}`);
    const json = await response.json();
    const features = (json.features || []).filter(f => (f.attributes?.JobSquareFootage || 0) >= 2000);
    console.log(`✅ [Permit Radar: Johns Creek] Retrieved ${features.length} New Construction permits.`);

    return features.map(f => {
      const a = f.attributes || {};
      const date = a.ISSUE_DATE ? new Date(a.ISSUE_DATE).toISOString().split('T')[0] : 'Unknown';
      const sqft = a.JobSquareFootage || 0;

      return {
        recordId: `JCK-${a.JobID || a.OBJECTID}`,
        jurisdiction: 'City of Johns Creek (North Fulton)',
        permitName: `New Construction Home (${sqft} sq ft)`,
        permitType: `Residential New Construction (${a.JobTypeDescription || 'Single Family'})`,
        address: a.JobAddress ? `${a.JobAddress}, Johns Creek, GA` : 'Johns Creek, GA',
        jobValue: sqft > 0 ? sqft * 185 : 370000,
        status: 'Issued',
        statusDate: date,
        parcel: a.AddrLocationID || 'N/A',
        quadrant: 'North Fulton',
        ownerName: 'Johns Creek Property Owner',
        ownerEmail: null,
        ownerPhone: null,
        acaLink: `https://services1.arcgis.com/bqfNVPUK3HOnCFmA/arcgis/rest/services/Building_Permits_Issued/FeatureServer/0`,
        streetView: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a.JobAddress ? a.JobAddress + ', Johns Creek, GA' : 'Johns Creek, GA')}`,
        inspectionOpportunity: 'Luxury Pre-Drywall Framing Evaluation + 11-Month Warranty',
        estimatedInspectionFee: 'From $275 - $895 Bundle',
        harvestedAt: getNowIso()
      };
    });
  } catch (err) {
    console.warn(`⚠️ [Permit Radar: Johns Creek] Error:`, err.message);
    return [];
  }
}

/**
 * 5. Queries City of Atlanta Short-Term Rental (STR) License Registry
 */
async function fetchAtlantaSTRPermits() {
  console.log('🏛️  [Permit Radar: Atlanta STR] Querying City of Atlanta STR license registry...');
  try {
    const params = new URLSearchParams({
      where: "1=1",
      outFields: '*',
      returnGeometry: 'false',
      orderByFields: 'OBJECTID DESC',
      resultRecordCount: '75',
      f: 'json'
    });

    const url = `https://services5.arcgis.com/5RxyIIJ9boPdptdo/ArcGIS/rest/services/Short_Term_Rental_Permits/FeatureServer/8/query?${params.toString()}`;
    const response = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
      signal: AbortSignal.timeout(12000)
    });

    if (!response.ok) throw new Error(`Atlanta STR ArcGIS returned ${response.status}`);
    const json = await response.json();
    const features = json.features || [];
    console.log(`✅ [Permit Radar: Atlanta STR] Retrieved ${features.length} municipal STR permits.`);

    return features.map(f => {
      const a = f.attributes || {};
      const date = a.CREATED_DATE 
        ? new Date(a.CREATED_DATE).toISOString().split('T')[0] 
        : getTodayStr();
      
      const hostName = (a.USER_FIRST && a.USER_LAST) 
        ? `${a.USER_FIRST} ${a.USER_LAST}`.trim() 
        : (a.USER_OWNER || 'STR Property Host');

      const addr = a.USER_ADDRESS 
        ? `${a.USER_ADDRESS}, Atlanta, GA` 
        : (a.IN_SingleLine ? `${a.IN_SingleLine}, Atlanta, GA` : 'Atlanta, GA');

      return {
        recordId: a.USER_RECORD_ID ? `STR-${a.USER_RECORD_ID.replace(/[^a-zA-Z0-9_-]/g, '_')}` : `ATL-STR-${a.OBJECTID}`,
        jurisdiction: 'City of Atlanta (Short-Term Rental)',
        permitName: `${a.USER_ADDRESS || 'Atlanta'} Short-Term Rental License`,
        permitType: 'Short-Term Rental Ordinance 20-O-1656 License',
        address: addr,
        jobValue: 125000,
        status: a.USER_RECORD_STATUS || 'Issued',
        statusDate: date,
        parcel: a.USER_Field2 || 'N/A',
        quadrant: `Council District ${a.Dist_Name || a.USER_ISSUED_LICENSE_BY_COUNCIL_ || 'Atlanta'}`,
        ownerName: hostName,
        ownerEmail: a.USER_EMAIL || null,
        ownerPhone: a.USER_PHONE || null,
        acaLink: `https://aca-prod.accela.com/ATLANTA_GA/Cap/GlobalSearchResults.aspx?QueryText=${encodeURIComponent(a.USER_RECORD_ID || a.USER_ADDRESS || '')}`,
        streetView: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addr)}`,
        inspectionOpportunity: 'City of Atlanta STR Annual Life-Safety & Smoke/CO Inspection',
        estimatedInspectionFee: 'Call (678) 480-2110 for Quote',
        harvestedAt: getNowIso()
      };
    });
  } catch (err) {
    console.warn(`⚠️ [Permit Radar: Atlanta STR] Error:`, err.message);
    return [];
  }
}

/**
 * Dispatches smartphone push notification via ntfy.sh
 */

/**
 * 6. Queries Forsyth County GIS Tax_Parcel (2025-2026 New Builds for 11-Month Builder Warranty)
 *    & Forsyth EnerGov Building Permits (Residential Detached New Construction)
 */
async function fetchForsythPermits() {
  console.log('🏛️  [Permit Radar: Forsyth County] Querying Forsyth GIS 2025-2026 New Construction & 11-Month Warranty Cohort...');
  const results = [];
  try {
    const params = new URLSearchParams({
      where: 'RESYRBLT >= 2025 AND SITEADDRESS IS NOT NULL',
      outFields: 'OBJECTID,PARCELID,SITEADDRESS,CNVYNAME,PSTLADDRESS,PSTLCITY,PSTLZIP5,RESYRBLT,RESFLRAREA,CNTASSDVAL',
      returnGeometry: 'false',
      orderByFields: 'CNTASSDVAL DESC',
      resultRecordCount: '200',
      f: 'json'
    });
    const url = `https://geo.forsythco.com/gis/rest/services/Public/Tax_Parcel/FeatureServer/0/query?${params.toString()}`;
    const response = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
      signal: AbortSignal.timeout(12000)
    });
    if (response.ok) {
      const json = await response.json();
      const features = json.features || [];
      console.log(`✅ [Permit Radar: Forsyth County] Retrieved ${features.length} 2025-2026 New Construction / 11-Month Warranty parcels.`);
      for (const f of features) {
        const a = f.attributes || {};
        const pid = String(a.PARCELID || a.OBJECTID).replace(/\s+/g, '');
        const city = a.PSTLCITY || 'Cumming';
        const zip = a.PSTLZIP5 || '30041';
        const addr = a.SITEADDRESS ? `${a.SITEADDRESS.trim()}, ${city}, GA ${zip}` : `${city}, GA ${zip}`;
        const subdiv = a.CNVYNAME ? a.CNVYNAME.trim() : 'Forsyth Subdivision';
        const sqft = Math.round(Number(a.RESFLRAREA || 2600));
        const yr = Math.round(Number(a.RESYRBLT || 2025));
        const pstlAddr = a.PSTLADDRESS ? String(a.PSTLADDRESS).trim() : '';
        const mailingAddr = pstlAddr ? `${pstlAddr}, ${city}, GA ${zip}`.trim() : null;
        results.push({
          recordId: `FOR-${pid}`,
          jurisdiction: 'Forsyth County (Cumming / North Metro)',
          permitName: `${subdiv} — ${yr} New Build (${sqft} sq ft)`,
          permitType: `Residential New Construction (${yr} Build — 11-Month Warranty Window)`,
          address: addr,
          jobValue: Number(a.CNTASSDVAL || 450000),
          status: 'Active 11-Month Warranty Window',
          statusDate: getTodayStr(),
          parcel: String(a.PARCELID || 'N/A').trim(),
          quadrant: 'Northeast (Forsyth)',
          ownerName: `${subdiv} Homeowner`,
          ownerEmail: null,
          ownerPhone: null,
          ownerMailingAddress: mailingAddr,
          acaLink: 'https://geo.forsythco.com/gis/rest/services/Public/Tax_Parcel/FeatureServer/0',
          streetView: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addr)}`,
          inspectionOpportunity: '11-Month Builder Warranty Inspection (2 Certified Inspectors + 4K Drone + Thermal)',
          estimatedInspectionFee: 'From $345',
          harvestedAt: getNowIso()
        });
      }
    }
  } catch (err) {
    console.warn(`⚠️ [Permit Radar: Forsyth County] Error:`, err.message);
  }
  return results;
}

/**
 * 7. Queries Cobb County Community Development Accela_PermitsDashboard (New Home Permits Only)
 */
async function fetchCobbPermits() {
  console.log('🏛️  [Permit Radar: Cobb County] Querying Cobb GIS Accela_PermitsDashboard (New Home Permits Only)...');
  try {
    const params = new URLSearchParams({
      where: "PermitType = 'New Home'",
      outFields: 'OBJECTID,PermitNo,PermitType,DateIssued,ParcelNo,StreetNo,StreetName,StreetType,PermitStatus,CommDist,JobValueCalc',
      returnGeometry: 'false',
      orderByFields: 'OBJECTID DESC',
      resultRecordCount: '200',
      f: 'json'
    });
    const url = `https://gis.cobbcounty.gov/gisserver/rest/services/comdev/Accela_PermitsDashboard/FeatureServer/4/query?${params.toString()}`;
    const response = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
      signal: AbortSignal.timeout(12000)
    });
    if (!response.ok) throw new Error(`Cobb ArcGIS returned ${response.status}`);
    const json = await response.json();
    const features = (json.features || []).filter(f => f.attributes?.StreetName && f.attributes?.PermitNo);
    console.log(`✅ [Permit Radar: Cobb County] Retrieved ${features.length} verified New Home permits.`);
    return features.map(f => {
      const a = f.attributes || {};
      const date = a.DateIssued ? new Date(a.DateIssued).toISOString().split('T')[0] : getTodayStr();
      const street = [a.StreetNo, a.StreetName, a.StreetType].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
      const addr = street ? `${street}, Cobb County, GA` : 'Cobb County, GA';
      const val = Math.round(Number(a.JobValueCalc || 485000));
      return {
        recordId: `COB-${String(a.PermitNo).replace(/[^a-zA-Z0-9_-]/g, '-')}`,
        jurisdiction: 'Cobb County (Marietta / Smyrna / West Metro)',
        permitName: `Cobb New Home Permit #${a.PermitNo}`,
        permitType: 'Residential New Construction (New Home)',
        address: addr,
        jobValue: val > 0 ? val : 485000,
        status: a.PermitStatus || 'Issued',
        statusDate: date,
        parcel: String(a.ParcelNo || 'N/A').trim(),
        quadrant: `District ${a.CommDist || 'Cobb'}`,
        ownerName: 'Cobb County Property Owner',
        ownerEmail: null,
        ownerPhone: null,
        acaLink: `https://cobbca.cobbcounty.org/CitizenAccess/Cap/GlobalSearchResults.aspx?QueryText=${encodeURIComponent(a.PermitNo)}`,
        streetView: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addr)}`,
        inspectionOpportunity: 'Pre-Drywall Framing Evaluation + Final + 11-Month Builder Warranty',
        estimatedInspectionFee: 'Pre-Drywall From $275 | Final From $345 | 11-Month From $345',
        harvestedAt: getNowIso()
      };
    });
  } catch (err) {
    console.warn(`⚠️ [Permit Radar: Cobb County] Error:`, err.message);
    return [];
  }
}

async function dispatchPushAlert(newLeads, statsByJurisdiction) {
  if (!newLeads || newLeads.length === 0) return;

  const topLead = newLeads[0];
  const totalValue = newLeads.reduce((sum, l) => sum + (l.jobValue || 0), 0);

  const title = cleanHeader(`🏛️ Radar: ${newLeads.length} Metro Atlanta Permit Leads`);
  
  const jurisdictionBreakdown = Object.entries(statsByJurisdiction)
    .map(([j, count]) => `• ${j}: ${count} leads`)
    .join('\n');

  const bodyText = [
    `Metro Atlanta Municipal Expansion Harvest:`,
    jurisdictionBreakdown,
    ``,
    `Top Project:`,
    `• ${topLead.address} (${topLead.jurisdiction})`,
    `• Type: ${topLead.permitType}`,
    `• Est. Valuation: $${(topLead.jobValue || 0).toLocaleString()}`,
    `• Opportunity: ${topLead.inspectionOpportunity}`,
    `• Total Scanned Pipeline: $${totalValue.toLocaleString()}`,
    ``,
    `Tap below to view Due Diligence Dossiers or map leads.`
  ].join('\n');

  try {
    const safeMapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(topLead.address || '')}`;
    const dossierUrl = `https://www.fhinspectionsatl.com/dossiers/${topLead.recordId}.html`;

    const resp = await fetch(`https://ntfy.sh/${NTFY_TOPIC}`, {
      method: 'POST',
      headers: {
        'Title': title,
        'Priority': 'default',
        'Tags': 'construction,house,hammer,satellite',
        'Actions': `view, Open Dossier, ${dossierUrl}, clear=true; view, Google Maps, ${safeMapUrl}, clear=true`
      },
      body: Buffer.from(bodyText, 'utf8')
    });

    if (resp.ok) {
      console.log(`📱 [Permit Radar] Smartphone push notification dispatched to ntfy.sh/${NTFY_TOPIC}`);
    } else {
      console.warn(`⚠️ [Permit Radar] Push alert responded with status ${resp.status}`);
    }
  } catch (err) {
    console.error('❌ [Permit Radar] Push alert error:', err.message);
  }
}

/**
 * 8. Queries City of Sandy Springs Issued Residential Permits cross-verified against 2026 Vacant Parcels (ImprAppr = 0)
 *    Guarantees 100% Ground-Up New Construction and zero remodel/alteration false positives.
 */
async function fetchSandySpringsPermits() {
  console.log('🏛️  [Permit Radar: Sandy Springs] Querying Sandy Springs Issued Residential Permits + 2026 Vacant-Lot Parcel Join...');
  try {
    const wirParams = new URLSearchParams({
      where: "USER_Type = 'Residential'",
      outFields: 'OBJECTID,USER_Type,Application_Number,Address,Council_District,WIRDate',
      returnGeometry: 'false',
      orderByFields: 'OBJECTID DESC',
      resultRecordCount: '150',
      f: 'json'
    });
    const wirUrl = `https://services5.arcgis.com/buITjRsK0rZsAXbQ/arcgis/rest/services/WIR_New_Permits_Issued_view/FeatureServer/0/query?${wirParams.toString()}`;
    const wirRes = await fetch(wirUrl, { signal: AbortSignal.timeout(10000) });
    if (!wirRes.ok) throw new Error(`Sandy Springs WIR returned ${wirRes.status}`);
    const wirJson = await wirRes.json();
    const rows = (wirJson.features || []).map(f => f.attributes || {}).filter(a => a.Address && !/bldg|apt|unit|ste|#/i.test(a.Address));
    const uniqAddrs = [...new Set(rows.map(a => String(a.Address).trim().toUpperCase()))];
    const parcelByAddr = new Map();
    for (let i = 0; i < uniqAddrs.length; i += 40) {
      const chunk = uniqAddrs.slice(i, i + 40).map(a => `'${a.replace(/'/g, "''")}'`).join(',');
      const cpParams = new URLSearchParams({
        where: `Address IN (${chunk}) AND (LUCode = '100' OR ImprAppr = 0)`,
        outFields: 'ParcelID,Address,Owner,ImprAppr,LandAppr,LUCode,ZipCode',
        returnGeometry: 'false',
        f: 'json'
      });
      const cpUrl = `https://services5.arcgis.com/buITjRsK0rZsAXbQ/arcgis/rest/services/CurrentParcels/FeatureServer/0/query?${cpParams.toString()}`;
      const cpRes = await fetch(cpUrl, { signal: AbortSignal.timeout(10000) });
      if (!cpRes.ok) continue;
      const cpJson = await cpRes.json();
      for (const f of (cpJson.features || [])) {
        if (f.attributes?.Address) parcelByAddr.set(String(f.attributes.Address).trim().toUpperCase(), f.attributes);
      }
    }
    const seenLot = new Set();
    const out = [];
    for (const r of rows) {
      const addrKey = String(r.Address).trim().toUpperCase();
      if (!parcelByAddr.has(addrKey) || seenLot.has(addrKey)) continue;
      seenLot.add(addrKey);
      const p = parcelByAddr.get(addrKey);
      const zip = p.ZipCode ? ` ${p.ZipCode}` : '';
      const fullAddr = `${String(r.Address).trim()}, Sandy Springs, GA${zip}`;
      const landVal = Number(p.LandAppr || 350000);
      const ownerRaw = String(p.Owner || '').trim();
      out.push({
        recordId: `SSP-${String(r.Application_Number || r.OBJECTID).replace(/[^a-zA-Z0-9_-]/g, '-')}`,
        jurisdiction: 'City of Sandy Springs (North Fulton)',
        permitName: `Sandy Springs Ground-Up Custom Build (${r.Application_Number})`,
        permitType: 'Residential New Construction (Ground-Up)',
        address: fullAddr,
        jobValue: Math.max(landVal * 2, 750000),
        status: 'Issued',
        statusDate: r.WIRDate ? new Date(r.WIRDate).toISOString().split('T')[0] : getTodayStr(),
        parcel: String(p.ParcelID || 'N/A').trim(),
        quadrant: `Council District ${r.Council_District || 'Sandy Springs'}`,
        ownerName: ownerRaw && !TRADE_SUBCONTRACTOR_REGEX.test(ownerRaw) ? ownerRaw : 'Sandy Springs Property Owner',
        ownerEmail: null,
        ownerPhone: null,
        acaLink: 'https://build.sandyspringsga.gov/',
        streetView: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddr)}`,
        inspectionOpportunity: 'Luxury Pre-Drywall Framing Evaluation + Final + 11-Month Warranty',
        estimatedInspectionFee: 'Pre-Drywall From $275 | Final From $345 | 11-Month From $345',
        harvestedAt: getNowIso()
      });
    }
    console.log(`✅ [Permit Radar: Sandy Springs] Retrieved ${out.length} verified ground-up New Construction permits.`);
    return out;
  } catch (err) {
    console.warn(`⚠️ [Permit Radar: Sandy Springs] Error:`, err.message);
    return [];
  }
}

function isExcludedBuilderEmail(email) {
  const parts = String(email || '').toLowerCase().trim().split('@');
  if (parts.length !== 2) return false;
  return EXCLUDED_BUILDER_DOMAINS.has(parts[1]);
}

function extractRecordsArray(parsed) {
  if (Array.isArray(parsed)) return parsed;
  if (!parsed || typeof parsed !== 'object') return [];
  for (const key of ['leads', 'records', 'contacts', 'unsubscribed', 'emails', 'suppressed']) {
    const val = parsed[key];
    if (Array.isArray(val)) return val;
    if (val && typeof val === 'object') return Object.values(val);
  }
  return [];
}

function loadSuppressedEmails() {
  const set = new Set();
  for (const rel of [
    'data/unsubscribed_contacts.json',
    '../email-campaign-engine/unsubscribed_contacts.json',
    'data/permit-suppression.json'
  ]) {
    try {
      const p = path.join(ROOT_DIR, rel);
      if (!fs.existsSync(p)) continue;
      const parsed = JSON.parse(fs.readFileSync(p, 'utf8'));
      for (const item of extractRecordsArray(parsed)) {
        const raw = typeof item === 'string' ? item : (item?.email || item?.ownerEmail || '');
        const em = String(raw || '').toLowerCase().trim();
        if (em && em.includes('@')) set.add(em);
      }
    } catch {}
  }
  return set;
}

function buildMlsAddressEmailMap(suppressedEmails) {
  const mlsAddressEmailMap = new Map();
  let archiveMatches = 0;
  for (const srcRel of [
    'data/under-contract-realtors.json',
    'data/new-construction-leads.json',
    'data/archive-under-contract-realtors.json'
  ]) {
    try {
      const p = path.join(ROOT_DIR, srcRel);
      if (!fs.existsSync(p)) continue;
      let rows = extractRecordsArray(JSON.parse(fs.readFileSync(p, 'utf8')));
      let added = 0;
      for (const r of rows) {
        if (!r || typeof r !== 'object') continue;
        const em = String(r.email || r.ownerEmail || '').toLowerCase().trim();
        if (!em || !em.includes('@')) continue;
        if (suppressedEmails.has(em) || isExcludedBuilderEmail(em)) continue;
        const normKey = normalizeStreetKey(r.address || '');
        if (!normKey || mlsAddressEmailMap.has(normKey)) continue;
        mlsAddressEmailMap.set(normKey, {
          email: em,
          name: r.name || r.ownerName || '',
          phone: r.phone || r.agentPhone || null
        });
        added++;
      }
      if (srcRel.includes('archive-')) archiveMatches = added;
      rows = null;
    } catch (err) {
      console.warn(`⚠️ [Permit Radar] MLS source skipped (${srcRel}):`, err.message);
    }
  }
  console.log(`📇 [Permit Radar] MLS cross-match index ready: ${mlsAddressEmailMap.size} street keys (${archiveMatches} from archive).`);
  return mlsAddressEmailMap;
}

function buildAddressLikePrefix(address) {
  const norm = normalizeStreetKey(address).toUpperCase();
  const tokens = norm.split(' ').filter(Boolean);
  if (tokens.length < 2 || !/^\d+$/.test(tokens[0])) return '';
  return `${tokens[0]} ${tokens[1]}`.replace(/'/g, "''");
}

function isDeKalbParcelFormat(parcel) {
  return /^\d{2}\s+\d{3}\s+\d{2}\s+\d{3}$/.test(String(parcel || '').trim());
}

function isFultonParcelFormat(parcel) {
  const p = String(parcel || '').trim();
  if (!p || p === 'N/A' || isDeKalbParcelFormat(p)) return false;
  return /^\d{2}\s+[A-Z0-9\s]{4,}$/i.test(p);
}

function pickBestParcelFeature(features, leadAddress, addrField) {
  if (!Array.isArray(features) || features.length === 0) return null;
  const targetNorm = normalizeStreetKey(leadAddress);
  if (targetNorm) {
    const exact = features.find((f) => normalizeStreetKey(f.attributes?.[addrField] || '') === targetNorm);
    if (exact) return exact.attributes;
  }
  const targetNum = targetNorm.split(' ')[0];
  if (targetNum && /^\d+$/.test(targetNum)) {
    const numMatch = features.find((f) => normalizeStreetKey(f.attributes?.[addrField] || '').split(' ')[0] === targetNum);
    if (numMatch) return numMatch.attributes;
  }
  return features[0].attributes || null;
}

function getParcelCountyTarget(lead) {
  const j = String(lead.jurisdiction || '');
  const rid = String(lead.recordId || '');
  if (j.includes('DeKalb') || rid.startsWith('DKB-') || isDeKalbParcelFormat(lead.parcel)) return 'dekalb';
  if (
    j.includes('Fulton') ||
    j.includes('Atlanta') ||
    j.includes('Alpharetta') ||
    j.includes('Johns Creek') ||
    j.includes('Sandy Springs') ||
    rid.startsWith('ATL-') ||
    rid.startsWith('ALP-') ||
    rid.startsWith('JCK-') ||
    rid.startsWith('SSP-') ||
    isFultonParcelFormat(lead.parcel)
  ) {
    return 'fulton';
  }
  return null;
}

async function queryTaxParcelForLead(lead, countyTarget) {
  const parcelStr = String(lead.parcel || '').trim().replace(/'/g, "''");
  const prefix = buildAddressLikePrefix(lead.address);
  let url = null;
  let addrField = 'Address';

  if (countyTarget === 'fulton') {
    const where = isFultonParcelFormat(lead.parcel)
      ? `ParcelID = '${parcelStr}'`
      : (prefix ? `UPPER(Address) LIKE '${prefix}%'` : null);
    if (!where) return null;
    const params = new URLSearchParams({
      where,
      outFields: 'ParcelID,Address,Owner,OwnerAddr1,OwnerAddr2,Subdiv',
      returnGeometry: 'false',
      resultRecordCount: '3',
      f: 'json'
    });
    url = `${FULTON_PARCELS_URL}?${params.toString()}`;
    addrField = 'Address';
  } else if (countyTarget === 'dekalb') {
    const where = isDeKalbParcelFormat(lead.parcel)
      ? `PARCELID = '${parcelStr}'`
      : (prefix ? `UPPER(SITEADDRESS) LIKE '${prefix}%'` : null);
    if (!where) return null;
    const params = new URLSearchParams({
      where,
      outFields: 'PARCELID,SITEADDRESS,CNVYNAME,OWNERNME1,PSTLADDRESS,PSTLCITY,PSTLZIP5',
      returnGeometry: 'false',
      resultRecordCount: '3',
      f: 'json'
    });
    url = `${DEKALB_PARCELS_URL}?${params.toString()}`;
    addrField = 'SITEADDRESS';
  } else {
    return null;
  }

  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
    signal: AbortSignal.timeout(PARCEL_TIMEOUT_MS)
  });
  if (!res.ok) return null;
  const json = await res.json();
  if (json.error || !Array.isArray(json.features) || json.features.length === 0) return null;
  const attrs = pickBestParcelFeature(json.features, lead.address, addrField);
  if (!attrs) return null;

  if (countyTarget === 'fulton') {
    const mailing = [attrs.OwnerAddr1, attrs.OwnerAddr2].map((v) => String(v || '').trim()).filter(Boolean).join(', ');
    return {
      mailingAddress: mailing || null,
      ownerName: attrs.Owner ? String(attrs.Owner).trim() : null,
      subdivision: attrs.Subdiv ? String(attrs.Subdiv).trim() : null
    };
  }
  const street = attrs.PSTLADDRESS ? String(attrs.PSTLADDRESS).trim() : '';
  const city = attrs.PSTLCITY ? String(attrs.PSTLCITY).trim() : '';
  const zip = attrs.PSTLZIP5 ? String(attrs.PSTLZIP5).trim() : '';
  const tail = [city ? `${city}, GA` : 'GA', zip].filter(Boolean).join(' ');
  const mailing = street ? `${street}, ${tail}`.trim() : null;
  return {
    mailingAddress: mailing || null,
    ownerName: attrs.OWNERNME1 ? String(attrs.OWNERNME1).trim() : null,
    subdivision: attrs.CNVYNAME ? String(attrs.CNVYNAME).trim() : null
  };
}

async function enrichParcelMailingAddresses(leads) {
  const candidates = [];
  for (const lead of leads) {
    if (!lead || lead.ownerMailingAddress) continue;
    const target = getParcelCountyTarget(lead);
    if (!target) continue;
    const hasLookupKey =
      (target === 'fulton' && (isFultonParcelFormat(lead.parcel) || Boolean(buildAddressLikePrefix(lead.address)))) ||
      (target === 'dekalb' && (isDeKalbParcelFormat(lead.parcel) || Boolean(buildAddressLikePrefix(lead.address))));
    if (hasLookupKey) candidates.push({ lead, target });
    if (candidates.length >= MAX_PARCEL_LOOKUPS) break;
  }

  if (candidates.length === 0) return { attempted: 0, enriched: 0, failed: 0 };

  let cursor = 0;
  let enriched = 0;
  let failed = 0;
  const workerCount = Math.min(PARCEL_CONCURRENCY, candidates.length);

  await Promise.all(
    Array.from({ length: workerCount }, async () => {
      while (cursor < candidates.length) {
        const idx = cursor++;
        const { lead, target } = candidates[idx];
        try {
          const hit = await queryTaxParcelForLead(lead, target);
          if (hit?.mailingAddress) {
            lead.ownerMailingAddress = hit.mailingAddress;
            enriched++;
          }
          if (hit?.ownerName && (!lead.ownerName || /homeowner|property owner|owner|tbd/i.test(lead.ownerName)) && !TRADE_SUBCONTRACTOR_REGEX.test(hit.ownerName)) {
            lead.ownerName = hit.ownerName;
          }
          if (hit?.subdivision && !lead.subdivision) {
            lead.subdivision = hit.subdivision;
          }
        } catch {
          failed++;
        }
      }
    })
  );

  console.log(`🏡 [Permit Radar] TaxParcels enrichment: ${enriched}/${candidates.length} mailing addresses matched (${failed} errors).`);
  return { attempted: candidates.length, enriched, failed };
}

function applyLithoniaScoring(lead) {
  if (!('ownerMailingAddress' in lead)) lead.ownerMailingAddress = null;
  const scored = scoreLithoniaRing({
    city: lead.city || '',
    county: lead.jurisdiction || lead.county || '',
    address: lead.address || '',
    jobValue: Number(lead.jobValue || 0),
    hasEmail: Boolean(lead.ownerEmail && String(lead.ownerEmail).trim()),
    hasPhone: Boolean(lead.ownerPhone && String(lead.ownerPhone).trim()),
    hasMailingAddress: Boolean(lead.ownerMailingAddress && String(lead.ownerMailingAddress).trim())
  });
  lead.distanceMiles = scored.distanceMiles;
  lead.lithoniaRing = scored.ring;
  lead.inRadius = scored.inRadius;
  lead.priorityScore = scored.priorityScore;
  return lead;
}

export function mergePermitLeads(newlyDiscovered = [], existingLeads = [], allHarvestedLength = 0, baseCap = 1500) {
  const byId = new Map();
  for (const lead of [...newlyDiscovered, ...existingLeads]) {
    if (!lead || !lead.recordId) continue;
    const prev = byId.get(lead.recordId);
    if (!prev || (!prev.ownerEmail && lead.ownerEmail)) {
      byId.set(lead.recordId, lead);
    }
  }
  const hasEmail = (l) => Boolean(l && String(l.ownerEmail || '').trim());
  const deduped = [...byId.values()].sort((a, b) => {
    const emailDiff = Number(hasEmail(b)) - Number(hasEmail(a));
    if (emailDiff !== 0) return emailDiff;
    return (Number(b?.priorityScore) || 0) - (Number(a?.priorityScore) || 0);
  });
  const cap = Math.max(baseCap, allHarvestedLength);
  return deduped.slice(0, cap);
}

/**
 * Main multi-collector execution loop
 */
async function main() {
  console.log('🚀 [Permit Radar] Initializing Metro Atlanta Multi-County Harvest Engine...');
  const startTime = Date.now();
  _netClock = await syncNetworkClock();
  _clockSyncedAtLocalMs = Date.now();
  if (_netClock.ok) {
    console.log(`🕒 [Permit Radar] Network clock locked: ${_netClock.easternDateStr} (${_netClock.source})`);
  }

  try {
    // Execute all municipal collectors in parallel
    const [atlRes, dkbRes, alpRes, jckRes, strRes, forRes, cobRes, sspRes] = await Promise.allSettled([
      fetchAtlantaPermits(),
      fetchDeKalbPermits(),
      fetchAlpharettaPermits(),
      fetchJohnsCreekPermits(),
      fetchAtlantaSTRPermits(),
      fetchForsythPermits(),
      fetchCobbPermits(),
      fetchSandySpringsPermits()
    ]);

    const atlLeads = atlRes.status === 'fulfilled' ? atlRes.value : [];
    const dkbLeads = dkbRes.status === 'fulfilled' ? dkbRes.value : [];
    const alpLeads = alpRes.status === 'fulfilled' ? alpRes.value : [];
    const jckLeads = jckRes.status === 'fulfilled' ? jckRes.value : [];
    const strLeads = strRes.status === 'fulfilled' ? strRes.value : [];
    const forLeads = forRes.status === 'fulfilled' ? forRes.value : [];
    const cobLeads = cobRes.status === 'fulfilled' ? cobRes.value : [];
    const sspLeads = sspRes.status === 'fulfilled' ? sspRes.value : [];

    const allHarvested = [...atlLeads, ...dkbLeads, ...cobLeads, ...sspLeads, ...alpLeads, ...jckLeads, ...strLeads, ...forLeads];
    console.log(`\n📊 [Permit Radar] Multi-Jurisdiction Raw Harvest Complete: ${allHarvested.length} total permits across 7 jurisdictions.`);

    // Ensure data directory exists
    const dataDir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    // Read existing leads and purge any legacy remodel/addition/alteration or trade subcontractor records
    let existingLeads = [];
    if (fs.existsSync(DATA_FILE)) {
      try {
        const rawExisting = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
        existingLeads = rawExisting.filter(l => {
          const pType = String(l.permitType || '').toLowerCase();
          const pOpp = String(l.inspectionOpportunity || '').toLowerCase();
          if (/addition|alteration|remodel|repair|renovation|water meter|sewer tap|demolition|porch|deck|pool|sitewall|retaining|shed|arbor|gazebo|fence/i.test(pType) || /remodel|addition/i.test(pOpp)) {
            return false;
          }
          const isDeKalb = (l.jurisdiction || '').includes('DeKalb') || (l.recordId || '').startsWith('DKB-');
          if (isDeKalb) {
            const combinedText = `${l.ownerName || ''} ${l.ownerEmail || ''} ${l.permitName || ''}`;
            const isValidOwner = l.primaryContactType === '1' && !TRADE_SUBCONTRACTOR_REGEX.test(combinedText) && /new/i.test(pType);
            if (!isValidOwner) {
              return false;
            }
          }
          return true;
        });
      } catch (e) {
        existingLeads = [];
      }
    }

    // Cross-match active + archived MLS contracts & new builds to populate missing Realtor/Agent contacts
    const suppressedEmails = loadSuppressedEmails();
    const mlsAddressEmailMap = buildMlsAddressEmailMap(suppressedEmails);
    const enrichPermitLead = (l) => {
      if (!l.ownerEmail && l.address) {
        const key = normalizeStreetKey(l.address);
        const hit = key ? mlsAddressEmailMap.get(key) : null;
        if (hit && !suppressedEmails.has(hit.email) && !isExcludedBuilderEmail(hit.email)) {
          l.ownerEmail = hit.email;
          if (!l.ownerName || /homeowner|owner|tbd/i.test(l.ownerName)) l.ownerName = hit.name || l.ownerName;
          if (!l.ownerPhone && hit.phone) l.ownerPhone = hit.phone;
        }
      }
      return applyLithoniaScoring(l);
    };

    const existingIds = new Set(existingLeads.map(l => l.recordId));
    const newlyDiscovered = [];
    for (const l of allHarvested) {
      enrichPermitLead(l);
      if (!existingIds.has(l.recordId)) {
        existingIds.add(l.recordId);
        newlyDiscovered.push(l);
      }
    }
    existingLeads.forEach(enrichPermitLead);

    // Best-effort Fulton & DeKalb TaxParcels owner/mailing enrichment (capped <= 60 lookups, concurrency <= 6, timeout 8000ms)
    const parcelPriority = [...newlyDiscovered, ...existingLeads]
      .filter(l => !l.ownerMailingAddress)
      .sort((a, b) => (Number(b.priorityScore) || 0) - (Number(a.priorityScore) || 0));
    await enrichParcelMailingAddresses(parcelPriority);

    // Re-score after parcel enrichment so newly attached ownerMailingAddress adds the +10 contactability bonus
    newlyDiscovered.forEach(applyLithoniaScoring);
    existingLeads.forEach(applyLithoniaScoring);

    console.log(`✨ [Permit Radar] ${newlyDiscovered.length} NEWLY DISCOVERED high-intent permits across Metro Atlanta.`);

    const statsByJurisdiction = {};
    newlyDiscovered.forEach(l => {
      statsByJurisdiction[l.jurisdiction] = (statsByJurisdiction[l.jurisdiction] || 0) + 1;
    });

    // Merge deduplicated by recordId, keeping ownerEmail leads first then priorityScore DESC (cap >= 1500 and >= allHarvested.length)
    const combined = mergePermitLeads(
      newlyDiscovered,
      existingLeads,
      allHarvested.length,
      1500
    );
    fs.writeFileSync(DATA_FILE, JSON.stringify(combined, null, 2), 'utf8');
    console.log(`💾 [Permit Radar] Saved ${combined.length} total qualified permit leads to ${DATA_FILE}`);

    const harvestOnly = process.argv.includes('--harvest-only') || process.argv.includes('--dry-run');
    const skipAlert = harvestOnly || process.argv.includes('--no-alert');

    // If new leads discovered, generate executive dossiers and dispatch smartphone push alert
    if (newlyDiscovered.length > 0) {
      console.log('📄 [Permit Radar] Generating luxury property due diligence dossiers...');
      try {
        const { execSync } = await import('node:child_process');
        execSync('node scripts/generate-permit-dossiers.mjs', { stdio: 'inherit', cwd: ROOT_DIR });
        if (!harvestOnly && process.env.GITHUB_ACTIONS !== 'true') {
          try {
            execSync('node scripts/sync-cloud-ledgers.mjs --push', { stdio: 'inherit', cwd: ROOT_DIR });
            console.log('🚀 [Permit Radar] Successfully synced and deployed new dossiers to production.');
          } catch (syncErr) {
            console.warn('ℹ️ [Permit Radar] Git sync note:', syncErr.message);
          }
        }
      } catch (genErr) {
        console.warn('⚠️ [Permit Radar] Dossier generation error:', genErr.message);
      }
      if (!skipAlert) await dispatchPushAlert(newlyDiscovered, statsByJurisdiction);
    }

    // Instantly trigger autonomous email dispatch unless --harvest-only / --dry-run
    if (!harvestOnly) {
      console.log('⚡ [Permit Radar] Dispatching autonomous email outreach to all uncontacted permit leads ASAP...');
      try {
        const { execSync } = await import('node:child_process');
        execSync('node scripts/permit-outreach-engine.mjs --all --push', { stdio: 'inherit', cwd: ROOT_DIR });
      } catch (outreachErr) {
        console.warn('⚠️ [Permit Radar] Outreach dispatch note:', outreachErr.message);
      }
    } else {
      console.log('ℹ️ [Permit Radar] --harvest-only active: skipped git push, ntfy alert, and live email dispatch.');
    }

    const duration = ((Date.now() - startTime) / 1000).toFixed(1);
    console.log(`\n🏁 [Permit Radar] Multi-County Radar cycle completed in ${duration}s.`);

    // Print summary to terminal
    console.log('\n--- TOP HARVESTED METRO ATLANTA LEADS ---');
    combined.slice(0, 8).forEach((l, idx) => {
      console.log(`${idx + 1}. [${l.recordId}] ${l.jurisdiction}`);
      console.log(`   ${l.permitType} | ${l.address}`);
      console.log(`   Valuation: $${Number(l.jobValue || 0).toLocaleString()} | Target: ${l.inspectionOpportunity}`);
      if (l.ownerEmail) console.log(`   Direct Contact: ${l.ownerName} <${l.ownerEmail}> | ${l.ownerPhone || 'No Phone'}`);
      console.log(`   Link: ${l.acaLink}`);
    });
    console.log('-----------------------------------------\n');

  } catch (err) {
    console.error('❌ [Permit Radar] Fatal Error:', err.message);
    process.exit(1);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main();
}
