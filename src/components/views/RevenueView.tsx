import { useMemo, useState } from 'react';
import { AlertTriangle, IndianRupee } from 'lucide-react';
import { CompanyRecord } from '../../types/dataset';
import {
  classifyRevenueScopeCategory,
  formatValue,
  isPresent,
  parseNumericRevenue,
} from '../../utils/dataUtils';
import { ChartCanvas } from '../ChartCanvas';

interface RevenueViewProps {
  companies: CompanyRecord[];
  onSelectCompany: (company: CompanyRecord) => void;
}

const COLORS = ['#2563EB', '#0D9488', '#16A34A', '#7C3AED', '#EA580C', '#D97706', '#0284C7'];

export function RevenueView({ companies, onSelectCompany }: RevenueViewProps) {
  const [selectedFY, setSelectedFY] = useState('all');
  const [selectedScope, setSelectedScope] = useState('all');

  const fyOptions = useMemo(
    () =>
      Array.from(
        new Set(companies.filter((c) => isPresent(c['Revenue FY'])).map((c) => String(c['Revenue FY'])))
      ).sort(),
    [companies]
  );

  const scopeOptions = useMemo(
    () =>
      Array.from(
        new Set(
          companies
            .filter((c) => isPresent(c['Revenue Scope']))
            .map((c) => classifyRevenueScopeCategory(c['Revenue Scope']))
        )
      ).sort(),
    [companies]
  );

  const filteredRevCompanies = useMemo(() => {
    return companies.filter((c) => {
      if (!isPresent(c['Revenue (INR Crore)'])) return false;
      if (selectedFY !== 'all' && c['Revenue FY'] !== selectedFY) return false;
      if (selectedScope !== 'all' && classifyRevenueScopeCategory(c['Revenue Scope']) !== selectedScope) {
        return false;
      }
      return true;
    });
  }, [companies, selectedFY, selectedScope]);

  // Separate numeric vs qualified/non-numeric
  const numericRecords = useMemo(
    () =>
      filteredRevCompanies
        .map((c) => ({ company: c, value: parseNumericRevenue(c['Revenue (INR Crore)']) }))
        .filter((r): r is { company: CompanyRecord; value: number } => r.value !== null)
        .sort((a, b) => b.value - a.value),
    [filteredRevCompanies]
  );

  const qualifiedRecords = useMemo(
    () =>
      filteredRevCompanies.filter((c) => parseNumericRevenue(c['Revenue (INR Crore)']) === null),
    [filteredRevCompanies]
  );

  // Availability Doughnut
  const availabilityConfig = useMemo(() => {
    let numeric = 0;
    let qualified = 0;
    let missing = 0;
    for (const c of companies) {
      if (!isPresent(c['Revenue (INR Crore)'])) missing++;
      else if (parseNumericRevenue(c['Revenue (INR Crore)']) !== null) numeric++;
      else qualified++;
    }
    return {
      type: 'doughnut' as const,
      data: {
        labels: ['Numeric Reported', 'Lower-Bound / Qualified', 'Not Available'],
        datasets: [
          {
            data: [numeric, qualified, missing],
            backgroundColor: ['#16A34A', '#D97706', '#CBD5E1'],
            borderWidth: 0,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '62%',
        plugins: { legend: { position: 'bottom' as const, labels: { boxWidth: 12, font: { size: 11 } } } },
      },
    };
  }, [companies]);

  // Scope distribution bar chart
  const scopeCountConfig = useMemo(() => {
    const map = new Map<string, number>();
    companies
      .filter((c) => isPresent(c['Revenue (INR Crore)']))
      .forEach((c) => {
        const sc = classifyRevenueScopeCategory(c['Revenue Scope']);
        map.set(sc, (map.get(sc) || 0) + 1);
      });
    const entries = Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
    return {
      type: 'bar' as const,
      data: {
        labels: entries.map(([k]) => k),
        datasets: [
          {
            label: 'Companies',
            data: entries.map(([, v]) => v),
            backgroundColor: entries.map((_, i) => COLORS[i % COLORS.length]),
            borderRadius: 6,
          },
        ],
      },
      options: {
        indexAxis: 'y' as const,
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { x: { beginAtZero: true, ticks: { precision: 0 } } },
      },
    };
  }, [companies]);

  // Comparison bar chart — strictly excludes Maruti Suzuki outlier unless filtered, or separates into two charts?
  // Better: show only the currently filtered scope/FY numeric companies, and label FY & Scope on every label!
  // Also exclude Maruti Suzuki 174,369.5 Cr from the mid-cap scale OR let user filter by FY/Scope and toggle OEM outlier!
  const [excludeMegaOem, setExcludeMegaOem] = useState(true);
  const chartNumericRecords = useMemo(() => {
    return numericRecords.filter(
      (r) => !(excludeMegaOem && r.value > 50000)
    );
  }, [numericRecords, excludeMegaOem]);

  const comparisonBarConfig = useMemo(() => {
    return {
      type: 'bar' as const,
      data: {
        labels: chartNumericRecords.map(
          (r) => `${r.company['Company Name']} (${r.company['Revenue FY'] || 'N/A'})`
        ),
        datasets: [
          {
            label: 'Reported Revenue (INR Crore — see Scope column)',
            data: chartNumericRecords.map((r) => r.value),
            backgroundColor: chartNumericRecords.map((r) => {
              const sc = classifyRevenueScopeCategory(r.company['Revenue Scope']);
              if (sc.includes('Consolidated')) return '#7C3AED';
              if (sc.includes('Standalone')) return '#2563EB';
              if (sc.includes('Operating')) return '#0D9488';
              if (sc.includes('Net Sales')) return '#16A34A';
              return '#EA580C';
            }),
            borderRadius: 6,
          },
        ],
      },
      options: {
        indexAxis: 'y' as const,
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: {
            beginAtZero: true,
            title: { display: true, text: 'INR Crore (Different Reporting Scopes & FYs)' },
          },
          y: { ticks: { font: { size: 11 } } },
        },
      },
    };
  }, [chartNumericRecords]);

  return (
    <div className="space-y-5">
      {/* Methodological Guardrail */}
      <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-xl p-4 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
        <div className="text-xs text-[#92400E] leading-relaxed">
          <span className="font-semibold">Financial Comparability Notice: </span>
          Reported figures span different reporting periods (FY 2022-23, FY 2023-24, FY 2024-25, FY 2025-26, and Calendar Year 2023)
          and accounting scopes (Standalone operations, Consolidated group provisional, Legal entity secondary filings, and Company net sales).
          Totals across incompatible scopes/years are deliberately NOT summed, and qualified lower bounds (e.g., &ldquo;221+&rdquo;) are excluded from numeric calculations.
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <IndianRupee className="w-4 h-4 text-[#16A34A]" />
          <h2 className="text-sm font-bold text-[#1E293B]">
            Revenue Analysis ({filteredRevCompanies.length} companies with recorded revenue)
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={selectedFY}
            onChange={(e) => setSelectedFY(e.target.value)}
            className="px-2.5 py-1.5 text-xs bg-[#F5F7FA] border border-[#E2E8F0] rounded-lg"
          >
            <option value="all">All Reporting Periods</option>
            {fyOptions.map((fy) => (
              <option key={fy} value={fy}>
                {fy}
              </option>
            ))}
          </select>

          <select
            value={selectedScope}
            onChange={(e) => setSelectedScope(e.target.value)}
            className="px-2.5 py-1.5 text-xs bg-[#F5F7FA] border border-[#E2E8F0] rounded-lg"
          >
            <option value="all">All Revenue Scopes</option>
            {scopeOptions.map((sc) => (
              <option key={sc} value={sc}>
                {sc}
              </option>
            ))}
          </select>

          <label className="inline-flex items-center gap-1.5 text-xs text-[#1E293B] cursor-pointer px-2.5 py-1.5 bg-[#F5F7FA] border border-[#E2E8F0] rounded-lg">
            <input
              type="checkbox"
              checked={excludeMegaOem}
              onChange={(e) => setExcludeMegaOem(e.target.checked)}
              className="rounded border-[#CBD5E1] text-[#2563EB]"
            />
            <span>Exclude &gt;50,000 Cr scale outlier in bar chart</span>
          </label>
        </div>
      </div>

      {/* Availability & Scope Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ChartCanvas
          title="Revenue Data Availability"
          subtitle="Numeric records vs qualified claims vs unavailable"
          config={availabilityConfig}
        />
        <ChartCanvas
          title="Revenue Reporting Scope Breakdown"
          subtitle="Distribution across accounting & entity scopes"
          config={scopeCountConfig}
        />
      </div>

      {/* Comparison Bar Chart */}
      <ChartCanvas
        title="Company Revenue Comparison (INR Crore)"
        subtitle="Color-coded by scope · Use Financial Year and Scope filters above for like-for-like comparison"
        config={comparisonBarConfig}
        heightClass="h-96"
      />

      {/* Non-numeric / Qualified Notice */}
      {qualifiedRecords.length > 0 && (
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
          <h3 className="text-xs font-semibold text-[#1E293B] mb-2">
            Non-Numeric / Lower-Bound Claims (Excluded from Numeric Charts)
          </h3>
          <div className="space-y-2 text-xs">
            {qualifiedRecords.map((c) => (
              <div key={c['Company Name']} className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => onSelectCompany(c)}
                  className="font-semibold text-[#2563EB] hover:underline"
                >
                  {c['Company Name']}
                </button>
                <span className="font-mono font-semibold text-[#D97706]">{c['Revenue (INR Crore)']} Cr</span>
                <span className="text-[#64748B]">FY: {formatValue(c['Revenue FY'])}</span>
                <span className="text-[#64748B]">{formatValue(c['Revenue Scope'])}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Detailed Revenue Table */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E2E8F0]">
          <h3 className="text-sm font-bold text-[#1E293B]">Company-Wise Revenue &amp; Scope Details</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#182538] text-white">
                <th className="py-3 px-4 font-semibold">Company Name</th>
                <th className="py-3 px-4 font-semibold text-right">Revenue (INR Cr)</th>
                <th className="py-3 px-4 font-semibold">Reporting Period (FY)</th>
                <th className="py-3 px-4 font-semibold">Scope Category</th>
                <th className="py-3 px-4 font-semibold">Exact Recorded Revenue Scope</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filteredRevCompanies.map((c, idx) => (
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
                  <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-[#1E293B]">
                    {c['Revenue (INR Crore)']}
                  </td>
                  <td className="py-3 px-4 font-mono text-[#1E293B] whitespace-nowrap">
                    {formatValue(c['Revenue FY'])}
                  </td>
                  <td className="py-3 px-4 text-[#0D9488] font-medium whitespace-nowrap">
                    {classifyRevenueScopeCategory(c['Revenue Scope'])}
                  </td>
                  <td className="py-3 px-4 text-[#64748B]">
                    {formatValue(c['Revenue Scope'])}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
