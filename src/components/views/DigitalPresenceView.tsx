import { useMemo, useState } from 'react';
import { Globe, Linkedin, Instagram, ExternalLink } from 'lucide-react';
import { CompanyRecord, ResearchEvidenceRecord } from '../../types/dataset';
import {
  classifyInstagramScope,
  classifyLinkedInScope,
  formatValue,
  isPresent,
} from '../../utils/dataUtils';
import { ChartCanvas } from '../ChartCanvas';

interface DigitalPresenceViewProps {
  companies: CompanyRecord[];
  evidence: ResearchEvidenceRecord[];
  onSelectCompany: (company: CompanyRecord) => void;
}

export function DigitalPresenceView({
  companies,
  evidence,
  onSelectCompany,
}: DigitalPresenceViewProps) {
  const [channelFilter, setChannelFilter] = useState<'all' | 'website' | 'linkedin' | 'instagram'>('all');

  const summary = useMemo(() => {
    let websites = 0;
    let liCompany = 0;
    let liGroup = 0;
    let igCompany = 0;
    let igGroup = 0;

    companies.forEach((c) => {
      if (isPresent(c['Official Website'])) websites++;
      const liSc = classifyLinkedInScope(c['LinkedIn ID'], evidence, c['Company Name']);
      if (liSc === 'Company-Specific') liCompany++;
      else if (liSc === 'Shared Group Profile') liGroup++;

      const igSc = classifyInstagramScope(c['Instagram Page'], c['Instagram Scope / Verification']);
      if (igSc === 'Company-Specific') igCompany++;
      else if (igSc === 'Parent / Group Account') igGroup++;
    });

    return { websites, liCompany, liGroup, igCompany, igGroup };
  }, [companies, evidence]);

  const channelChartConfig = useMemo(
    () => ({
      type: 'bar' as const,
      data: {
        labels: ['Official Website', 'LinkedIn Profile', 'Instagram Page'],
        datasets: [
          {
            label: 'Company-Specific',
            data: [summary.websites, summary.liCompany, summary.igCompany],
            backgroundColor: '#0D9488',
            borderRadius: 4,
          },
          {
            label: 'Parent / Shared Group Account',
            data: [0, summary.liGroup, summary.igGroup],
            backgroundColor: '#D97706',
            borderRadius: 4,
          },
          {
            label: 'Not Available',
            data: [
              companies.length - summary.websites,
              companies.length - summary.liCompany - summary.liGroup,
              companies.length - summary.igCompany - summary.igGroup,
            ],
            backgroundColor: '#E2E8F0',
            borderRadius: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom' as const, labels: { boxWidth: 12, font: { size: 11 } } } },
        scales: {
          x: { stacked: true },
          y: { stacked: true, beginAtZero: true, ticks: { precision: 0 } },
        },
      },
    }),
    [companies.length, summary]
  );

  const filtered = useMemo(() => {
    return companies.filter((c) => {
      if (channelFilter === 'website') return isPresent(c['Official Website']);
      if (channelFilter === 'linkedin') return isPresent(c['LinkedIn ID']);
      if (channelFilter === 'instagram') return isPresent(c['Instagram Page']);
      return true;
    });
  }, [companies, channelFilter]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex items-center justify-between">
          <div>
            <div className="text-xs text-[#64748B]">Official Websites</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-[#1E293B] mt-1">
              {summary.websites} / {companies.length}
            </div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-[#0D9488]/10 flex items-center justify-center">
            <Globe className="w-5 h-5 text-[#0D9488]" />
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex items-center justify-between">
          <div>
            <div className="text-xs text-[#64748B]">LinkedIn Profiles</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-[#1E293B] mt-1">
              {summary.liCompany + summary.liGroup} / {companies.length}
            </div>
            <div className="text-[11px] text-[#64748B] mt-0.5">
              {summary.liCompany} company · {summary.liGroup} shared group
            </div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-[#0A66C2]/10 flex items-center justify-center">
            <Linkedin className="w-5 h-5 text-[#0A66C2]" />
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex items-center justify-between">
          <div>
            <div className="text-xs text-[#64748B]">Instagram Profiles</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-[#1E293B] mt-1">
              {summary.igCompany + summary.igGroup} / {companies.length}
            </div>
            <div className="text-[11px] text-[#64748B] mt-0.5">
              {summary.igCompany} company · {summary.igGroup} parent/group
            </div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-[#EA580C]/10 flex items-center justify-center">
            <Instagram className="w-5 h-5 text-[#EA580C]" />
          </div>
        </div>
      </div>

      <ChartCanvas
        title="Digital Presence by Ownership Scope"
        subtitle="Explicitly distinguishes company-specific accounts from parent-group or shared-group profiles"
        config={channelChartConfig}
        heightClass="h-64"
      />

      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
        <div className="p-4 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-[#1E293B]">
            Digital Channels &amp; Account Verification ({filtered.length})
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['all', 'All'],
                ['website', 'Has Website'],
                ['linkedin', 'Has LinkedIn'],
                ['instagram', 'Has Instagram'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setChannelFilter(k)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border ${
                  channelFilter === k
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
                <th className="py-3 px-4 font-semibold">Official Website</th>
                <th className="py-3 px-4 font-semibold">Website Verification</th>
                <th className="py-3 px-4 font-semibold">LinkedIn Profile &amp; Scope</th>
                <th className="py-3 px-4 font-semibold">Instagram Page &amp; Scope</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filtered.map((c, idx) => {
                const liScope = classifyLinkedInScope(c['LinkedIn ID'], evidence, c['Company Name']);
                const igScope = classifyInstagramScope(
                  c['Instagram Page'],
                  c['Instagram Scope / Verification']
                );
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
                    <td className="py-3 px-4">
                      {isPresent(c['Official Website']) ? (
                        <a
                          href={c['Official Website']!}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#0D9488] hover:underline break-all"
                        >
                          <span>{c['Official Website']!.replace(/^https?:\/\/(www\.)?/, '')}</span>
                          <ExternalLink className="w-3 h-3 shrink-0" />
                        </a>
                      ) : (
                        <span className="text-[#94A3B8]">Not Available</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-[#64748B] max-w-xs">
                      {formatValue(c['Website Verification'])}
                    </td>
                    <td className="py-3 px-4">
                      {isPresent(c['LinkedIn ID']) ? (
                        <div>
                          <a
                            href={c['LinkedIn ID']!}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#0A66C2] hover:underline"
                          >
                            <span>Open Profile</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                          <div
                            className={`text-[11px] mt-0.5 ${
                              liScope === 'Shared Group Profile' ? 'text-[#D97706]' : 'text-[#16A34A]'
                            }`}
                          >
                            {liScope}
                          </div>
                        </div>
                      ) : (
                        <span className="text-[#94A3B8]">Not Available</span>
                      )}
                    </td>
                    <td className="py-3 px-4 max-w-xs">
                      {isPresent(c['Instagram Page']) ? (
                        <div>
                          <a
                            href={c['Instagram Page']!}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#E1306C] hover:underline"
                          >
                            <span>Open Instagram</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                          <div
                            className={`text-[11px] mt-0.5 ${
                              igScope === 'Parent / Group Account' ? 'text-[#D97706] font-medium' : 'text-[#16A34A]'
                            }`}
                          >
                            {igScope} — {formatValue(c['Instagram Scope / Verification'])}
                          </div>
                        </div>
                      ) : (
                        <span className="text-[#64748B] text-[11px]">
                          {formatValue(c['Instagram Scope / Verification'], 'Not Available')}
                        </span>
                      )}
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
