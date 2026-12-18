import { useMemo, useState } from 'react';
import { PackageCheck, Search } from 'lucide-react';
import { CompanyRecord } from '../../types/dataset';
import {
  classifyProductCategory,
  formatValue,
  isPresent,
  splitMultiValues,
} from '../../utils/dataUtils';
import { ChartCanvas } from '../ChartCanvas';

interface ProductsCustomersViewProps {
  companies: CompanyRecord[];
  onSelectCompany: (company: CompanyRecord) => void;
}

const COLORS = ['#2563EB', '#0D9488', '#16A34A', '#7C3AED', '#EA580C', '#D97706', '#0284C7'];

export function ProductsCustomersView({
  companies,
  onSelectCompany,
}: ProductsCustomersViewProps) {
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('all');
  const [onlyWithCustomers, setOnlyWithCustomers] = useState(false);

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    companies.forEach((c) => {
      const cat = classifyProductCategory(c['Products']);
      map.set(cat, (map.get(cat) || 0) + 1);
    });
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [companies]);

  const customerAvailability = useMemo(() => {
    const withCust = companies.filter((c) => isPresent(c['Customers'])).length;
    return { withCust, withoutCust: companies.length - withCust };
  }, [companies]);

  // Top recurring recorded customers (strictly from recorded Customers field)
  const topRecordedCustomers = useMemo(() => {
    const map = new Map<string, number>();
    companies.forEach((c) => {
      splitMultiValues(c['Customers']).forEach((rawCust) => {
        const clean = rawCust.replace(/\(.*?\)/g, '').trim();
        if (!clean) return;
        const normalized =
          /maruti/i.test(clean)
            ? 'Maruti Suzuki'
            : /mahindra/i.test(clean)
            ? 'Mahindra & Mahindra'
            : /suzuki/i.test(clean)
            ? 'Suzuki / Suzuki Motor'
            : /tata/i.test(clean)
            ? 'Tata Motors'
            : /honda/i.test(clean)
            ? 'Honda'
            : /daimler/i.test(clean)
            ? 'Daimler'
            : /motherson/i.test(clean)
            ? 'Motherson'
            : /tenneco/i.test(clean)
            ? 'Tenneco'
            : clean;
        map.set(normalized, (map.get(normalized) || 0) + 1);
      });
    });
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12);
  }, [companies]);

  const categoryChartConfig = useMemo(
    () => ({
      type: 'bar' as const,
      data: {
        labels: categoryCounts.map(([k]) => k),
        datasets: [
          {
            label: 'Companies',
            data: categoryCounts.map(([, v]) => v),
            backgroundColor: categoryCounts.map((_, i) => COLORS[i % COLORS.length]),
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
    }),
    [categoryCounts]
  );

  const customerAvailConfig = useMemo(
    () => ({
      type: 'doughnut' as const,
      data: {
        labels: ['Customers Recorded', 'Customers Not Disclosed'],
        datasets: [
          {
            data: [customerAvailability.withCust, customerAvailability.withoutCust],
            backgroundColor: ['#16A34A', '#CBD5E1'],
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
    }),
    [customerAvailability]
  );

  const topCustChartConfig = useMemo(
    () => ({
      type: 'bar' as const,
      data: {
        labels: topRecordedCustomers.map(([k]) => k),
        datasets: [
          {
            label: 'Recorded Supplier Mentions',
            data: topRecordedCustomers.map(([, v]) => v),
            backgroundColor: '#0D9488',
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
    }),
    [topRecordedCustomers]
  );

  const filtered = useMemo(() => {
    return companies.filter((c) => {
      if (selectedCat !== 'all' && classifyProductCategory(c['Products']) !== selectedCat) return false;
      if (onlyWithCustomers && !isPresent(c['Customers'])) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const hay = `${c['Company Name']} ${c['Products'] || ''} ${c['Customers'] || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [companies, selectedCat, onlyWithCustomers, search]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <ChartCanvas
            title="Product Category Distribution"
            subtitle="Derived strictly from recorded Products text"
            config={categoryChartConfig}
          />
        </div>
        <ChartCanvas
          title="Customer Disclosure Availability"
          subtitle="Publicly documented client lists vs undisclosed"
          config={customerAvailConfig}
        />
      </div>

      {topRecordedCustomers.length > 0 && (
        <ChartCanvas
          title="Most Frequently Recorded Customers"
          subtitle="Count of companies explicitly listing each customer in source records (no inferred relationships)"
          config={topCustChartConfig}
          heightClass="h-64"
        />
      )}

      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
        <div className="p-4 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <PackageCheck className="w-4 h-4 text-[#2563EB]" />
            <h3 className="text-sm font-bold text-[#1E293B]">
              Products &amp; Recorded Customer Relationships ({filtered.length})
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-64">
              <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products or customers..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#F5F7FA] border border-[#E2E8F0] rounded-lg"
              />
            </div>

            <select
              value={selectedCat}
              onChange={(e) => setSelectedCat(e.target.value)}
              className="px-2.5 py-1.5 text-xs bg-[#F5F7FA] border border-[#E2E8F0] rounded-lg"
            >
              <option value="all">All Categories</option>
              {categoryCounts.map(([cat, count]) => (
                <option key={cat} value={cat}>
                  {cat} ({count})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setOnlyWithCustomers((v) => !v)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border ${
                onlyWithCustomers
                  ? 'bg-[#16A34A] text-white border-[#16A34A]'
                  : 'bg-[#F5F7FA] text-[#1E293B] border-[#E2E8F0]'
              }`}
            >
              Only Recorded Customers
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#182538] text-white">
                <th className="py-3 px-4 font-semibold">Company Name</th>
                <th className="py-3 px-4 font-semibold">Category</th>
                <th className="py-3 px-4 font-semibold">Recorded Products</th>
                <th className="py-3 px-4 font-semibold">Recorded Customers</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filtered.map((c, idx) => (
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
                  <td className="py-3 px-4 text-[#0D9488] font-medium whitespace-nowrap">
                    {classifyProductCategory(c['Products'])}
                  </td>
                  <td className="py-3 px-4 text-[#1E293B] max-w-md">{formatValue(c['Products'])}</td>
                  <td className="py-3 px-4 text-[#1E293B] max-w-sm">
                    {isPresent(c['Customers']) ? (
                      c['Customers']
                    ) : (
                      <span className="text-[#94A3B8]">Not Available</span>
                    )}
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
