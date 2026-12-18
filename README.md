# Manesar & Gurugram Industrial Intelligence

**Manufacturing Company Directory & Business Analytics**

A client-ready, frontend-only Business Intelligence Dashboard built for discovering industrial enterprises in Manesar and Gurugram, analyzing financial/workforce/automation disclosures with full source traceability, and conducting direct business outreach.

## Dataset & Authenticity

- **Default Loaded Dataset**: `Manesar_Manufacturing_Companies_Batch_01`
  - **40 companies** across **32 columns**
  - **163 source-linked Research Evidence records**
- **Data Integrity Rules**:
  - Zero fabricated metrics, coordinates, revenues, employee headcounts, or contact records.
  - Unavailable values are explicitly marked as `Not Available`.
  - Financial figures preserve reporting years (`Revenue FY`) and accounting scopes (`Revenue Scope`) without mixing incompatible periods.
  - Workforce ranges (e.g., `51–200`, `200+`) are never converted into arbitrary exact headcounts.
  - Social media accounts explicitly distinguish company-specific profiles from parent-group accounts.
  - Exact 30 km IMT Manesar radius verification is explicitly noted as pending.

## Included Modules (12 Sections)

1. **Dashboard Overview** — 11 KPI cards, 9 Chart.js visualizations, and outreach-ready company quick view.
2. **Company Directory** — Searchable, sortable Card View and Table View with initials, direct contact buttons, and profile drawer.
3. **Data Explorer** — Full 32-column Excel-style table with frozen `Company Name` column, sticky header, column visibility toggle, per-column filters, pagination (10/25/50/100), CSV/Excel export, and print.
4. **Contact Directory** — Outreach table with `tel:`, `mailto:`, copy-to-clipboard, Maps links, and filtered contact export.
5. **Geographic Analysis** — Sector and industrial area distributions, addresses, and Google Maps candidate/lookup links.
6. **Revenue Analysis** — Scope-separated financial comparison charts and FY/Scope filters.
7. **Employee Analysis** — Exact counts vs LinkedIn size ranges vs lower bounds.
8. **Automation Analysis** — Process-specific equipment evidence vs undisclosed site-wide status.
9. **Products & Customers** — Searchable products, category breakdown, and recorded OEM/tier customer relationships.
10. **Digital Presence** — Official websites, LinkedIn, and Instagram verification notes.
11. **Data Quality** — Cell fill ratios, 32-column completeness chart, and missing-field company finder.
12. **Research Sources** — Searchable log of all 163 source-linked research evidence records.

## Importing Future Excel Batches (Batch 02, Batch 03, etc.)

1. Click **Import Excel** in the top navigation bar.
2. Choose **Append New Records** (skips duplicate company names automatically) or **Replace Active Dataset**.
3. Upload an `.xlsx`, `.xls`, or `.csv` file:
   - `Companies` sheet headers are detected from row 2 (or row 1 for flat CSV/exports).
   - `Research Evidence` sheet headers are detected from row 1.
4. All KPIs, charts, directories, and filters recalculate immediately in the browser via SheetJS.

## Updating Bundled Default Data

Static JSON files are stored in:
- `public/data/companies.json` & `src/data/companies.json`
- `public/data/research-evidence.json` & `src/data/research-evidence.json`

## Building & Deploying to Hostinger (Static Web Hosting)

This application builds into a pure static bundle (HTML, CSS, JS, and JSON assets) requiring **no backend server, Node.js runtime, or database**:

```bash
npm install
npm run build
```

Upload the entire contents of the generated `dist/` folder to Hostinger's `public_html/` directory via File Manager or FTP.
