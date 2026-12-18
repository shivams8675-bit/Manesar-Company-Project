import { useState, useRef, useEffect } from 'react';
import {
  Menu,
  Search,
  Upload,
  Download,
  RefreshCw,
  SlidersHorizontal,
  ChevronDown,
  FileSpreadsheet,
  FileText,
  Printer,
  X,
} from 'lucide-react';

interface TopBarProps {
  datasetName: string;
  lastUpdateDate: string;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  onOpenMobileNav: () => void;
  onOpenImport: () => void;
  onReloadDataset: () => void;
  onExportAllExcel: () => void;
  onExportFilteredExcel: () => void;
  onExportFilteredCSV: () => void;
  onExportContactsExcel: () => void;
  onPrintSummary: () => void;
  filtersOpen: boolean;
  onToggleFilters: () => void;
  activeFilterCount: number;
  filteredCount: number;
  totalCount: number;
}

export function TopBar({
  datasetName,
  lastUpdateDate,
  searchQuery,
  onSearchChange,
  onOpenMobileNav,
  onOpenImport,
  onReloadDataset,
  onExportAllExcel,
  onExportFilteredExcel,
  onExportFilteredCSV,
  onExportContactsExcel,
  onPrintSummary,
  filtersOpen,
  onToggleFilters,
  activeFilterCount,
  filteredCount,
  totalCount,
}: TopBarProps) {
  const [exportOpen, setExportOpen] = useState(false);
  const exportRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (exportRef.current && !exportRef.current.contains(e.target as Node)) {
        setExportOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="bg-white border-b border-[#E2E8F0] sticky top-0 z-30 no-print">
      <div className="px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
        {/* Left: Mobile menu button + Brand / Dataset metadata */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileNav}
            aria-label="Open navigation menu"
            className="lg:hidden p-2 rounded-lg border border-[#E2E8F0] text-[#1E293B] hover:bg-[#F5F7FA]"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="text-base sm:text-[18px] font-bold text-[#1E293B] tracking-tight truncate">
              Manesar &amp; Gurugram Industrial Intelligence
            </h1>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#64748B] mt-0.5">
              <span className="truncate">Manufacturing Company Directory &amp; Business Analytics</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-[11px] text-[#1E293B] truncate max-w-[240px]">
                {datasetName}
              </span>
              <span aria-hidden="true">·</span>
              <span className="whitespace-nowrap">
                Updated <span className="font-mono tabular-nums">{lastUpdateDate}</span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-[#2563EB] font-medium whitespace-nowrap">
                {filteredCount}/{totalCount} shown
              </span>
            </div>
          </div>
        </div>

        {/* Right: Search + Action Controls */}
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap w-full xl:w-auto justify-end">
          <div className="relative flex-1 sm:w-64 xl:w-72">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search companies, products, contacts..."
              aria-label="Global search"
              className="w-full pl-9 pr-8 py-2 text-sm bg-[#F5F7FA] border border-[#E2E8F0] rounded-lg text-[#1E293B] placeholder:text-[#64748B] focus:outline-none focus:bg-white focus:border-[#2563EB] transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#1E293B]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleFilters}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              filtersOpen || activeFilterCount > 0
                ? 'bg-[#2563EB]/8 border-[#2563EB] text-[#2563EB]'
                : 'bg-white border-[#E2E8F0] text-[#1E293B] hover:bg-[#F5F7FA]'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="font-mono tabular-nums text-[11px] font-semibold">
                ({activeFilterCount})
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenImport}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[#E2E8F0] bg-white text-[#1E293B] hover:bg-[#F5F7FA] transition-colors whitespace-nowrap shrink-0"
          >
            <Upload className="w-3.5 h-3.5 text-[#0D9488]" />
            <span>Import Excel</span>
          </button>

          <div className="relative" ref={exportRef}>
            <button
              type="button"
              onClick={() => setExportOpen((o) => !o)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-[#2563EB] text-white hover:bg-[#1D4ED8] transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Data</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>

            {exportOpen && (
              <div className="absolute right-0 mt-1.5 w-60 bg-white border border-[#E2E8F0] rounded-xl shadow-lg py-1.5 z-50">
                <button
                  type="button"
                  onClick={() => {
                    onExportFilteredExcel();
                    setExportOpen(false);
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs text-[#1E293B] hover:bg-[#F5F7FA] flex items-center gap-2.5"
                >
                  <FileSpreadsheet className="w-4 h-4 text-[#16A34A]" />
                  <span>Export Filtered to Excel (.xlsx)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onExportFilteredCSV();
                    setExportOpen(false);
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs text-[#1E293B] hover:bg-[#F5F7FA] flex items-center gap-2.5"
                >
                  <FileText className="w-4 h-4 text-[#2563EB]" />
                  <span>Export Filtered to CSV (.csv)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onExportAllExcel();
                    setExportOpen(false);
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs text-[#1E293B] hover:bg-[#F5F7FA] flex items-center gap-2.5"
                >
                  <FileSpreadsheet className="w-4 h-4 text-[#0D9488]" />
                  <span>Export Full Dataset + Evidence</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onExportContactsExcel();
                    setExportOpen(false);
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs text-[#1E293B] hover:bg-[#F5F7FA] flex items-center gap-2.5"
                >
                  <FileSpreadsheet className="w-4 h-4 text-[#EA580C]" />
                  <span>Export Contact Directory (.xlsx)</span>
                </button>
                <div className="my-1 border-t border-[#E2E8F0]" />
                <button
                  type="button"
                  onClick={() => {
                    onPrintSummary();
                    setExportOpen(false);
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs text-[#1E293B] hover:bg-[#F5F7FA] flex items-center gap-2.5"
                >
                  <Printer className="w-4 h-4 text-[#64748B]" />
                  <span>Print Current Summary</span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onReloadDataset}
            title="Reload default dataset"
            className="inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium rounded-lg border border-[#E2E8F0] bg-white text-[#64748B] hover:text-[#1E293B] hover:bg-[#F5F7FA] transition-colors whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Reload</span>
          </button>
        </div>
      </div>
    </header>
  );
}
