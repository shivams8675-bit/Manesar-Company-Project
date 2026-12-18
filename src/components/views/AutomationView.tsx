import { useMemo, useState } from 'react';
import { Cpu, AlertTriangle } from 'lucide-react';
import { CompanyRecord } from '../../types/dataset';
import { AutomationCategory, classifyAutomation, formatValue } from '../../utils/dataUtils';
import { ChartCanvas } from '../ChartCanvas';

interface AutomationViewProps {
  companies: CompanyRecord[];
  onSelectCompany: (company: CompanyRecord) => void;
}

export function AutomationView({ companies, onSelectCompany }: AutomationViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<AutomationCategory | 'all'>('all');

  const counts = useMemo(() => {
    const categories: AutomationCategory[] = [
      'Process / Equipment-Specific Automation',
      'Fully Automatic Claimed (Source-Reported)',
      'Group Initiative / Scope Undisclosed',
      'Not Available / Undisclosed',
    ];
    const map = new Map<AutomationCategory, number>();
    categories.forEach((cat) => map.set(cat, 0));
    companies.forEach((c) => {
      const cat = classifyAutomation(c['Automation or Non Automation']);
      map.set(cat, (map.get(cat) || 0) + 1);
    });
    return map;
  }, [companies]);

  const doughnutConfig = useMemo(
    () => ({
      type: 'doughnut' as const,
      data: {
        labels: [
          'Process / Equipment-Specific',
          'Fully Automatic Claimed (Source)',
          'Group Initiative / Undisclosed Scope',
          'Not Available / Undisclosed',
        ],
        datasets: [
          {
            data: [
              counts.get('Process / Equipment-Specific Automation') || 0,
              counts.get('Fully Automatic Claimed (Source-Reported)') || 0,
              counts.get('Group Initiative / Scope Undisclosed') || 0,
              counts.get('Not Available / Undisclosed') || 0,
            ],
            backgroundColor: ['#0D9488', '#16A34A', '#EA580C', '#CBD5E1'],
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
    [counts]
  );

  const barConfig = useMemo(
    () => ({
      type: 'bar' as const,
      data: {
        labels: ['Process-Specific', 'Full Plant Claimed', 'Group Initiative', 'Not Available'],
        datasets: [
          {
            label: 'Companies',
            data: [
              counts.get('Process / Equipment-Specific Automation') || 0,
              counts.get('Fully Automatic Claimed (Source-Reported)') || 0,
              counts.get('Group Initiative / Scope Undisclosed') || 0,
              counts.get('Not Available / Undisclosed') || 0,
            ],
            backgroundColor: ['#0D9488', '#16A34A', '#EA580C', '#94A3B8'],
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
    [counts]
  );

  const filtered = useMemo(() => {
    return companies.filter((c) => {
      if (selectedCategory === 'all') return true;
      return classifyAutomation(c['Automation or Non Automation']) === selectedCategory;
    });
  }, [companies, selectedCategory]);

  return (
    <div className="space-y-5">
      <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-xl p-4 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
        <div className="text-xs text-[#92400E] leading-relaxed">
          <span className="font-semibold">Automation Classification Rule: </span>
          Missing automation records are explicitly labeled as &ldquo;Not Available / Undisclosed&rdquo; and are
          never treated as non-automated. Evidence of CNC/VMC centers, EDM, or specific robotic welding/deburring cells
          is classified strictly as process- or equipment-specific rather than full-factory automation.
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ChartCanvas
          title="Automation Documentation Breakdown"
          subtitle="Strict separation of process-level facts vs undisclosed site-wide automation"
          config={doughnutConfig}
        />
        <ChartCanvas
          title="Companies by Automation Evidence Category"
          subtitle="Derived solely from documented Automation or Non Automation fields"
          config={barConfig}
        />
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
        <div className="p-4 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-[#0D9488]" />
            <h3 className="text-sm font-bold text-[#1E293B]">
              Automation Evidence Register ({filtered.length})
            </h3>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['all', 'All'],
                ['Process / Equipment-Specific Automation', 'Process / Equipment Specific'],
                ['Fully Automatic Claimed (Source-Reported)', 'Fully Automatic Claimed'],
                ['Group Initiative / Scope Undisclosed', 'Group Initiative'],
                ['Not Available / Undisclosed', 'Undisclosed / N/A'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setSelectedCategory(k)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                  selectedCategory === k
                    ? 'bg-[#0D9488] text-white border-[#0D9488]'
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
                <th className="py-3 px-4 font-semibold">Classification</th>
                <th className="py-3 px-4 font-semibold">Documented Automation Evidence</th>
                <th className="py-3 px-4 font-semibold">Source Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filtered.map((c, idx) => {
                const cat = classifyAutomation(c['Automation or Non Automation']);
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
                    <td className="py-3 px-4 font-medium text-[#0D9488] whitespace-nowrap">{cat}</td>
                    <td className="py-3 px-4 text-[#1E293B]">
                      {formatValue(c['Automation or Non Automation'], 'Not Available / Undisclosed')}
                    </td>
                    <td className="py-3 px-4 text-[#64748B] max-w-xs">
                      {formatValue(c['Source Notes'])}
                    </td>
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
