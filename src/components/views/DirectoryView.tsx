import { useMemo, useState } from 'react';
import {
  LayoutGrid,
  Table2,
  Phone,
  Mail,
  MapPin,
  Globe,
  Factory,
  UserCheck,
  IndianRupee,
  Users,
  ArrowUpDown,
  Copy,
  ExternalLink,
} from 'lucide-react';
import { CompanyRecord } from '../../types/dataset';
import {
  classifyAutomation,
  classifyEmployee,
  extractLocationArea,
  formatValue,
  getCompanyInitials,
  isPresent,
  parseNumericRevenue,
  splitMultiValues,
} from '../../utils/dataUtils';

interface DirectoryViewProps {
  companies: CompanyRecord[];
  onSelectCompany: (company: CompanyRecord) => void;
  onCopy: (text: string, label: string) => void;
}

type SortKey = 'name_asc' | 'name_desc' | 'rev_desc' | 'emp_desc';

export function DirectoryView({ companies, onSelectCompany, onCopy }: DirectoryViewProps) {
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [nameSearch, setNameSearch] = useState('');
  const [productSearch, setProductSearch] = useState('');
  const [locationFilter, setLocationFilter] = useState('all');
  const [contactFilter, setContactFilter] = useState<'all' | 'email' | 'phone' | 'both'>('all');
  const [revFilter, setRevFilter] = useState<'all' | 'available' | 'missing'>('all');
  const [empFilter, setEmpFilter] = useState<'all' | 'available' | 'missing'>('all');
  const [autoFilter, setAutoFilter] = useState<'all' | 'documented' | 'missing'>('all');
  const [sortBy, setSortBy] = useState<SortKey>('name_asc');

  const locations = useMemo(
    () => Array.from(new Set(companies.map((c) => extractLocationArea(c['Location'])))).sort(),
    [companies]
  );

  const filtered = useMemo(() => {
    const list = companies.filter((c) => {
      if (nameSearch.trim() && !c['Company Name'].toLowerCase().includes(nameSearch.trim().toLowerCase())) {
        return false;
      }
      if (
        productSearch.trim() &&
        !String(c['Products'] || '').toLowerCase().includes(productSearch.trim().toLowerCase())
      ) {
        return false;
      }
      if (locationFilter !== 'all' && extractLocationArea(c['Location']) !== locationFilter) {
        return false;
      }
      if (contactFilter === 'email' && !isPresent(c['Email ID'])) return false;
      if (contactFilter === 'phone' && !isPresent(c['Phone No.'])) return false;
      if (contactFilter === 'both' && (!isPresent(c['Email ID']) || !isPresent(c['Phone No.']))) return false;
      if (revFilter === 'available' && !isPresent(c['Revenue (INR Crore)'])) return false;
      if (revFilter === 'missing' && isPresent(c['Revenue (INR Crore)'])) return false;
      if (empFilter === 'available' && !isPresent(c['Employee'])) return false;
      if (empFilter === 'missing' && isPresent(c['Employee'])) return false;
      if (
        autoFilter === 'documented' &&
        classifyAutomation(c['Automation or Non Automation']) === 'Not Available / Undisclosed'
      ) {
        return false;
      }
      if (
        autoFilter === 'missing' &&
        classifyAutomation(c['Automation or Non Automation']) !== 'Not Available / Undisclosed'
      ) {
        return false;
      }
      return true;
    });

    list.sort((a, b) => {
      if (sortBy === 'name_asc') return a['Company Name'].localeCompare(b['Company Name']);
      if (sortBy === 'name_desc') return b['Company Name'].localeCompare(a['Company Name']);
      if (sortBy === 'rev_desc') {
        const ra = parseNumericRevenue(a['Revenue (INR Crore)']) ?? -1;
        const rb = parseNumericRevenue(b['Revenue (INR Crore)']) ?? -1;
        return rb - ra;
      }
      if (sortBy === 'emp_desc') {
        const ea = classifyEmployee(a['Employee']).numericValue ?? -1;
        const eb = classifyEmployee(b['Employee']).numericValue ?? -1;
        return eb - ea;
      }
      return 0;
    });

    return list;
  }, [
    companies,
    nameSearch,
    productSearch,
    locationFilter,
    contactFilter,
    revFilter,
    empFilter,
    autoFilter,
    sortBy,
  ]);

  return (
    <div className="space-y-5">
      {/* Directory Controls Bar */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#1E293B]">Company Directory</h2>
            <p className="text-xs text-[#64748B]">
              Showing <span className="font-mono font-semibold text-[#1E293B]">{filtered.length}</span> of{' '}
              <span className="font-mono">{companies.length}</span> active companies
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex items-center p-1 bg-[#F5F7FA] border border-[#E2E8F0] rounded-lg">
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  viewMode === 'cards'
                    ? 'bg-white text-[#1E293B] shadow-sm'
                    : 'text-[#64748B] hover:text-[#1E293B]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Card View</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  viewMode === 'table'
                    ? 'bg-white text-[#1E293B] shadow-sm'
                    : 'text-[#64748B] hover:text-[#1E293B]'
                }`}
              >
                <Table2 className="w-3.5 h-3.5" />
                <span>Table View</span>
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8 gap-2.5">
          <input
            type="text"
            value={nameSearch}
            onChange={(e) => setNameSearch(e.target.value)}
            placeholder="Search company name..."
            className="px-3 py-2 text-xs bg-[#F5F7FA] border border-[#E2E8F0] rounded-lg text-[#1E293B] focus:outline-none focus:border-[#2563EB]"
          />
          <input
            type="text"
            value={productSearch}
            onChange={(e) => setProductSearch(e.target.value)}
            placeholder="Search product..."
            className="px-3 py-2 text-xs bg-[#F5F7FA] border border-[#E2E8F0] rounded-lg text-[#1E293B] focus:outline-none focus:border-[#2563EB]"
          />
          <select
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            className="px-2.5 py-2 text-xs bg-[#F5F7FA] border border-[#E2E8F0] rounded-lg text-[#1E293B]"
          >
            <option value="all">All Locations</option>
            {locations.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
          <select
            value={contactFilter}
            onChange={(e) => setContactFilter(e.target.value as 'all' | 'email' | 'phone' | 'both')}
            className="px-2.5 py-2 text-xs bg-[#F5F7FA] border border-[#E2E8F0] rounded-lg text-[#1E293B]"
          >
            <option value="all">Contact: Any</option>
            <option value="email">Has Email</option>
            <option value="phone">Has Phone</option>
            <option value="both">Has Both Email &amp; Phone</option>
          </select>
          <select
            value={revFilter}
            onChange={(e) => setRevFilter(e.target.value as 'all' | 'available' | 'missing')}
            className="px-2.5 py-2 text-xs bg-[#F5F7FA] border border-[#E2E8F0] rounded-lg text-[#1E293B]"
          >
            <option value="all">Revenue: Any</option>
            <option value="available">Revenue Available</option>
            <option value="missing">Revenue Missing</option>
          </select>
          <select
            value={empFilter}
            onChange={(e) => setEmpFilter(e.target.value as 'all' | 'available' | 'missing')}
            className="px-2.5 py-2 text-xs bg-[#F5F7FA] border border-[#E2E8F0] rounded-lg text-[#1E293B]"
          >
            <option value="all">Employees: Any</option>
            <option value="available">Employee Info Available</option>
            <option value="missing">Employee Info Missing</option>
          </select>
          <select
            value={autoFilter}
            onChange={(e) => setAutoFilter(e.target.value as 'all' | 'documented' | 'missing')}
            className="px-2.5 py-2 text-xs bg-[#F5F7FA] border border-[#E2E8F0] rounded-lg text-[#1E293B]"
          >
            <option value="all">Automation: Any</option>
            <option value="documented">Automation Documented</option>
            <option value="missing">Undisclosed / N/A</option>
          </select>
          <div className="relative">
            <ArrowUpDown className="w-3.5 h-3.5 text-[#64748B] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              className="w-full pl-8 pr-2.5 py-2 text-xs bg-[#F5F7FA] border border-[#E2E8F0] rounded-lg text-[#1E293B]"
            >
              <option value="name_asc">Name (A–Z)</option>
              <option value="name_desc">Name (Z–A)</option>
              <option value="rev_desc">Numeric Revenue (High–Low)</option>
              <option value="emp_desc">Exact Headcount (High–Low)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-10 text-center">
          <Factory className="w-8 h-8 text-[#64748B] mx-auto mb-2" />
          <div className="text-sm font-semibold text-[#1E293B]">No companies match these directory filters</div>
          <p className="text-xs text-[#64748B] mt-1">
            Adjust your directory search or global filters to view matching organizations.
          </p>
        </div>
      ) : viewMode === 'cards' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((c) => {
            const phones = splitMultiValues(c['Phone No.']);
            const emails = splitMultiValues(c['Email ID']);
            const empInfo = classifyEmployee(c['Employee']);
            const mapsUrl = c['Google Maps Listing Link'] || c['Google Maps Search (lookup only)'];

            return (
              <div
                key={c['Company Name']}
                className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-[#2563EB]/50 transition-colors"
              >
                <div className="space-y-3">
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-[#182538] text-white flex items-center justify-center font-display font-bold text-xs shrink-0">
                        {getCompanyInitials(c['Company Name'])}
                      </div>
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => onSelectCompany(c)}
                          className="text-left text-[15px] font-bold text-[#1E293B] hover:text-[#2563EB] transition-colors leading-snug"
                        >
                          {c['Company Name']}
                        </button>
                        <div className="flex items-center gap-1.5 text-xs text-[#64748B] mt-0.5">
                          <MapPin className="w-3.5 h-3.5 text-[#EA580C] shrink-0" />
                          <span className="truncate">{extractLocationArea(c['Location'])}</span>
                        </div>
                      </div>
                    </div>
                    <Factory className="w-4 h-4 text-[#64748B] shrink-0 mt-1" />
                  </div>

                  {/* Products */}
                  <p className="text-xs text-[#1E293B] leading-relaxed line-clamp-2">
                    {formatValue(c['Products'])}
                  </p>

                  {/* Metrics Grid */}
                  <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-[#E2E8F0] text-xs">
                    <div>
                      <div className="text-[11px] text-[#64748B] flex items-center gap-1">
                        <IndianRupee className="w-3 h-3 text-[#0D9488]" />
                        <span>Reported Revenue</span>
                      </div>
                      <div className="font-mono font-semibold text-[#1E293B] mt-0.5 tabular-nums">
                        {isPresent(c['Revenue (INR Crore)']) ? `₹ ${c['Revenue (INR Crore)']} Cr` : 'Not Available'}
                      </div>
                      <div className="text-[11px] text-[#64748B]">
                        FY: {formatValue(c['Revenue FY'])}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#64748B] flex items-center gap-1">
                        <Users className="w-3 h-3 text-[#7C3AED]" />
                        <span>Employees</span>
                      </div>
                      <div className="font-mono font-semibold text-[#1E293B] mt-0.5 tabular-nums">
                        {empInfo.displayValue}
                      </div>
                      <div className="text-[11px] text-[#64748B] truncate" title={c['CEO / MD'] || undefined}>
                        <UserCheck className="w-3 h-3 inline mr-1 text-[#64748B]" />
                        {formatValue(c['CEO / MD'])}
                      </div>
                    </div>
                  </div>

                  {/* Direct Contact Rows */}
                  <div className="pt-2 border-t border-[#E2E8F0] space-y-1.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <Phone className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
                        <span className="font-mono text-[#1E293B] truncate">
                          {phones.length > 0 ? phones[0] : 'Not Available'}
                        </span>
                      </div>
                      {phones.length > 0 && (
                        <button
                          type="button"
                          onClick={() => onCopy(c['Phone No.']!, 'Phone number')}
                          title="Copy phone"
                          className="text-[#64748B] hover:text-[#1E293B] shrink-0"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <Mail className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                        <span className="font-mono text-[#1E293B] truncate">
                          {emails.length > 0 ? emails[0] : 'Not Available'}
                        </span>
                      </div>
                      {emails.length > 0 && (
                        <button
                          type="button"
                          onClick={() => onCopy(c['Email ID']!, 'Email address')}
                          title="Copy email"
                          className="text-[#64748B] hover:text-[#1E293B] shrink-0"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 min-w-0">
                      <Globe className="w-3.5 h-3.5 text-[#0D9488] shrink-0" />
                      {isPresent(c['Official Website']) ? (
                        <a
                          href={c['Official Website']!}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#2563EB] hover:underline truncate"
                        >
                          {c['Official Website']!.replace(/^https?:\/\/(www\.)?/, '')}
                        </a>
                      ) : (
                        <span className="text-[#64748B]">Not Available</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {phones.length > 0 && (
                      <a
                        href={`tel:${phones[0].replace(/[^+\d]/g, '')}`}
                        className="px-2 py-1 text-[11px] font-medium bg-[#16A34A]/10 text-[#16A34A] rounded-md hover:bg-[#16A34A] hover:text-white transition-colors"
                      >
                        Call
                      </a>
                    )}
                    {emails.length > 0 && (
                      <a
                        href={`mailto:${emails[0]}`}
                        className="px-2 py-1 text-[11px] font-medium bg-[#2563EB]/10 text-[#2563EB] rounded-md hover:bg-[#2563EB] hover:text-white transition-colors"
                      >
                        Email
                      </a>
                    )}
                    {mapsUrl && (
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2 py-1 text-[11px] font-medium bg-[#EA580C]/10 text-[#EA580C] rounded-md hover:bg-[#EA580C] hover:text-white transition-colors inline-flex items-center gap-1"
                      >
                        <span>Maps</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectCompany(c)}
                    className="px-3 py-1.5 text-xs font-medium bg-[#182538] text-white rounded-lg hover:bg-[#2563EB] transition-colors whitespace-nowrap"
                  >
                    View Company Profile
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#182538] text-white">
                  <th className="py-3 px-4 font-semibold">Company Name</th>
                  <th className="py-3 px-4 font-semibold">Products</th>
                  <th className="py-3 px-4 font-semibold">Location</th>
                  <th className="py-3 px-4 font-semibold">Revenue (Cr)</th>
                  <th className="py-3 px-4 font-semibold">FY</th>
                  <th className="py-3 px-4 font-semibold">Employees</th>
                  <th className="py-3 px-4 font-semibold">CEO / MD</th>
                  <th className="py-3 px-4 font-semibold">Phone</th>
                  <th className="py-3 px-4 font-semibold">Email</th>
                  <th className="py-3 px-4 font-semibold">Profile</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {filtered.map((c, idx) => (
                  <tr key={c['Company Name']} className={idx % 2 === 1 ? 'bg-[#F8FAFC]' : 'bg-white'}>
                    <td className="py-3 px-4 font-semibold text-[#2563EB]">
                      <button
                        type="button"
                        onClick={() => onSelectCompany(c)}
                        className="text-left hover:underline"
                      >
                        {c['Company Name']}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-[#1E293B] max-w-xs truncate" title={c['Products'] || ''}>
                      {formatValue(c['Products'])}
                    </td>
                    <td className="py-3 px-4 text-[#64748B] whitespace-nowrap">
                      {extractLocationArea(c['Location'])}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-[#1E293B]">
                      {isPresent(c['Revenue (INR Crore)']) ? c['Revenue (INR Crore)'] : 'Not Available'}
                    </td>
                    <td className="py-3 px-4 font-mono text-[#64748B] whitespace-nowrap">
                      {formatValue(c['Revenue FY'])}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-[#1E293B] whitespace-nowrap">
                      {classifyEmployee(c['Employee']).displayValue}
                    </td>
                    <td className="py-3 px-4 text-[#1E293B] max-w-[180px] truncate">
                      {formatValue(c['CEO / MD'])}
                    </td>
                    <td className="py-3 px-4 font-mono text-[#1E293B] whitespace-nowrap">
                      {formatValue(splitMultiValues(c['Phone No.'])[0])}
                    </td>
                    <td className="py-3 px-4 font-mono text-[#1E293B] whitespace-nowrap">
                      {formatValue(splitMultiValues(c['Email ID'])[0])}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => onSelectCompany(c)}
                        className="px-2.5 py-1 text-[11px] font-medium bg-[#182538] text-white rounded-md hover:bg-[#2563EB] whitespace-nowrap"
                      >
                        View Profile
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
