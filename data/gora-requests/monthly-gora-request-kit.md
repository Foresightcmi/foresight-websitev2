# Monthly Georgia Open Records Act Request Kit

Prepared for Foresight Home Inspections, LLC (Lithonia, GA).
Use this kit on the first business day of each month to request fresh residential permit and Certificate of Occupancy exports across the nine priority Lithonia-ring jurisdictions.

## Legal Basis and Key Rules

Under the Georgia Open Records Act, O.C.G.A. § 50-18-70, public records kept by county and city building departments are open for inspection and copying.
Under O.C.G.A. § 50-18-71(f), agencies must respond within three business days and provide existing records in native electronic format such as CSV when available.
Under O.C.G.A. § 50-18-71(c), the first 15 minutes of search, retrieval, and redaction time are free of charge.
Georgia repealed its commercial solicitation restriction on public records in 1993. Commercial use of public building permit and Certificate of Occupancy records is lawful in Georgia.

## Ready-to-Send Request Template

Subject: Georgia Open Records Act Request (O.C.G.A. § 50-18-70) - Monthly Residential Permits and Certificates of Occupancy

Dear Open Records Officer,

Pursuant to the Georgia Open Records Act, O.C.G.A. § 50-18-70 et seq., I am requesting electronic copies of the following public records maintained by the Building and Inspections Department.

1. Residential New Construction Permits (single-family detached and townhome) issued during the prior 30 calendar days: [START_DATE] through [END_DATE].
2. Residential Certificates of Occupancy (CO or COO) issued between 9.5 and 10.5 months ago: [CO_START_DATE] through [CO_END_DATE].

Please include these standard fields if your system stores them:
- Permit or record number
- Site street address, city, county, and ZIP code
- Subdivision or community name
- Permit issue date and Certificate of Occupancy date
- Permit status or inspection stage
- Declared valuation or job value
- Owner name, applicant or builder name, and owner mailing address

Per O.C.G.A. § 50-18-71(f), please provide these records in their native electronic format (CSV or Excel) by email to inspect@foresightcmi.com to keep costs minimal.
Please notify me before fulfilling the request if estimated fees exceed $15.00 after the free 15-minute search and retrieval window.

Thank you for your time and help.

Sincerely,
Christopher Boykin, CMI
Foresight Home Inspections, LLC
1816 S Deshon Rd, Lithonia, GA 30058
inspect@foresightcmi.com
(678) 480-2110

## Monthly Date Window Cheat Sheet

- Prior 30 days (new permits): target pre-drywall framing and rough-in window (0 to 90 days after permit issuance).
- 9.5 to 10.5 months ago (Certificates of Occupancy): target 11-month builder warranty inspections before the 365-day builder deadline expires.
- Response clock: three business days from receipt under O.C.G.A. § 50-18-71(b)(1)(A).

## Priority Lithonia-Ring Jurisdictions (Verified 2026-12-25)

All portals and email domains below were verified on 2026-12-25. Portals marked browser-only return 403 to automated HTTP clients but are linked directly from the official county websites.

| Jurisdiction | Permit / GIS Reference | Open Records Portal / Email | Verification Status (2026-12-25) |
| --- | --- | --- | --- |
| Gwinnett County | https://aca-prod.accela.com/GWINNETT/Welcome.aspx | https://gwinnettcountyga.govqa.us/WEBAPP/_rs/ | HTTP 200 (GovQA portal); MX ok on gwinnettcounty.com |
| Henry County | https://www.sagesgov.com/henrycounty-ga | https://henrycountyga.nextrequest.com/requests/new or openrecords@henrycountyga.gov | HTTP 200 (NextRequest); MX ok on henrycountyga.gov |
| Rockdale County | https://rockdale.onlinegovt.com/ | https://rockdalecountyga.justfoia.com/publicportal/home/newrequest | Linked on rockdalecountyga.gov (HTTP 200); JustFOIA browser-only |
| Newton County | https://newtondevelopment.ncboc.com/ | https://www.newtoncountyga.gov/FormCenter | Search-confirmed FormCenter; browser-only (403 to scripts) |
| Walton County | https://qpublic.net/ga/walton/ | https://waltoncountyga.nextrequest.com/requests/new | HTTP 200 (NextRequest) |
| Barrow County | http://qpublic.net/ga/barrow/ | https://www.barrowga.org/186/Open-Records-Request | HTTP 200 (official request page) |
| Cherokee County | https://gis.cherokeecountyga.gov/arcgis/rest/services/MainLayers/MapServer/22 | https://cherokeecountyga.nextrequest.com/requests/new | HTTP 200 (NextRequest) |
| City of Stonecrest | https://www.stonecrestga.gov | City Clerk web form on https://www.stonecrestga.gov or isom@stonecrestga.gov; (770) 224-0200 | HTTP 200 (city site); MX ok on stonecrestga.gov |
| City of South Fulton | https://www.sagesgov.com/southfulton-ga | orr@cityofsouthfultonga.gov (City Clerk, https://www.cityofsouthfultonga.gov/) | HTTP 200 (city site); MX ok on cityofsouthfultonga.gov |

## January 2027 Send Checklist

Note on dates: January 2, 2027 is a Saturday. Send on **Monday, January 4, 2027** (the first business day of the month), or queue portal submissions over the weekend. Use these exact date windows in the template above:
- New Construction Permits (prior 30 days): December 4, 2026 through January 3, 2027.
- Certificates of Occupancy (9.5 to 10.5 months ago): February 18, 2026 through March 20, 2026.

Submit in order (about 10 minutes total):
1. Email Henry County (`openrecords@henrycountyga.gov`), City of South Fulton (`orr@cityofsouthfultonga.gov`), and City of Stonecrest (`isom@stonecrestga.gov` or City Clerk form).
2. Paste the request into the four live online portals: Gwinnett GovQA, Walton NextRequest, Cherokee NextRequest, and Barrow Open Records Request page.
3. Open Rockdale JustFOIA and Newton FormCenter in a regular browser window and submit the same text.
4. Set a calendar check for Thursday, January 7, 2027 (three business days after Monday receipt) to download returned CSVs into `data/private/gora-inbox/`.

## Filing and Import Workflow

1. Save each returned CSV file into `data/private/gora-inbox/` with the jurisdiction name in the filename (for example, `gwinnett-permits-2027-01.csv`).
2. Run `node scripts/import-gora-county-csvs.mjs` to classify each record into `PRE_DRYWALL`, `FINAL_NEW_CONSTRUCTION`, `ELEVEN_MONTH_WARRANTY`, or `PIPELINE`.
3. Run `node scripts/export-subdivision-mail-batches.mjs` to group in-radius Ring 1, Ring 2, and qualifying Ring 3 addresses into subdivision postcard batches.
4. Keep all raw CSVs and generated outputs inside `data/private/` so homeowner mailing data never enters public web directories.
