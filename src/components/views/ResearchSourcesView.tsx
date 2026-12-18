import { useMemo, useState } from 'react';
import { BookOpenCheck, ExternalLink, Search } from 'lucide-react';
import { CompanyRecord, ResearchEvidenceRecord } from '../../types/dataset';

interface ResearchSourcesViewProps {
  evidence: ResearchEvidenceRecord[];
  companies: CompanyRecord[];
  onSelectCompany: (company: CompanyRecord) => void;
}

export function ResearchSourcesView({
  evidence,
  companies,
  onSelectCompany,
}: ResearchSourcesViewProps) {
  const [search, setSearch] = useState('');
  const [companyFilter, setCompanyFilter] = useState('all');
  const [sourceTypeFilter, setSourceTypeFilter] = useState('all');

  const companyNames = useMemo(
    () => Array.from(new Set(evidence.map((e) => e.Company))).sort(),
    [evidence]
  );

  const sourceTypes = useMemo(
    () =>
      Array.from(
        new Set(evidence.map((e) => e['Source type']).filter((s): s is string => Boolean(s)))
      ).sort(),
    [evidence]
  );

  const filtered = useMemo(() => {
    return evidence.filter((ev) => {
      if (companyFilter !== 'all' && ev.Company !== companyFilter) return false;
      if (sourceTypeFilter !== 'all' && ev['Source type'] !== sourceTypeFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const hay = [
          ev.Company,
          ev.Fields,
          ev['Reported values'],
          ev['Source type'],
          ev['Scope / limitations'],
          ev['Source URL'],
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [evidence, companyFilter, sourceTypeFilter, search]);

  const handleOpenCompany = (name: string) => {
    const found = companies.find(
      (c) => c['Company Name'].trim().toLowerCase() === name.trim().toLowerCase()
    );
    if (found) onSelectCompany(found);
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <BookOpenCheck className="w-4 h-4 text-[#2563EB]" />
            <div>
              <h2 className="text-base font-bold text-[#1E293B]">
                Research Evidence &amp; Source Audit Log
              </h2>
              <p className="text-xs text-[#64748B]">
                Showing <span className="font-mono font-semibold text-[#1E293B]">{filtered.length}</span> of{' '}
                <span className="font-mono">{evidence.length}</span> source-linked research evidence records
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search evidence values, fields, limitations..."
              className="w-full pl-8 pr-3 py-2 text-xs bg-[#F5F7FA] border border-[#E2E8F0] rounded-lg"
            />
          </div>

          <select
            value={companyFilter}
            onChange={(e) => setCompanyFilter(e.target.value)}
            className="px-3 py-2 text-xs bg-[#F5F7FA] border border-[#E2E8F0] rounded-lg"
          >
            <option value="all">All Companies ({companyNames.length})</option>
            {companyNames.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>

          <select
            value={sourceTypeFilter}
            onChange={(e) => setSourceTypeFilter(e.target.value)}
            className="px-3 py-2 text-xs bg-[#F5F7FA] border border-[#E2E8F0] rounded-lg"
          >
            <option value="all">All Source Types ({sourceTypes.length})</option>
            {sourceTypes.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#182538] text-white">
                <th className="py-3 px-4 font-semibold">Company</th>
                <th className="py-3 px-4 font-semibold">Fields</th>
                <th className="py-3 px-4 font-semibold">Reported Values</th>
                <th className="py-3 px-4 font-semibold">Source Type</th>
                <th className="py-3 px-4 font-semibold">Scope / Limitations</th>
                <th className="py-3 px-4 font-semibold">Source URL</th>
                <th className="py-3 px-4 font-semibold">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filtered.map((ev, idx) => {
                const hasCompany = companies.some(
                  (c) => c['Company Name'].trim().toLowerCase() === ev.Company.trim().toLowerCase()
                );
                return (
                  <tr key={idx} className={idx % 2 === 1 ? 'bg-[#F8FAFC]' : 'bg-white'}>
                    <td className="py-3 px-4 font-semibold min-w-[180px]">
                      {hasCompany ? (
                        <button
                          type="button"
                          onClick={() => handleOpenCompany(ev.Company)}
                          className="text-left text-[#2563EB] hover:underline"
                        >
                          {ev.Company}
                        </button>
                      ) : (
                        <span className="text-[#1E293B]">{ev.Company}</span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-medium text-[#0D9488] min-w-[150px]">
                      {ev.Fields || 'Not Available'}
                    </td>
                    <td className="py-3 px-4 text-[#1E293B] max-w-sm">
                      {ev['Reported values'] || 'Not Available'}
                    </td>
                    <td className="py-3 px-4 text-[#1E293B] whitespace-nowrap">
                      {ev['Source type'] || 'Not Available'}
                    </td>
                    <td className="py-3 px-4 text-[#64748B] max-w-xs">
                      {ev['Scope / limitations'] || 'Not Available'}
                    </td>
                    <td className="py-3 px-4 max-w-[200px]">
                      {ev['Source URL'] ? (
                        <a
                          href={ev['Source URL']}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#2563EB] hover:underline truncate max-w-[190px]"
                          title={ev['Source URL']}
                        >
                          <span className="truncate">{ev['Source URL'].replace(/^https?:\/\/(www\.)?/, '')}</span>
                          <ExternalLink className="w-3 h-3 shrink-0" />
                        </a>
                      ) : (
                        <span className="text-[#94A3B8]">Not Available</span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono text-[#64748B] whitespace-nowrap">
                      {ev['Research date'] || 'Not Available'}
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-[#64748B]">
                    No research evidence records match your filters.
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
