import { useMemo, useState } from 'react';
import { Users, Info } from 'lucide-react';
import { CompanyRecord } from '../../types/dataset';
import { classifyEmployee, formatValue } from '../../utils/dataUtils';
import { ChartCanvas } from '../ChartCanvas';

interface EmployeeViewProps {
  companies: CompanyRecord[];
  onSelectCompany: (company: CompanyRecord) => void;
}

const COLORS = ['#2563EB', '#7C3AED', '#0D9488', '#16A34A', '#EA580C', '#D97706'];

export function EmployeeView({ companies, onSelectCompany }: EmployeeViewProps) {
  const [kindFilter, setKindFilter] = useState<'all' | 'exact' | 'range' | 'lower_bound' | 'approximate' | 'unavailable'>('all');

  const breakdown = useMemo(() => {
    let exact = 0;
    let range = 0;
    let lowerBound = 0;
    let approx = 0;
    let unavailable = 0;
    for (const c of companies) {
      const k = classifyEmployee(c['Employee']).kind;
      if (k === 'exact') exact++;
      else if (k === 'range') range++;
      else if (k === 'lower_bound') lowerBound++;
      else if (k === 'approximate') approx++;
      else unavailable++;
    }
    return { exact, range, lowerBound, approx, unavailable };
  }, [companies]);

  const availConfig = useMemo(
    () => ({
      type: 'doughnut' as const,
      data: {
        labels: [
          'Exact Headcount / PF / Directory',
          'LinkedIn Size Range',
          'Lower Bound (e.g. 200+)',
          'Approximate Count',
          'Not Available',
        ],
        datasets: [
          {
            data: [
              breakdown.exact,
              breakdown.range,
              breakdown.lowerBound,
              breakdown.approx,
              breakdown.unavailable,
            ],
            backgroundColor: ['#2563EB', '#7C3AED', '#0D9488', '#EA580C', '#CBD5E1'],
            borderWidth: 0,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '60%',
        plugins: { legend: { position: 'bottom' as const, labels: { boxWidth: 12, font: { size: 11 } } } },
      },
    }),
    [breakdown]
  );

  // Company Size Range distribution (preserving exact recorded ranges without converting ranges to numbers)
  const sizeBucketConfig = useMemo(() => {
    const map = new Map<string, number>();
    companies.forEach((c) => {
      const bucket = classifyEmployee(c['Employee']).sizeBucket;
      if (bucket !== 'Not Available') {
        map.set(bucket, (map.get(bucket) || 0) + 1);
      }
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
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
      },
    };
  }, [companies]);

  // Exact counts bar chart ONLY
  const exactRecords = useMemo(() => {
    return companies
      .map((c) => ({ company: c, info: classifyEmployee(c['Employee']) }))
      .filter((r) => r.info.kind === 'exact' && r.info.numericValue !== null)
      .sort((a, b) => (b.info.numericValue || 0) - (a.info.numericValue || 0));
  }, [companies]);

  const exactBarConfig = useMemo(
    () => ({
      type: 'bar' as const,
      data: {
        labels: exactRecords.map((r) => r.company['Company Name']),
        datasets: [
          {
            label: 'Recorded Exact / Snapshot Count',
            data: exactRecords.map((r) => r.info.numericValue as number),
            backgroundColor: '#2563EB',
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
          x: { beginAtZero: true },
          y: { ticks: { font: { size: 11 } } },
        },
      },
    }),
    [exactRecords]
  );

  const filteredList = useMemo(() => {
    return companies.filter((c) => {
      if (kindFilter === 'all') return true;
      return classifyEmployee(c['Employee']).kind === kindFilter;
    });
  }, [companies, kindFilter]);

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex items-start gap-3">
        <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
        <div className="text-xs text-[#64748B] leading-relaxed">
          <span className="font-semibold text-[#1E293B]">Workforce Scope Integrity: </span>
          Exact numeric headcounts (EPFO/PF records, state directory industrial unit snapshots, and BRSR/annual reports)
          are separated from LinkedIn company-size ranges (e.g., 51–200) and lower bounds (e.g., 200+, 2000+).
          Ranges are never converted into arbitrary exact numbers.
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ChartCanvas
          title="Workforce Data Type Breakdown"
          subtitle="Distinguishes exact records from LinkedIn size ranges and lower bounds"
          config={availConfig}
        />
        <ChartCanvas
          title="Company Size Buckets (Recorded Data)"
          subtitle="Includes exact counts bucketed into ranges alongside reported size ranges"
          config={sizeBucketConfig}
        />
      </div>

      <ChartCanvas
        title="Exact Numeric Workforce Records (PF / State Directory / Filing)"
        subtitle="Only companies with exact numeric figures are plotted; ranges and lower bounds are tabulated below"
        config={exactBarConfig}
        heightClass="h-80"
      />

      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
        <div className="p-4 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#7C3AED]" />
            <h3 className="text-sm font-bold text-[#1E293B]">
              Company-Wise Employee &amp; Scope Directory ({filteredList.length})
            </h3>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['all', 'All'],
                ['exact', 'Exact Count'],
                ['range', 'LinkedIn Range'],
                ['lower_bound', 'Lower Bound'],
                ['approximate', 'Approximate'],
                ['unavailable', 'Not Available'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setKindFilter(k)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                  kindFilter === k
                    ? 'bg-[#2563EB] text-white border-[#2563EB]'
                    : 'bg-[#F5F7FA] text-[#1E293B] border-[#E2E8F0]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#182538] text-white">
                <th className="py-3 px-4 font-semibold">Company Name</th>
                <th className="py-3 px-4 font-semibold">Employee Value</th>
                <th className="py-3 px-4 font-semibold">Record Type</th>
                <th className="py-3 px-4 font-semibold">Employee Scope</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filteredList.map((c, idx) => {
                const info = classifyEmployee(c['Employee']);
                return (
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
                    <td className="py-3 px-4 font-mono tabular-nums font-semibold text-[#1E293B]">
                      {info.displayValue}
                    </td>
                    <td className="py-3 px-4 text-[#7C3AED] font-medium whitespace-nowrap">
                      {info.kind === 'exact'
                        ? 'Exact Numeric'
                        : info.kind === 'range'
                        ? 'Range'
                        : info.kind === 'lower_bound'
                        ? 'Lower Bound'
                        : info.kind === 'approximate'
                        ? 'Approximate'
                        : 'Not Available'}
                    </td>
                    <td className="py-3 px-4 text-[#64748B]">{formatValue(c['Employee Scope'])}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
