import * as XLSX from 'xlsx';
import {
  COMPANY_COLUMNS,
  CompanyColumnKey,
  CompanyRecord,
  GlobalFilters,
  ResearchEvidenceRecord,
} from '../types/dataset';

export function isPresent(val: unknown): boolean {
  if (val === null || val === undefined) return false;
  if (typeof val === 'string') {
    const t = val.trim();
    return t !== '' && t.toLowerCase() !== 'null' && t.toLowerCase() !== 'n/a';
  }
  return true;
}

export function formatValue(val: unknown, fallback = 'Not Available'): string {
  if (!isPresent(val)) return fallback;
  return String(val).trim();
}

export function getCompanyInitials(name: string): string {
  const words = name
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 0 && !['pvt', 'ltd', 'limited', 'private', 'llp', 'india'].includes(w.toLowerCase()));
  if (words.length === 0) return name.slice(0, 2).toUpperCase();
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export function splitMultiValues(val: string | null | undefined, delimiter = ';'): string[] {
  if (!isPresent(val)) return [];
  return String(val)
    .split(delimiter)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function splitSourceUrls(val: string | null | undefined): string[] {
  if (!isPresent(val)) return [];
  return String(val)
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);
}

export function extractLocationArea(location: string | null | undefined): string {
  if (!isPresent(location)) return 'Location Not Recorded';
  const loc = String(location);
  if (/bilaspur|pathredi/i.test(loc)) return 'Pathredi / Bilaspur, Gurugram';
  const sectors: string[] = [];
  const matches = loc.match(/Sector\s*\d+/gi);
  if (matches) {
    for (const m of matches) {
      const normalized = m.replace(/\s+/g, ' ').replace(/sector/i, 'Sector');
      if (!sectors.includes(normalized)) sectors.push(normalized);
    }
  }
  if (sectors.length === 1) {
    return `IMT Manesar — ${sectors[0]}`;
  }
  if (sectors.length > 1) {
    return `IMT Manesar — Multi-Sector (${sectors.join(', ')})`;
  }
  if (/Phase\s*3A/i.test(loc)) return 'IMT Manesar — Phase 3A';
  if (/Bhangrola/i.test(loc)) return 'IMT Manesar — Alier Bhangrola Rd';
  if (/IMT\s*Manesar/i.test(loc)) return 'IMT Manesar — Other';
  return 'Gurugram / Other Recorded Site';
}

export function extractIndustrialRegion(location: string | null | undefined): string {
  if (!isPresent(location)) return 'Not Available';
  const loc = String(location);
  if (/IMT\s*Manesar/i.test(loc) && /Gurugram|Gurgaon/i.test(loc) && /Bilaspur|Naharpur|Maruti Industrial Area/i.test(loc)) {
    return 'IMT Manesar + Gurugram / Satellite Unit';
  }
  if (/IMT\s*Manesar/i.test(loc)) return 'IMT Manesar Industrial Model Township';
  if (/Bilaspur|Pathredi/i.test(loc)) return 'Ansal Pioneer Industrial Park, Bilaspur';
  return 'Gurugram Industrial Belt';
}

export function classifyProductCategory(products: string | null | undefined): string {
  if (!isPresent(products)) return 'Unspecified';
  const p = String(products).toLowerCase();
  if (/die-cast|casting|machined|press tool|stamped|stamping|sheet-metal|fabrication|steel|iron|bronze|tooling|fixtures|gauges|spindles/.test(p)) {
    return 'Metal Casting, Stamping & Machining';
  }
  if (/plastic|injection-mould|abs|rubber|polymer|foam/.test(p)) {
    return 'Plastics, Rubber & Polymer Moulding';
  }
  if (/corrugated|carton|box|packaging|label|printed/.test(p)) {
    return 'Packaging, Cartons & Printed Labels';
  }
  if (/iot|ecu|switch|connector|harness|server rack|cabinet|enclosure|ev |alternative fuel|electrical/.test(p)) {
    return 'Electronics, EV, Enclosures & Electrical';
  }
  if (/hydraulic press|paint-shop|hydro turbine|machinery|conveyor|bandsaw/.test(p)) {
    return 'Industrial Machinery & Plant Equipment';
  }
  if (/vehicle|clutch|shock absorber|hvac|condenser|radiator|axle|driveshaft|window regulator|anti-vibration|wheel-balancing|automotive/.test(p)) {
    return 'Automotive Systems & Components';
  }
  return 'Other Manufacturing';
}

export function parseNumericRevenue(rev: number | string | null | undefined): number | null {
  if (rev === null || rev === undefined) return null;
  if (typeof rev === 'number' && !Number.isNaN(rev)) return rev;
  const s = String(rev).trim();
  if (/^\d+(\.\d+)?$/.test(s)) return parseFloat(s);
  return null;
}

export function classifyRevenueScopeCategory(scope: string | null | undefined): string {
  if (!isPresent(scope)) return 'Not Available';
  const s = String(scope).toLowerCase();
  if (s.includes('consolidated')) return 'Consolidated Group';
  if (s.includes('standalone')) return 'Standalone Entity Operations';
  if (s.includes('net sales')) return 'Company Net Sales';
  if (s.includes('operating income')) return 'Operating Income (CRISIL / Rating)';
  if (s.includes('historical website')) return 'Historical Website Claim (Lower Bound)';
  if (s.includes('calendar-year')) return 'Legal Entity (Calendar Year)';
  if (s.includes('secondary')) return 'Legal Entity (Secondary Filing)';
  return 'Other Reported Scope';
}

export interface EmployeeClassification {
  kind: 'exact' | 'range' | 'lower_bound' | 'approximate' | 'unavailable';
  numericValue: number | null;
  displayValue: string;
  sizeBucket: string;
}

export function classifyEmployee(emp: number | string | null | undefined): EmployeeClassification {
  if (!isPresent(emp)) {
    return { kind: 'unavailable', numericValue: null, displayValue: 'Not Available', sizeBucket: 'Not Available' };
  }
  if (typeof emp === 'number' && !Number.isNaN(emp)) {
    let bucket = '1–50';
    if (emp > 1000) bucket = '1,000+';
    else if (emp > 500) bucket = '501–1,000';
    else if (emp > 200) bucket = '201–500';
    else if (emp > 50) bucket = '51–200';
    return { kind: 'exact', numericValue: emp, displayValue: emp.toLocaleString('en-IN'), sizeBucket: bucket };
  }
  const s = String(emp).trim();
  if (/^\d+$/.test(s)) {
    const n = parseInt(s, 10);
    return classifyEmployee(n);
  }
  if (s.includes('–') || s.includes('-')) {
    return { kind: 'range', numericValue: null, displayValue: s, sizeBucket: s.replace('-', '–') };
  }
  if (s.endsWith('+')) {
    return { kind: 'lower_bound', numericValue: null, displayValue: s, sizeBucket: `${s} (Lower Bound)` };
  }
  if (/approx/i.test(s)) {
    return { kind: 'approximate', numericValue: null, displayValue: s, sizeBucket: 'Approximate Count' };
  }
  return { kind: 'range', numericValue: null, displayValue: s, sizeBucket: s };
}

export type AutomationCategory =
  | 'Fully Automatic Claimed (Source-Reported)'
  | 'Process / Equipment-Specific Automation'
  | 'Group Initiative / Scope Undisclosed'
  | 'Not Available / Undisclosed';

export function classifyAutomation(val: string | null | undefined): AutomationCategory {
  if (!isPresent(val)) return 'Not Available / Undisclosed';
  const s = String(val).toLowerCase();
  if (s.includes('fully automatic')) return 'Fully Automatic Claimed (Source-Reported)';
  if (s.includes('group states') || s.includes('group reports') || s.includes('scope undisclosed')) {
    return 'Group Initiative / Scope Undisclosed';
  }
  return 'Process / Equipment-Specific Automation';
}

export function extractFoundingYear(val: string | null | undefined): number | null {
  if (!isPresent(val)) return null;
  const match = String(val).match(/\b(19\d{2}|20\d{2})\b/);
  return match ? parseInt(match[1], 10) : null;
}

export function classifyInstagramScope(
  ig: string | null | undefined,
  scopeText: string | null | undefined
): 'Company-Specific' | 'Parent / Group Account' | 'Unavailable / Left Blank' {
  if (!isPresent(ig)) return 'Unavailable / Left Blank';
  const s = (scopeText || '').toLowerCase();
  if (s.includes('parent') || s.includes('group account') || s.includes('not dana anand') || s.includes('not haryana')) {
    return 'Parent / Group Account';
  }
  return 'Company-Specific';
}

export function classifyLinkedInScope(
  li: string | null | undefined,
  evidence: ResearchEvidenceRecord[],
  companyName: string
): 'Company-Specific' | 'Shared Group Profile' | 'Unavailable' {
  if (!isPresent(li)) return 'Unavailable';
  const match = evidence.find(
    (e) =>
      e.Company === companyName &&
      (e.Fields || '').toLowerCase().includes('linkedin') &&
      ((e['Scope / limitations'] || '').toLowerCase().includes('group') ||
        (e['Scope / limitations'] || '').toLowerCase().includes('shared'))
  );
  if (match) return 'Shared Group Profile';
  return 'Company-Specific';
}

export function applyGlobalFilters(
  companies: CompanyRecord[],
  filters: GlobalFilters,
  evidence: ResearchEvidenceRecord[] = []
): CompanyRecord[] {
  return companies.filter((c) => {
    if (filters.search.trim()) {
      const q = filters.search.trim().toLowerCase();
      const hay = COMPANY_COLUMNS.map((k) => String(c[k] ?? '')).join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }

    if (filters.companyName.trim()) {
      if (!c['Company Name'].toLowerCase().includes(filters.companyName.trim().toLowerCase())) {
        return false;
      }
    }

    if (filters.location !== 'all') {
      if (extractLocationArea(c['Location']) !== filters.location) return false;
    }

    if (filters.productCategory !== 'all') {
      if (classifyProductCategory(c['Products']) !== filters.productCategory) return false;
    }

    if (filters.financialYear !== 'all') {
      if ((c['Revenue FY'] || 'Unavailable') !== filters.financialYear) return false;
    }

    if (filters.revenueScope !== 'all') {
      if (classifyRevenueScopeCategory(c['Revenue Scope']) !== filters.revenueScope) return false;
    }

    if (filters.revenueAvailability === 'available' && !isPresent(c['Revenue (INR Crore)'])) return false;
    if (filters.revenueAvailability === 'missing' && isPresent(c['Revenue (INR Crore)'])) return false;

    if (filters.employeeFilter !== 'all') {
      const empInfo = classifyEmployee(c['Employee']);
      if (filters.employeeFilter === 'available' && empInfo.kind === 'unavailable') return false;
      if (filters.employeeFilter === 'missing' && empInfo.kind !== 'unavailable') return false;
      if (filters.employeeFilter === 'exact' && empInfo.kind !== 'exact') return false;
      if (filters.employeeFilter === 'range' && empInfo.kind !== 'range') return false;
      if (filters.employeeFilter === 'lower_bound' && empInfo.kind !== 'lower_bound' && empInfo.kind !== 'approximate') {
        return false;
      }
    }

    if (filters.automationFilter !== 'all') {
      const autoCat = classifyAutomation(c['Automation or Non Automation']);
      if (filters.automationFilter === 'documented' && autoCat === 'Not Available / Undisclosed') return false;
      if (filters.automationFilter === 'full_claimed' && autoCat !== 'Fully Automatic Claimed (Source-Reported)') return false;
      if (filters.automationFilter === 'process_specific' && autoCat !== 'Process / Equipment-Specific Automation') return false;
      if (filters.automationFilter === 'group_undisclosed' && autoCat !== 'Group Initiative / Scope Undisclosed') return false;
      if (filters.automationFilter === 'unavailable' && autoCat !== 'Not Available / Undisclosed') return false;
    }

    if (filters.emailAvailability === 'available' && !isPresent(c['Email ID'])) return false;
    if (filters.emailAvailability === 'missing' && isPresent(c['Email ID'])) return false;

    if (filters.phoneAvailability === 'available' && !isPresent(c['Phone No.'])) return false;
    if (filters.phoneAvailability === 'missing' && isPresent(c['Phone No.'])) return false;

    if (filters.websiteAvailability === 'available' && !isPresent(c['Official Website'])) return false;
    if (filters.websiteAvailability === 'missing' && isPresent(c['Official Website'])) return false;

    if (filters.linkedinAvailability === 'available' && !isPresent(c['LinkedIn ID'])) return false;
    if (filters.linkedinAvailability === 'missing' && isPresent(c['LinkedIn ID'])) return false;

    if (filters.instagramAvailability === 'available' && !isPresent(c['Instagram Page'])) return false;
    if (filters.instagramAvailability === 'missing' && isPresent(c['Instagram Page'])) return false;

    void evidence;
    return true;
  });
}

export function computeCompleteness(companies: CompanyRecord[]) {
  const totalCompanies = companies.length;
  const totalCols = COMPANY_COLUMNS.length;
  const totalCells = totalCompanies * totalCols;
  let filledCells = 0;

  const columnStats: { column: CompanyColumnKey; filled: number; missing: number; pct: number }[] = COMPANY_COLUMNS.map(
    (col) => {
      let filled = 0;
      for (const c of companies) {
        if (isPresent(c[col])) filled++;
      }
      filledCells += filled;
      const missing = totalCompanies - filled;
      const pct = totalCompanies > 0 ? Math.round((filled / totalCompanies) * 1000) / 10 : 0;
      return { column: col, filled, missing, pct };
    }
  );

  const missingCells = totalCells - filledCells;
  const overallPct = totalCells > 0 ? Math.round((filledCells / totalCells) * 1000) / 10 : 0;

  return {
    totalCompanies,
    totalCols,
    totalCells,
    filledCells,
    missingCells,
    overallPct,
    columnStats,
  };
}

export function getLatestResearchDate(companies: CompanyRecord[], evidence: ResearchEvidenceRecord[]): string {
  const dates = [
    ...companies.map((c) => c['Research Date']).filter(isPresent),
    ...evidence.map((e) => e['Research date']).filter(isPresent),
  ] as string[];
  if (dates.length === 0) return 'Not Available';
  return dates.sort().reverse()[0];
}

// Export helpers using SheetJS (xlsx)
export function exportCompaniesToExcel(
  companies: CompanyRecord[],
  filename: string,
  evidence?: ResearchEvidenceRecord[],
  columnsToInclude: readonly CompanyColumnKey[] = COMPANY_COLUMNS
) {
  const rows = companies.map((c) => {
    const obj: Record<string, string | number> = {};
    for (const col of columnsToInclude) {
      const v = c[col];
      obj[col] = isPresent(v) ? (typeof v === 'number' ? v : String(v)) : '';
    }
    return obj;
  });

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(rows, { header: [...columnsToInclude] });
  XLSX.utils.book_append_sheet(wb, ws, 'Companies');

  if (evidence && evidence.length > 0) {
    const evWs = XLSX.utils.json_to_sheet(evidence);
    XLSX.utils.book_append_sheet(wb, evWs, 'Research Evidence');
  }

  XLSX.writeFile(wb, filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`);
}

export function exportCompaniesToCSV(
  companies: CompanyRecord[],
  filename: string,
  columnsToInclude: readonly CompanyColumnKey[] = COMPANY_COLUMNS
) {
  const rows = companies.map((c) => {
    const obj: Record<string, string | number> = {};
    for (const col of columnsToInclude) {
      const v = c[col];
      obj[col] = isPresent(v) ? (typeof v === 'number' ? v : String(v)) : '';
    }
    return obj;
  });

  const ws = XLSX.utils.json_to_sheet(rows, { header: [...columnsToInclude] });
  const csv = XLSX.utils.sheet_to_csv(ws);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export interface ParsedImportResult {
  companies: CompanyRecord[];
  evidence: ResearchEvidenceRecord[];
  warnings: string[];
  sheetNames: string[];
}

export async function parseUploadedSpreadsheet(file: File): Promise<ParsedImportResult> {
  const buffer = await file.arrayBuffer();
  const wb = XLSX.read(buffer, { type: 'array' });
  const sheetNames = wb.SheetNames;
  const warnings: string[] = [];

  if (sheetNames.length === 0) {
    throw new Error('The uploaded workbook contains no sheets.');
  }

  const companiesSheetName =
    sheetNames.find((n) => n.toLowerCase().trim() === 'companies') || sheetNames[0];
  const companiesSheet = wb.Sheets[companiesSheetName];
  const rawMatrix = XLSX.utils.sheet_to_json<unknown[]>(companiesSheet, {
    header: 1,
    defval: null,
  });

  if (rawMatrix.length < 2) {
    throw new Error(`Sheet "${companiesSheetName}" has insufficient rows to detect headers.`);
  }

  // Detect header row: workbook spec says Companies headers are in row 2 (index 1),
  // while CSV or flat exports may have headers in row 1 (index 0).
  const row0 = (rawMatrix[0] || []).map((v) => String(v ?? '').trim());
  const row1 = (rawMatrix[1] || []).map((v) => String(v ?? '').trim());

  let headerRowIdx = 0;
  if (row1.includes('Company Name')) {
    headerRowIdx = 1;
  } else if (row0.includes('Company Name')) {
    headerRowIdx = 0;
  } else {
    throw new Error(
      `Required header "Company Name" was not found in row 1 or row 2 of "${companiesSheetName}".`
    );
  }

  const headers = (rawMatrix[headerRowIdx] || []).map((v) => String(v ?? '').trim());
  const missingCols = ['Company Name', 'Products', 'Location'].filter((req) => !headers.includes(req));
  if (missingCols.length > 0) {
    warnings.push(`Missing recommended columns: ${missingCols.join(', ')}`);
  }

  const parsedCompanies: CompanyRecord[] = [];
  for (let i = headerRowIdx + 1; i < rawMatrix.length; i++) {
    const row = rawMatrix[i];
    if (!row || row.every((cell) => cell === null || String(cell).trim() === '')) continue;

    const record: Record<string, string | number | null> = {};
    for (const col of COMPANY_COLUMNS) {
      record[col] = null;
    }

    headers.forEach((h, idx) => {
      if (!h) return;
      const val = row[idx];
      if (val === undefined || val === null || String(val).trim() === '') {
        record[h] = null;
      } else if (typeof val === 'number') {
        record[h] = val;
      } else {
        const s = String(val).trim();
        if (h === 'Revenue (INR Crore)' || h === 'Employee' || h === 'Distance from IMT Manesar (km)') {
          if (/^\d+(\.\d+)?$/.test(s)) {
            record[h] = Number(s);
          } else {
            record[h] = s;
          }
        } else {
          record[h] = s;
        }
      }
    });

    if (isPresent(record['Company Name'])) {
      parsedCompanies.push(record as CompanyRecord);
    }
  }

  if (parsedCompanies.length === 0) {
    throw new Error('No valid company records found below the header row.');
  }

  const evidenceSheetName = sheetNames.find((n) => n.toLowerCase().trim() === 'research evidence');
  let parsedEvidence: ResearchEvidenceRecord[] = [];
  if (evidenceSheetName) {
    const evSheet = wb.Sheets[evidenceSheetName];
    const evRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(evSheet, { defval: null });
    parsedEvidence = evRows
      .filter((r) => isPresent(r['Company']))
      .map((r) => ({
        Company: String(r['Company']).trim(),
        Fields: isPresent(r['Fields']) ? String(r['Fields']).trim() : null,
        'Reported values': isPresent(r['Reported values']) ? String(r['Reported values']).trim() : null,
        'Source type': isPresent(r['Source type']) ? String(r['Source type']).trim() : null,
        'Source URL': isPresent(r['Source URL']) ? String(r['Source URL']).trim() : null,
        'Scope / limitations': isPresent(r['Scope / limitations'])
          ? String(r['Scope / limitations']).trim()
          : null,
        'Research date': isPresent(r['Research date']) ? String(r['Research date']).trim() : null,
      }));
  } else if (sheetNames.length > 1) {
    warnings.push('No "Research Evidence" worksheet found; existing evidence records preserved or empty.');
  }

  return {
    companies: parsedCompanies,
    evidence: parsedEvidence,
    warnings,
    sheetNames,
  };
}
