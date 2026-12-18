# Manesar & Gurugram Industrial Intelligence

**Manufacturing Company Directory & Business Analytics**

A pure static HTML5, CSS3, and Vanilla JavaScript Business Intelligence Dashboard built for discovering industrial enterprises in Manesar and Gurugram, analyzing financial/workforce/automation disclosures with full source traceability, and conducting direct business outreach.

Requires **no React, no TypeScript runtime, no Node.js backend, and no build step** to deploy or run.

## File Structure

- `index.html` — Static HTML5 entry point (uses relative asset paths)
- `style.css` — Pure CSS3 stylesheet (design tokens, grids, sticky/frozen explorer table, drawers, modals, print layout)
- `script.js` — Vanilla JavaScript application logic (all 12 dashboard views, global filters, Chart.js rendering, SheetJS import/export, profile drawer)
- `data.js` — Verified Batch 01 dataset (`40` companies, `32` columns, `163` research evidence records) preloaded into `window.MANESAR_DATA`
- `icons.js` — Local SVG definitions for all dashboard icons (`window.LUCIDE_ICONS` / `window.renderIcon`)
- `data/companies.json` & `data/research-evidence.json` — Raw JSON dataset files
- `assets/vendor/` — Local static vendor scripts (`chart.umd.min.js` and `xlsx.full.min.js`)
- `.nojekyll` — Ensures GitHub Pages serves all static files without Jekyll processing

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

## Static Deployment (Zero Build Step Required)

Upload or connect the repository files directly (`index.html`, `style.css`, `script.js`, `data.js`, `icons.js`, `data/`, `assets/`, `.nojekyll`) to any static host:

- **GitHub Pages**: Push to your repository and enable **Settings → Pages → Deploy from a branch** (`main` / `root (/)`). Relative paths and `.nojekyll` work automatically on both root domains and project subpaths (`username.github.io/repo-name/`).
- **Netlify / Cloudflare Pages**: Connect the repository with **no build command** (or leave build command blank) and set publish directory to `.` (root).
- **Hostinger**: Upload `index.html`, `style.css`, `script.js`, `data.js`, `icons.js`, `data/`, and `assets/` directly into `public_html/` via File Manager or FTP.
