import { useMemo, useState } from 'react';
import { MapPin, ExternalLink, AlertTriangle, Search, Copy } from 'lucide-react';
import { CompanyRecord } from '../../types/dataset';
import {
  extractIndustrialRegion,
  extractLocationArea,
  formatValue,
  isPresent,
} from '../../utils/dataUtils';
import { ChartCanvas } from '../ChartCanvas';

interface GeographicViewProps {
  companies: CompanyRecord[];
  onSelectCompany: (company: CompanyRecord) => void;
  onCopy: (text: string, label: string) => void;
}

const COLORS = ['#2563EB', '#0D9488', '#16A34A', '#7C3AED', '#EA580C', '#D97706', '#0284C7', '#DC2626'];

export function GeographicView({ companies, onSelectCompany, onCopy }: GeographicViewProps) {
  const [locSearch, setLocSearch] = useState('');
  const [selectedArea, setSelectedArea] = useState('all');

  const areaCounts = useMemo(() => {
    const map = new Map<string, number>();
    companies.forEach((c) => {
      const area = extractLocationArea(c['Location']);
      map.set(area, (map.get(area) || 0) + 1);
    });
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [companies]);

  const regionCounts = useMemo(() => {
    const map = new Map<string, number>();
    companies.forEach((c) => {
      const reg = extractIndustrialRegion(c['Location']);
      map.set(reg, (map.get(reg) || 0) + 1);
    });
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [companies]);

  const areaChartConfig = useMemo(
    () => ({
      type: 'bar' as const,
      data: {
        labels: areaCounts.map(([k]) => k.replace('IMT Manesar — ', '')),
        datasets: [
          {
            label: 'Companies',
            data: areaCounts.map(([, v]) => v),
            backgroundColor: areaCounts.map((_, i) => COLORS[i % COLORS.length]),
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
    [areaCounts]
  );

  const regionChartConfig = useMemo(
    () => ({
      type: 'doughnut' as const,
      data: {
        labels: regionCounts.map(([k]) => k),
        datasets: [
          {
            data: regionCounts.map(([, v]) => v),
            backgroundColor: regionCounts.map((_, i) => COLORS[i % COLORS.length]),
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
    [regionCounts]
  );

  const filtered = useMemo(() => {
    return companies.filter((c) => {
      if (selectedArea !== 'all' && extractLocationArea(c['Location']) !== selectedArea) return false;
      if (locSearch.trim()) {
        const q = locSearch.trim().toLowerCase();
        const hay = `${c['Company Name']} ${c['Location'] || ''} ${c['Maps Match Notes'] || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [companies, selectedArea, locSearch]);

  return (
    <div className="space-y-5">
      {/* Radius & Coordinate Authenticity Notice */}
      <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-xl p-4 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
        <div className="text-xs text-[#92400E] leading-relaxed">
          <span className="font-semibold">Radius &amp; Geolocation Disclosure: </span>
          Exact distance from IMT Manesar (km) is uncalculated across all {companies.length} companies in this view.
          Companies are NOT represented as verified within a 30 km radius; no synthetic coordinates or fake map pins are rendered.
          All Google Maps links below reflect verified candidate Place IDs or lookup queries from the workbook.
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ChartCanvas
          title="Sector-Wise & Area Distribution"
          subtitle="Companies grouped by recorded IMT Manesar sector or Gurugram industrial zone"
          config={areaChartConfig}
        />
        <ChartCanvas
          title="Industrial Zone Classification"
          subtitle="Primary IMT Manesar vs multi-plant Gurugram & Bilaspur sites"
          config={regionChartConfig}
        />
      </div>

      {/* Search & Address Table */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
        <div className="p-4 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-[#1E293B]">Recorded Addresses &amp; Google Maps Verification</h3>
            <p className="text-xs text-[#64748B]">
              {filtered.length} locations shown
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-64">
              <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={locSearch}
                onChange={(e) => setLocSearch(e.target.value)}
                placeholder="Search sector, plot, road..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#F5F7FA] border border-[#E2E8F0] rounded-lg"
              />
            </div>
            <select
              value={selectedArea}
              onChange={(e) => setSelectedArea(e.target.value)}
              className="px-2.5 py-1.5 text-xs bg-[#F5F7FA] border border-[#E2E8F0] rounded-lg"
            >
              <option value="all">All Recorded Sectors / Areas</option>
              {areaCounts.map(([area, count]) => (
                <option key={area} value={area}>
                  {area} ({count})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#182538] text-white">
                <th className="py-3 px-4 font-semibold">Company Name</th>
                <th className="py-3 px-4 font-semibold">Sector / Area</th>
                <th className="py-3 px-4 font-semibold">Recorded Address</th>
                <th className="py-3 px-4 font-semibold">Radius Status</th>
                <th className="py-3 px-4 font-semibold">Maps Match Notes</th>
                <th className="py-3 px-4 font-semibold">Google Maps</th>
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
                  <td className="py-3 px-4 text-[#1E293B] whitespace-nowrap">
                    {extractLocationArea(c['Location'])}
                  </td>
                  <td className="py-3 px-4 text-[#1E293B] max-w-sm">
                    <div className="flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#EA580C] shrink-0 mt-0.5" />
                      <span>{formatValue(c['Location'])}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-[#64748B]">
                    {formatValue(c['Radius Verification'])}
                  </td>
                  <td className="py-3 px-4 text-[#64748B] max-w-xs">
                    {formatValue(c['Maps Match Notes'])}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      {isPresent(c['Google Maps Listing Link']) ? (
                        <a
                          href={c['Google Maps Listing Link']!}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#EA580C] text-white hover:bg-[#C2410C]"
                        >
                          <span>Listing</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : isPresent(c['Google Maps Search (lookup only)']) ? (
                        <a
                          href={c['Google Maps Search (lookup only)']!}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#F5F7FA] border border-[#E2E8F0] text-[#1E293B] hover:bg-[#E2E8F0]"
                        >
                          <span>Lookup Only</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-[#94A3B8]">Not Available</span>
                      )}
                      {isPresent(c['Location']) && (
                        <button
                          type="button"
                          onClick={() => onCopy(c['Location']!, 'Address')}
                          title="Copy address"
                          className="p-1 text-[#64748B] hover:text-[#1E293B]"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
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
