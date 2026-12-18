import { useMemo, useState } from 'react';
import {
  Phone,
  Mail,
  MapPin,
  Globe,
  Linkedin,
  Copy,
  ExternalLink,
  FileSpreadsheet,
  Search,
} from 'lucide-react';
import { CompanyColumnKey, CompanyRecord } from '../../types/dataset';
import { exportCompaniesToExcel, formatValue, isPresent, splitMultiValues } from '../../utils/dataUtils';

interface ContactDirectoryViewProps {
  companies: CompanyRecord[];
  onSelectCompany: (company: CompanyRecord) => void;
  onCopy: (text: string, label: string) => void;
}

const CONTACT_EXPORT_COLS: CompanyColumnKey[] = [
  'Company Name',
  'CEO / MD',
  'Department',
  'Email ID',
  'Phone No.',
  'Location',
  'Official Website',
  'LinkedIn ID',
  'Google Maps Listing Link',
];

export function ContactDirectoryView({
  companies,
  onSelectCompany,
  onCopy,
}: ContactDirectoryViewProps) {
  const [search, setSearch] = useState('');
  const [onlyEmail, setOnlyEmail] = useState(false);
  const [onlyPhone, setOnlyPhone] = useState(false);
  const [onlyWeb, setOnlyWeb] = useState(false);
  const [onlyCeo, setOnlyCeo] = useState(false);

  const filtered = useMemo(() => {
    return companies.filter((c) => {
      if (onlyEmail && !isPresent(c['Email ID'])) return false;
      if (onlyPhone && !isPresent(c['Phone No.'])) return false;
      if (onlyWeb && !isPresent(c['Official Website'])) return false;
      if (onlyCeo && !isPresent(c['CEO / MD'])) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const hay = [
          c['Company Name'],
          c['CEO / MD'],
          c['Department'],
          c['Email ID'],
          c['Phone No.'],
          c['Location'],
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [companies, search, onlyEmail, onlyPhone, onlyWeb, onlyCeo]);

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#1E293B]">Business Outreach Contact Directory</h2>
            <p className="text-xs text-[#64748B]">
              Focused outreach table showing <span className="font-mono font-semibold text-[#1E293B]">{filtered.length}</span>{' '}
              organizations. Missing records are explicitly marked without fabrication.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              exportCompaniesToExcel(
                filtered,
                'Manesar_Contact_Directory.xlsx',
                undefined,
                CONTACT_EXPORT_COLS
              )
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#16A34A] text-white rounded-lg hover:bg-[#15803D]"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export Contact List (.xlsx)</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search company, CEO/MD, email, phone, or address..."
              className="w-full pl-8 pr-3 py-2 text-xs bg-[#F5F7FA] border border-[#E2E8F0] rounded-lg text-[#1E293B] focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <button
            type="button"
            onClick={() => setOnlyEmail((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors ${
              onlyEmail
                ? 'bg-[#2563EB] text-white border-[#2563EB]'
                : 'bg-[#F5F7FA] text-[#1E293B] border-[#E2E8F0]'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Has Email</span>
          </button>

          <button
            type="button"
            onClick={() => setOnlyPhone((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors ${
              onlyPhone
                ? 'bg-[#16A34A] text-white border-[#16A34A]'
                : 'bg-[#F5F7FA] text-[#1E293B] border-[#E2E8F0]'
            }`}
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Has Phone</span>
          </button>

          <button
            type="button"
            onClick={() => setOnlyWeb((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors ${
              onlyWeb
                ? 'bg-[#0D9488] text-white border-[#0D9488]'
                : 'bg-[#F5F7FA] text-[#1E293B] border-[#E2E8F0]'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Has Website</span>
          </button>

          <button
            type="button"
            onClick={() => setOnlyCeo((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors ${
              onlyCeo
                ? 'bg-[#182538] text-white border-[#182538]'
                : 'bg-[#F5F7FA] text-[#1E293B] border-[#E2E8F0]'
            }`}
          >
            <span>Has CEO / MD</span>
          </button>
        </div>
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#182538] text-white">
                <th className="py-3 px-4 font-semibold">Company Name</th>
                <th className="py-3 px-4 font-semibold">CEO / MD</th>
                <th className="py-3 px-4 font-semibold">Department</th>
                <th className="py-3 px-4 font-semibold">Email ID</th>
                <th className="py-3 px-4 font-semibold">Phone Number</th>
                <th className="py-3 px-4 font-semibold">Complete Address</th>
                <th className="py-3 px-4 font-semibold">Website &amp; LinkedIn</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filtered.map((c, idx) => {
                const emails = splitMultiValues(c['Email ID']);
                const phones = splitMultiValues(c['Phone No.']);
                const mapsUrl = c['Google Maps Listing Link'] || c['Google Maps Search (lookup only)'];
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
                    <td className="py-3 px-4 text-[#1E293B] max-w-[180px]">
                      {isPresent(c['CEO / MD']) ? (
                        c['CEO / MD']
                      ) : (
                        <span className="text-[#94A3B8]">Not Available</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-[#64748B] max-w-[180px]">
                      {formatValue(c['Department'])}
                    </td>
                    <td className="py-3 px-4">
                      {emails.length > 0 ? (
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 font-mono text-[#1D4ED8]">
                            <Mail className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                            <a href={`mailto:${emails[0]}`} className="hover:underline">
                              {c['Email ID']}
                            </a>
                            <button
                              type="button"
                              onClick={() => onCopy(c['Email ID']!, 'Email address')}
                              className="text-[#64748B] hover:text-[#1E293B]"
                              title="Copy email"
                            >
                              <Copy className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <span className="text-[#B45309] bg-[#FFFBEB] px-2 py-0.5 rounded text-[11px]">
                          Email Missing
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      {phones.length > 0 ? (
                        <div className="flex items-center gap-1.5 font-mono text-[#15803D] whitespace-nowrap">
                          <Phone className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
                          <a href={`tel:${phones[0].replace(/[^+\d]/g, '')}`} className="hover:underline">
                            {c['Phone No.']}
                          </a>
                          <button
                            type="button"
                            onClick={() => onCopy(c['Phone No.']!, 'Phone number')}
                            className="text-[#64748B] hover:text-[#1E293B]"
                            title="Copy phone"
                          >
                            <Copy className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-[#B45309] bg-[#FFFBEB] px-2 py-0.5 rounded text-[11px]">
                          Phone Missing
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 max-w-[260px]">
                      <div className="flex items-start gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#EA580C] shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <div className="text-[#1E293B] leading-snug">{formatValue(c['Location'])}</div>
                          <div className="flex items-center gap-2 mt-1">
                            {mapsUrl && (
                              <a
                                href={mapsUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[11px] text-[#EA580C] hover:underline inline-flex items-center gap-0.5"
                              >
                                <span>Maps</span>
                                <ExternalLink className="w-2.5 h-2.5" />
                              </a>
                            )}
                            {isPresent(c['Location']) && (
                              <button
                                type="button"
                                onClick={() => onCopy(c['Location']!, 'Address')}
                                className="text-[11px] text-[#64748B] hover:text-[#1E293B]"
                              >
                                Copy
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {isPresent(c['Official Website']) ? (
                          <a
                            href={c['Official Website']!}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#0D9488]/10 text-[#0D9488] hover:bg-[#0D9488] hover:text-white transition-colors"
                          >
                            <Globe className="w-3 h-3" />
                            <span>Website</span>
                          </a>
                        ) : (
                          <span className="text-[#94A3B8]">No Web</span>
                        )}
                        {isPresent(c['LinkedIn ID']) ? (
                          <a
                            href={c['LinkedIn ID']!}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#0A66C2]/10 text-[#0A66C2] hover:bg-[#0A66C2] hover:text-white transition-colors"
                          >
                            <Linkedin className="w-3 h-3" />
                            <span>LinkedIn</span>
                          </a>
                        ) : (
                          <span className="text-[#94A3B8]">No LI</span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-[#64748B]">
                    No companies match the active contact filters.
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
