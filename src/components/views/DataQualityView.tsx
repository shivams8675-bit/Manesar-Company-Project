import { useMemo, useState } from 'react';
import { ShieldCheck, Info } from 'lucide-react';
import { COMPANY_COLUMNS, CompanyColumnKey, CompanyRecord } from '../../types/dataset';
import { computeCompleteness, isPresent } from '../../utils/dataUtils';
import { ChartCanvas } from '../ChartCanvas';

interface DataQualityViewProps {
  companies: CompanyRecord[];
  onSelectCompany: (company: CompanyRecord) => void;
}

export function DataQualityView({ companies, onSelectCompany }: DataQualityViewProps) {
  const [missingColFilter, setMissingColFilter] = useState<CompanyColumnKey>('Revenue (INR Crore)');

  const quality = useMemo(() => computeCompleteness(companies), [companies]);

  const categoryCompleteness = useMemo(() => {
    const calc = (cols: CompanyColumnKey[]) => {
      const total = companies.length * cols.length;
      if (total === 0) return 0;
      let filled = 0;
      companies.forEach((c) => {
        cols.forEach((col) => {
          if (isPresent(c[col])) filled++;
        });
      });
      return Math.round((filled / total) * 1000) / 10;
    };

    return [
      {
        label: 'Required Core Fields (Name, Products, Location)',
        pct: calc(['Company Name', 'Products', 'Location']),
        color: '#16A34A',
      },
      {
        label: 'Contact Information (Email, Phone, Website)',
        pct: calc(['Email ID', 'Phone No.', 'Official Website']),
        color: '#2563EB',
      },
      {
        label: 'Revenue & Scope Fields (Revenue, FY, Scope)',
        pct: calc(['Revenue (INR Crore)', 'Revenue FY', 'Revenue Scope']),
        color: '#0D9488',
      },
      {
        label: 'Employee & Scope Fields (Employee, Scope)',
        pct: calc(['Employee', 'Employee Scope']),
        color: '#7C3AED',
      },
      {
        label: 'Source & Verification Fields',
        pct: calc(['Source', 'Source URL(s)', 'Research Date', 'Website Verification', 'Data Verification Notes']),
        color: '#EA580C',
      },
    ];
  }, [companies]);

  const doughnutConfig = useMemo(
    () => ({
      type: 'doughnut' as const,
      data: {
        labels: ['Filled Cells', 'Missing / Blank Cells'],
        datasets: [
          {
            data: [quality.filledCells, quality.missingCells],
            backgroundColor: ['#2563EB', '#E2E8F0'],
            borderWidth: 0,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '66%',
        plugins: { legend: { position: 'bottom' as const } },
      },
    }),
    [quality]
  );

  const columnBarConfig = useMemo(
    () => ({
      type: 'bar' as const,
      data: {
        labels: quality.columnStats.map((s) => s.column),
        datasets: [
          {
            label: 'Completeness (%)',
            data: quality.columnStats.map((s) => s.pct),
            backgroundColor: quality.columnStats.map((s) =>
              s.pct >= 80 ? '#16A34A' : s.pct >= 40 ? '#2563EB' : s.pct > 0 ? '#D97706' : '#CBD5E1'
            ),
            borderRadius: 4,
          },
        ],
      },
      options: {
        indexAxis: 'y' as const,
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { min: 0, max: 100, title: { display: true, text: '% Filled' } },
          y: { ticks: { font: { size: 10 } } },
        },
      },
    }),
    [quality]
  );

  const companiesMissingSelectedCol = useMemo(
    () => companies.filter((c) => !isPresent(c[missingColFilter])),
    [companies, missingColFilter]
  );

  return (
    <div className="space-y-5">
      {/* Completeness vs Accuracy Disclaimer */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex items-start gap-3">
        <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
        <div className="text-xs text-[#64748B] leading-relaxed">
          <span className="font-semibold text-[#1E293B]">Completeness vs. Accuracy &amp; Verification: </span>
          Field fill rate measures whether a value is recorded (completeness). It is separate from data accuracy,
          independent audit status, or scope limitations (e.g., secondary filings, provisional figures, or unverified Maps/30 km radius status).
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
          <div className="text-xs text-[#64748B]">Total Records</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#1E293B] mt-1">
            {quality.totalCompanies}
          </div>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
          <div className="text-xs text-[#64748B]">Total Columns</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#1E293B] mt-1">
            {quality.totalCols}
          </div>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
          <div className="text-xs text-[#64748B]">Filled Cells</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#16A34A] mt-1">
            {quality.filledCells.toLocaleString('en-IN')}
          </div>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
          <div className="text-xs text-[#64748B]">Missing Cells</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#D97706] mt-1">
            {quality.missingCells.toLocaleString('en-IN')}
          </div>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 col-span-2 sm:col-span-1">
          <div className="text-xs text-[#64748B]">Overall Completeness</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#2563EB] mt-1">
            {quality.overallPct}%
          </div>
        </div>
      </div>

      {/* Category Progress + Overall Doughnut */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#2563EB]" />
            <h3 className="text-sm font-bold text-[#1E293B]">Domain Completeness Progress</h3>
          </div>
          <div className="space-y-4">
            {categoryCompleteness.map((item) => (
              <div key={item.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#1E293B]">{item.label}</span>
                  <span className="font-mono tabular-nums font-semibold text-[#1E293B]">{item.pct}%</span>
                </div>
                <div className="w-full h-2.5 bg-[#F1F5F9] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${item.pct}%`, backgroundColor: item.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <ChartCanvas
          title="Cell Fill Ratio"
          subtitle={`${quality.filledCells} filled / ${quality.totalCells} total cells`}
          config={doughnutConfig}
        />
      </div>

      {/* All 32 Columns Completeness Bar Chart */}
      <ChartCanvas
        title="Column-Wise Completeness Across All 32 Schema Fields"
        subtitle="Percentage of non-empty records per column"
        config={columnBarConfig}
        heightClass="h-[680px]"
      />

      {/* Companies Missing Specific Column */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
        <div className="p-4 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-[#1E293B]">
              Identify Companies with Missing Information ({companiesMissingSelectedCol.length})
            </h3>
            <p className="text-xs text-[#64748B]">
              Select any field to list companies where that attribute is currently unavailable.
            </p>
          </div>
          <select
            value={missingColFilter}
            onChange={(e) => setMissingColFilter(e.target.value as CompanyColumnKey)}
            className="px-3 py-2 text-xs bg-[#F5F7FA] border border-[#E2E8F0] rounded-lg text-[#1E293B]"
          >
            {COMPANY_COLUMNS.map((col) => (
              <option key={col} value={col}>
                Missing: {col}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#182538] text-white">
                <th className="py-3 px-4 font-semibold">Company Name</th>
                <th className="py-3 px-4 font-semibold">Products</th>
                <th className="py-3 px-4 font-semibold">Verification Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {companiesMissingSelectedCol.map((c, idx) => (
                <tr key={c['Company Name']} className={idx % 2 === 1 ? 'bg-[#F8FAFC]' : 'bg-white'}>
                  <td className="py-3 px-4 font-semibold">
                    <button
                      type="button"
                      onClick={() => onSelectCompany(c)}
                      className="text-left text-[#2563EB] hover:underline"
                    >
                      {c['Company Name']}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-[#1E293B]">{c['Products'] || 'Not Available'}</td>
                  <td className="py-3 px-4 text-[#64748B]">{c['Data Verification Notes'] || 'Not Available'}</td>
                </tr>
              ))}
              {companiesMissingSelectedCol.length === 0 && (
                <tr>
                  <td colSpan={3} className="py-8 text-center text-[#16A34A] font-medium">
                    100% populated — no companies are missing &ldquo;{missingColFilter}&rdquo;.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
