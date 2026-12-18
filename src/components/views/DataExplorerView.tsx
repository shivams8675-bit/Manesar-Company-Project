import { useMemo, useState } from 'react';
import {
  ArrowUp,
  ArrowDown,
  Columns3,
  RotateCcw,
  FileSpreadsheet,
  FileText,
  Printer,
  Copy,
  ExternalLink,
  Search,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  COMPANY_COLUMNS,
  CompanyColumnKey,
  CompanyRecord,
  GlobalFilters,
} from '../../types/dataset';
import {
  exportCompaniesToCSV,
  exportCompaniesToExcel,
  isPresent,
  parseNumericRevenue,
  splitSourceUrls,
} from '../../utils/dataUtils';

interface DataExplorerViewProps {
  companies: CompanyRecord[];
  globalFilters: GlobalFilters;
  onResetGlobalFilters: () => void;
  onSelectCompany: (company: CompanyRecord) => void;
  onCopy: (text: string, label: string) => void;
}

const URL_COLUMNS = new Set<CompanyColumnKey>([
  'LinkedIn ID',
  'Official Website',
  'Instagram Page',
  'Google Search Link',
  'Google Maps Listing Link',
  'Google Maps Search (lookup only)',
]);

export function DataExplorerView({
  companies,
  globalFilters,
  onResetGlobalFilters,
  onSelectCompany,
  onCopy,
}: DataExplorerViewProps) {
  const [visibleCols, setVisibleCols] = useState<Set<CompanyColumnKey>>(
    () => new Set(COMPANY_COLUMNS)
  );
  const [colMenuOpen, setColMenuOpen] = useState(false);
  const [colFilters, setColFilters] = useState<Partial<Record<CompanyColumnKey, string>>>({});
  const [revMin, setRevMin] = useState('');
  const [revMax, setRevMax] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [sortCol, setSortCol] = useState<CompanyColumnKey>('Company Name');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [pageSize, setPageSize] = useState<number>(25);
  const [page, setPage] = useState<number>(1);
  const [explorerSearch, setExplorerSearch] = useState('');

  const allDepartments = useMemo(() => {
    const set = new Set<string>();
    companies.forEach((c) => {
      if (isPresent(c['Department'])) {
        String(c['Department'])
          .split(';')
          .map((d) => d.trim())
          .filter(Boolean)
          .forEach((d) => set.add(d));
      }
    });
    return Array.from(set).sort();
  }, [companies]);

  const filtered = useMemo(() => {
    const minVal = revMin.trim() !== '' ? Number(revMin) : null;
    const maxVal = revMax.trim() !== '' ? Number(revMax) : null;

    const list = companies.filter((c) => {
      if (explorerSearch.trim()) {
        const q = explorerSearch.trim().toLowerCase();
        const hay = COMPANY_COLUMNS.map((k) => String(c[k] ?? '')).join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (deptFilter !== 'all') {
        const depts = String(c['Department'] || '')
          .split(';')
          .map((d) => d.trim());
        if (!depts.includes(deptFilter)) return false;
      }

      if (minVal !== null || maxVal !== null) {
        const num = parseNumericRevenue(c['Revenue (INR Crore)']);
        if (num === null) return false;
        if (minVal !== null && num < minVal) return false;
        if (maxVal !== null && num > maxVal) return false;
      }

      for (const [col, q] of Object.entries(colFilters)) {
        if (!q || !q.trim()) continue;
        const val = String(c[col as CompanyColumnKey] ?? 'Not Available').toLowerCase();
        if (!val.includes(q.trim().toLowerCase())) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      const va = a[sortCol];
      const vb = b[sortCol];
      if (!isPresent(va) && !isPresent(vb)) return 0;
      if (!isPresent(va)) return 1;
      if (!isPresent(vb)) return -1;

      if (sortCol === 'Revenue (INR Crore)' || sortCol === 'Employee') {
        const na = typeof va === 'number' ? va : /^\d+(\.\d+)?$/.test(String(va)) ? Number(va) : null;
        const nb = typeof vb === 'number' ? vb : /^\d+(\.\d+)?$/.test(String(vb)) ? Number(vb) : null;
        if (na !== null && nb !== null) {
          return sortDir === 'asc' ? na - nb : nb - na;
        }
      }
      const cmp = String(va).localeCompare(String(vb), undefined, { numeric: true });
      return sortDir === 'asc' ? cmp : -cmp;
    });

    return list;
  }, [companies, explorerSearch, deptFilter, revMin, revMax, colFilters, sortCol, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = useMemo(
    () => filtered.slice((safePage - 1) * pageSize, safePage * pageSize),
    [filtered, safePage, pageSize]
  );

  const orderedVisibleColumns = COMPANY_COLUMNS.filter((c) => visibleCols.has(c));

  const toggleColumn = (col: CompanyColumnKey) => {
    if (col === 'Company Name') return; // Keep Company Name frozen anchor always visible
    const next = new Set(visibleCols);
    if (next.has(col)) next.delete(col);
    else next.add(col);
    setVisibleCols(next);
  };

  const handleSort = (col: CompanyColumnKey) => {
    if (sortCol === col) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortCol(col);
      setSortDir('asc');
    }
    setPage(1);
  };

  const handleResetAll = () => {
    setColFilters({});
    setRevMin('');
    setRevMax('');
    setDeptFilter('all');
    setExplorerSearch('');
    setVisibleCols(new Set(COMPANY_COLUMNS));
    onResetGlobalFilters();
    setPage(1);
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-3 no-print">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#1E293B]">
              Advanced Data Explorer ({COMPANY_COLUMNS.length} Columns)
            </h2>
            <p className="text-xs text-[#64748B]">
              Showing <span className="font-mono font-semibold text-[#1E293B]">{filtered.length}</span>{' '}
              matching records · Frozen Company Name column · Click any cell URL or company name
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <button
                type="button"
                onClick={() => setColMenuOpen((o) => !o)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#F5F7FA] hover:bg-[#E2E8F0]/70 border border-[#E2E8F0] rounded-lg text-[#1E293B]"
              >
                <Columns3 className="w-3.5 h-3.5" />
                <span>Columns ({orderedVisibleColumns.length}/{COMPANY_COLUMNS.length})</span>
              </button>
              {colMenuOpen && (
                <div className="absolute right-0 mt-1.5 w-72 max-h-96 overflow-y-auto bg-white border border-[#E2E8F0] rounded-xl shadow-xl p-3 z-40 space-y-1.5">
                  <div className="flex items-center justify-between pb-2 border-b border-[#E2E8F0]">
                    <span className="text-xs font-semibold text-[#1E293B]">Column Visibility</span>
                    <button
                      type="button"
                      onClick={() => setVisibleCols(new Set(COMPANY_COLUMNS))}
                      className="text-[11px] text-[#2563EB] hover:underline"
                    >
                      Show All
                    </button>
                  </div>
                  {COMPANY_COLUMNS.map((col, idx) => (
                    <label
                      key={col}
                      className="flex items-center gap-2 text-xs text-[#1E293B] py-1 px-1.5 rounded hover:bg-[#F5F7FA] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={visibleCols.has(col)}
                        disabled={col === 'Company Name'}
                        onChange={() => toggleColumn(col)}
                        className="rounded border-[#CBD5E1] text-[#2563EB]"
                      />
                      <span className="font-mono text-[10px] text-[#64748B] w-5">{idx + 1}.</span>
                      <span className="truncate">{col}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() =>
                exportCompaniesToExcel(
                  filtered,
                  'Manesar_Filtered_Data_Explorer.xlsx',
                  undefined,
                  orderedVisibleColumns
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#16A34A] text-white rounded-lg hover:bg-[#15803D]"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Export Excel</span>
            </button>

            <button
              type="button"
              onClick={() =>
                exportCompaniesToCSV(
                  filtered,
                  'Manesar_Filtered_Data_Explorer.csv',
                  orderedVisibleColumns
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#2563EB] text-white rounded-lg hover:bg-[#1D4ED8]"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-[#E2E8F0] text-[#1E293B] rounded-lg hover:bg-[#F5F7FA]"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>

            <button
              type="button"
              onClick={handleResetAll}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#F5F7FA] border border-[#E2E8F0] text-[#1E293B] rounded-lg hover:bg-[#E2E8F0]/70"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Explorer-specific filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 pt-2 border-t border-[#E2E8F0]">
          <div className="relative lg:col-span-2">
            <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={explorerSearch}
              onChange={(e) => {
                setExplorerSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search across all 32 columns..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#F5F7FA] border border-[#E2E8F0] rounded-lg text-[#1E293B] focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <select
            value={deptFilter}
            onChange={(e) => {
              setDeptFilter(e.target.value);
              setPage(1);
            }}
            className="px-2.5 py-1.5 text-xs bg-[#F5F7FA] border border-[#E2E8F0] rounded-lg text-[#1E293B]"
          >
            <option value="all">Department: All</option>
            {allDepartments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <input
            type="number"
            value={revMin}
            onChange={(e) => {
              setRevMin(e.target.value);
              setPage(1);
            }}
            placeholder="Numeric Rev Min (Cr)"
            className="px-2.5 py-1.5 text-xs bg-[#F5F7FA] border border-[#E2E8F0] rounded-lg text-[#1E293B] font-mono"
          />
          <input
            type="number"
            value={revMax}
            onChange={(e) => {
              setRevMax(e.target.value);
              setPage(1);
            }}
            placeholder="Numeric Rev Max (Cr)"
            className="px-2.5 py-1.5 text-xs bg-[#F5F7FA] border border-[#E2E8F0] rounded-lg text-[#1E293B] font-mono"
          />
        </div>
        {(globalFilters.search || globalFilters.location !== 'all') && (
          <div className="text-[11px] text-[#2563EB]">
            Global filters are currently active and narrowing the dataset above.
          </div>
        )}
      </div>

      {/* Spreadsheet Table */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
        <div className="overflow-x-auto max-h-[68vh]">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="sticky top-0 z-20">
              <tr className="bg-[#182538] text-white">
                {orderedVisibleColumns.map((col, idx) => {
                  const isFrozen = col === 'Company Name';
                  return (
                    <th
                      key={col}
                      className={`py-3 px-3.5 font-semibold whitespace-nowrap border-r border-slate-700/60 select-none ${
                        isFrozen ? 'sticky left-0 z-30 bg-[#182538] shadow-[2px_0_4px_rgba(0,0,0,0.18)]' : ''
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleSort(col)}
                        className="inline-flex items-center gap-1.5 hover:text-blue-200 transition-colors"
                      >
                        <span className="text-[10px] font-mono text-slate-400">{idx + 1}.</span>
                        <span>{col}</span>
                        {sortCol === col &&
                          (sortDir === 'asc' ? (
                            <ArrowUp className="w-3 h-3 text-blue-300" />
                          ) : (
                            <ArrowDown className="w-3 h-3 text-blue-300" />
                          ))}
                      </button>
                    </th>
                  );
                })}
              </tr>
              {/* Individual column filter row */}
              <tr className="bg-[#23324A] border-b border-slate-700 no-print">
                {orderedVisibleColumns.map((col) => {
                  const isFrozen = col === 'Company Name';
                  return (
                    <th
                      key={`${col}-filter`}
                      className={`p-1.5 border-r border-slate-700/60 ${
                        isFrozen ? 'sticky left-0 z-30 bg-[#23324A]' : ''
                      }`}
                    >
                      <input
                        type="text"
                        value={colFilters[col] || ''}
                        onChange={(e) => {
                          setColFilters((prev) => ({ ...prev, [col]: e.target.value }));
                          setPage(1);
                        }}
                        placeholder="Filter..."
                        className="w-full min-w-[110px] px-2 py-1 text-[11px] font-normal bg-white/10 text-white placeholder:text-slate-400 rounded border border-white/15 focus:outline-none focus:bg-white/20"
                      />
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {paginated.map((c, rowIdx) => {
                const rowBg = rowIdx % 2 === 1 ? 'bg-[#F8FAFC]' : 'bg-white';
                return (
                  <tr key={c['Company Name']} className={`${rowBg} hover:bg-blue-50/40`}>
                    {orderedVisibleColumns.map((col) => {
                      const val = c[col];
                      const isFrozen = col === 'Company Name';

                      if (isFrozen) {
                        return (
                          <td
                            key={col}
                            className={`py-2.5 px-3.5 font-semibold sticky left-0 z-10 border-r border-[#E2E8F0] min-w-[220px] max-w-[260px] shadow-[2px_0_4px_rgba(0,0,0,0.04)] ${rowBg}`}
                          >
                            <button
                              type="button"
                              onClick={() => onSelectCompany(c)}
                              className="text-left text-[#2563EB] hover:underline truncate block w-full"
                              title={c['Company Name']}
                            >
                              {c['Company Name']}
                            </button>
                          </td>
                        );
                      }

                      if (!isPresent(val)) {
                        return (
                          <td key={col} className="py-2.5 px-3.5 text-[#94A3B8] whitespace-nowrap border-r border-[#E2E8F0]/60">
                            Not Available
                          </td>
                        );
                      }

                      const strVal = String(val);

                      // Highlight Email, Phone, Location
                      if (col === 'Email ID') {
                        return (
                          <td
                            key={col}
                            className="py-2.5 px-3.5 bg-[#EFF6FF]/60 font-mono text-[#1D4ED8] whitespace-nowrap border-r border-[#E2E8F0]/60"
                            title={strVal}
                          >
                            <div className="flex items-center gap-1.5">
                              <span className="truncate max-w-[220px]">{strVal}</span>
                              <button
                                type="button"
                                onClick={() => onCopy(strVal, 'Email ID')}
                                className="text-[#64748B] hover:text-[#1E293B] shrink-0"
                                title="Copy Email"
                              >
                                <Copy className="w-3 h-3" />
                              </button>
                            </div>
                          </td>
                        );
                      }

                      if (col === 'Phone No.') {
                        return (
                          <td
                            key={col}
                            className="py-2.5 px-3.5 bg-[#F0FDF4]/70 font-mono text-[#15803D] whitespace-nowrap border-r border-[#E2E8F0]/60"
                            title={strVal}
                          >
                            <div className="flex items-center gap-1.5">
                              <span className="truncate max-w-[200px]">{strVal}</span>
                              <button
                                type="button"
                                onClick={() => onCopy(strVal, 'Phone number')}
                                className="text-[#64748B] hover:text-[#1E293B] shrink-0"
                                title="Copy Phone"
                              >
                                <Copy className="w-3 h-3" />
                              </button>
                            </div>
                          </td>
                        );
                      }

                      if (col === 'Location') {
                        return (
                          <td
                            key={col}
                            className="py-2.5 px-3.5 bg-[#FFF7ED]/70 text-[#9A3412] min-w-[240px] max-w-[320px] border-r border-[#E2E8F0]/60"
                            title={strVal}
                          >
                            <div className="flex items-center justify-between gap-1.5">
                              <span className="truncate">{strVal}</span>
                              <button
                                type="button"
                                onClick={() => onCopy(strVal, 'Address')}
                                className="text-[#64748B] hover:text-[#1E293B] shrink-0"
                                title="Copy Address"
                              >
                                <Copy className="w-3 h-3" />
                              </button>
                            </div>
                          </td>
                        );
                      }

                      if (URL_COLUMNS.has(col)) {
                        return (
                          <td key={col} className="py-2.5 px-3.5 whitespace-nowrap border-r border-[#E2E8F0]/60 max-w-[220px]">
                            <a
                              href={strVal}
                              target="_blank"
                              rel="noopener noreferrer"
                              title={strVal}
                              className="inline-flex items-center gap-1 text-[#2563EB] hover:underline truncate max-w-[200px]"
                            >
                              <span className="truncate">{strVal.replace(/^https?:\/\/(www\.)?/, '')}</span>
                              <ExternalLink className="w-3 h-3 shrink-0" />
                            </a>
                          </td>
                        );
                      }

                      if (col === 'Source URL(s)') {
                        const urls = splitSourceUrls(strVal);
                        return (
                          <td key={col} className="py-2.5 px-3.5 whitespace-nowrap border-r border-[#E2E8F0]/60" title={strVal}>
                            <div className="flex items-center gap-2">
                              {urls.slice(0, 2).map((u, i) => (
                                <a
                                  key={i}
                                  href={u}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[#2563EB] hover:underline inline-flex items-center gap-0.5"
                                >
                                  <span>Link {i + 1}</span>
                                  <ExternalLink className="w-2.5 h-2.5" />
                                </a>
                              ))}
                              {urls.length > 2 && (
                                <span className="text-[#64748B]">+{urls.length - 2} more</span>
                              )}
                            </div>
                          </td>
                        );
                      }

                      const isNumericCol = col === 'Revenue (INR Crore)' || col === 'Employee';
                      return (
                        <td
                          key={col}
                          title={strVal}
                          className={`py-2.5 px-3.5 border-r border-[#E2E8F0]/60 max-w-[260px] truncate ${
                            isNumericCol ? 'font-mono tabular-nums text-right text-[#1E293B] font-medium' : 'text-[#1E293B]'
                          }`}
                        >
                          {strVal}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}

              {paginated.length === 0 && (
                <tr>
                  <td colSpan={orderedVisibleColumns.length} className="py-10 text-center text-[#64748B]">
                    No records match the current Data Explorer filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="px-4 py-3 border-t border-[#E2E8F0] bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-3 text-xs no-print">
          <div className="flex items-center gap-2 text-[#64748B]">
            <span>Rows per page:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="px-2 py-1 bg-white border border-[#E2E8F0] rounded-md text-[#1E293B] font-mono"
            >
              {[10, 25, 50, 100].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
            <span className="font-mono tabular-nums">
              Showing {filtered.length === 0 ? 0 : (safePage - 1) * pageSize + 1}–
              {Math.min(safePage * pageSize, filtered.length)} of {filtered.length}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded-md border border-[#E2E8F0] bg-white text-[#1E293B] disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2 font-mono tabular-nums text-[#1E293B]">
              Page {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded-md border border-[#E2E8F0] bg-white text-[#1E293B] disabled:opacity-40"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
