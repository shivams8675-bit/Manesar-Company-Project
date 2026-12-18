import React from 'react';
import {
  X,
  Phone,
  Mail,
  MapPin,
  Globe,
  Linkedin,
  Instagram,
  Copy,
  ExternalLink,
  Printer,
  Building2,
  IndianRupee,
  Users,
  Cpu,
  FileSearch,
  AlertTriangle,
} from 'lucide-react';
import { CompanyRecord, ResearchEvidenceRecord } from '../types/dataset';
import {
  classifyEmployee,
  classifyInstagramScope,
  classifyLinkedInScope,
  formatValue,
  getCompanyInitials,
  isPresent,
  splitMultiValues,
  splitSourceUrls,
} from '../utils/dataUtils';

interface CompanyProfileDrawerProps {
  company: CompanyRecord | null;
  evidence: ResearchEvidenceRecord[];
  onClose: () => void;
  onCopy: (text: string, label: string) => void;
}

export function CompanyProfileDrawer({
  company,
  evidence,
  onClose,
  onCopy,
}: CompanyProfileDrawerProps) {
  if (!company) return null;

  const emails = splitMultiValues(company['Email ID']);
  const phones = splitMultiValues(company['Phone No.']);
  const customers = splitMultiValues(company['Customers']);
  const departments = splitMultiValues(company['Department']);
  const sourceUrls = splitSourceUrls(company['Source URL(s)']);
  const relatedEvidence = evidence.filter(
    (ev) => ev.Company.trim().toLowerCase() === company['Company Name'].trim().toLowerCase()
  );

  const mapsLink = company['Google Maps Listing Link'] || company['Google Maps Search (lookup only)'];
  const empInfo = classifyEmployee(company['Employee']);
  const igScope = classifyInstagramScope(
    company['Instagram Page'],
    company['Instagram Scope / Verification']
  );
  const liScope = classifyLinkedInScope(
    company['LinkedIn ID'],
    evidence,
    company['Company Name']
  );

  const handlePrintProfile = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px] no-print"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${company['Company Name']} profile`}
        className="relative z-10 w-full max-w-3xl bg-[#F5F7FA] h-full overflow-y-auto shadow-2xl border-l border-[#E2E8F0] flex flex-col"
      >
        {/* Sticky Profile Header */}
        <div className="sticky top-0 z-20 bg-white border-b border-[#E2E8F0] px-6 py-4 flex items-start justify-between gap-4 no-print">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-[#182538] text-white flex items-center justify-center font-display font-bold text-sm shrink-0">
              {getCompanyInitials(company['Company Name'])}
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-[#1E293B] truncate">
                {company['Company Name']}
              </h2>
              <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#64748B] mt-0.5">
                <span>{formatValue(company['Starting Date of Firm'], 'Founding date unrecorded')}</span>
                <span aria-hidden="true">·</span>
                <span>Research Date: {formatValue(company['Research Date'])}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handlePrintProfile}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1E293B] bg-[#F5F7FA] hover:bg-[#E2E8F0]/70 border border-[#E2E8F0] rounded-lg transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Profile</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close profile"
              className="p-2 rounded-lg text-[#64748B] hover:text-[#1E293B] hover:bg-[#F5F7FA] border border-[#E2E8F0]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Profile Body */}
        <div className="p-6 space-y-5 flex-1">
          {/* Print Title */}
          <div className="hidden print:block border-b border-[#E2E8F0] pb-4 mb-4">
            <h1 className="text-2xl font-bold text-[#1E293B]">{company['Company Name']}</h1>
            <p className="text-xs text-[#64748B] mt-1">
              Manesar &amp; Gurugram Industrial Intelligence · Research Date: {formatValue(company['Research Date'])}
            </p>
          </div>

          {/* HIGH PRIORITY: Contact Information Card */}
          <section className="bg-white border border-[#E2E8F0] rounded-xl p-5">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h3 className="text-sm font-semibold text-[#1E293B]">Contact Information &amp; Outreach</h3>
              <span className="text-xs text-[#64748B]">Direct Action Links</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Phone */}
              <div className="p-3.5 rounded-lg bg-[#F5F7FA] border border-[#E2E8F0] space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#1E293B]">
                  <Phone className="w-4 h-4 text-[#16A34A] shrink-0" />
                  <span>Phone Number</span>
                </div>
                {phones.length > 0 ? (
                  <div className="space-y-2">
                    <div className="text-sm font-mono text-[#1E293B] break-words">
                      {company['Phone No.']}
                    </div>
                    <div className="flex flex-wrap gap-2 no-print">
                      <a
                        href={`tel:${phones[0].replace(/[^+\d]/g, '')}`}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-[#16A34A] text-white rounded-lg hover:bg-[#15803D] transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>Call Now</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => onCopy(company['Phone No.']!, 'Phone number')}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-white text-[#1E293B] border border-[#E2E8F0] rounded-lg hover:bg-slate-50 transition-colors"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Phone</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="text-xs text-[#64748B]">Not Available</div>
                )}
              </div>

              {/* Email */}
              <div className="p-3.5 rounded-lg bg-[#F5F7FA] border border-[#E2E8F0] space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#1E293B]">
                  <Mail className="w-4 h-4 text-[#2563EB] shrink-0" />
                  <span>Email ID</span>
                </div>
                {emails.length > 0 ? (
                  <div className="space-y-2">
                    <div className="text-sm font-mono text-[#1E293B] break-all">
                      {company['Email ID']}
                    </div>
                    <div className="flex flex-wrap gap-2 no-print">
                      <a
                        href={`mailto:${emails[0]}`}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-[#2563EB] text-white rounded-lg hover:bg-[#1D4ED8] transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>Send Email</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => onCopy(company['Email ID']!, 'Email address')}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-white text-[#1E293B] border border-[#E2E8F0] rounded-lg hover:bg-slate-50 transition-colors"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Email</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="text-xs text-[#64748B]">Not Available</div>
                )}
              </div>

              {/* Address & Maps */}
              <div className="md:col-span-2 p-3.5 rounded-lg bg-[#F5F7FA] border border-[#E2E8F0] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#1E293B]">
                    <MapPin className="w-4 h-4 text-[#EA580C] shrink-0" />
                    <span>Complete Address</span>
                  </div>
                  <span className="text-[11px] text-[#64748B]">
                    {formatValue(company['Radius Verification'])}
                  </span>
                </div>
                <div className="text-sm text-[#1E293B]">
                  {formatValue(company['Location'])}
                </div>
                {isPresent(company['Location']) && (
                  <div className="flex flex-wrap gap-2 pt-1 no-print">
                    {mapsLink && (
                      <a
                        href={mapsLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-[#EA580C] text-white rounded-lg hover:bg-[#C2410C] transition-colors"
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        <span>
                          {company['Google Maps Listing Link'] ? 'Open Google Maps' : 'Maps Lookup Search'}
                        </span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => onCopy(company['Location']!, 'Complete address')}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-white text-[#1E293B] border border-[#E2E8F0] rounded-lg hover:bg-slate-50 transition-colors"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Address</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Digital Links Row */}
            <div className="mt-4 pt-4 border-t border-[#E2E8F0] flex flex-wrap gap-2.5 no-print">
              {isPresent(company['Official Website']) && (
                <a
                  href={company['Official Website']!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#0D9488] text-white rounded-lg hover:bg-[#0F766E] transition-colors"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>Visit Website</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
              {isPresent(company['LinkedIn ID']) && (
                <a
                  href={company['LinkedIn ID']!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#0A66C2] text-white rounded-lg hover:bg-[#004182] transition-colors"
                >
                  <Linkedin className="w-3.5 h-3.5" />
                  <span>Open LinkedIn ({liScope})</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
              {isPresent(company['Instagram Page']) && (
                <a
                  href={company['Instagram Page']!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#E1306C] text-white rounded-lg hover:bg-[#C13584] transition-colors"
                >
                  <Instagram className="w-3.5 h-3.5" />
                  <span>Open Instagram ({igScope})</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
              {isPresent(company['Google Search Link']) && (
                <a
                  href={company['Google Search Link']!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white text-[#1E293B] border border-[#E2E8F0] rounded-lg hover:bg-[#F5F7FA] transition-colors"
                >
                  <span>Google Search</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </section>

          {/* 1. Company Overview */}
          <section className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#1E293B]">
              <Building2 className="w-4 h-4 text-[#2563EB]" />
              <h3>Company Overview</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <div className="text-xs text-[#64748B]">Company Name</div>
                <div className="font-medium text-[#1E293B] mt-0.5">{company['Company Name']}</div>
              </div>
              <div>
                <div className="text-xs text-[#64748B]">Starting Date of Firm</div>
                <div className="font-medium text-[#1E293B] mt-0.5 font-mono">
                  {formatValue(company['Starting Date of Firm'])}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#64748B]">CEO / MD</div>
                <div className="font-medium text-[#1E293B] mt-0.5">{formatValue(company['CEO / MD'])}</div>
              </div>
              <div>
                <div className="text-xs text-[#64748B]">Departments</div>
                <div className="text-[#1E293B] mt-0.5">
                  {departments.length > 0 ? departments.join(' · ') : 'Not Available'}
                </div>
              </div>
              <div className="sm:col-span-2">
                <div className="text-xs text-[#64748B]">Products</div>
                <div className="text-[#1E293B] mt-0.5">{formatValue(company['Products'])}</div>
              </div>
              <div className="sm:col-span-2">
                <div className="text-xs text-[#64748B]">Location</div>
                <div className="text-[#1E293B] mt-0.5">{formatValue(company['Location'])}</div>
              </div>
            </div>
          </section>

          {/* 2. Financial and Workforce Information */}
          <section className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#1E293B]">
              <IndianRupee className="w-4 h-4 text-[#0D9488]" />
              <h3>Financial &amp; Workforce Information</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="p-3.5 rounded-lg bg-[#F5F7FA] border border-[#E2E8F0]">
                <div className="text-xs text-[#64748B]">Reported Revenue (INR Crore)</div>
                <div className="text-lg font-bold font-mono tabular-nums text-[#1E293B] mt-0.5">
                  {isPresent(company['Revenue (INR Crore)'])
                    ? `₹ ${company['Revenue (INR Crore)']} Cr`
                    : 'Not Available'}
                </div>
                <div className="text-xs text-[#64748B] mt-2">
                  <span className="font-medium text-[#1E293B]">FY:</span> {formatValue(company['Revenue FY'])}
                </div>
                <div className="text-xs text-[#64748B] mt-1">
                  <span className="font-medium text-[#1E293B]">Scope:</span> {formatValue(company['Revenue Scope'])}
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-[#F5F7FA] border border-[#E2E8F0]">
                <div className="flex items-center gap-1.5 text-xs text-[#64748B]">
                  <Users className="w-3.5 h-3.5 text-[#7C3AED]" />
                  <span>Employee Information</span>
                </div>
                <div className="text-lg font-bold font-mono tabular-nums text-[#1E293B] mt-0.5">
                  {empInfo.displayValue}
                </div>
                <div className="text-xs text-[#64748B] mt-2">
                  <span className="font-medium text-[#1E293B]">Classification:</span>{' '}
                  {empInfo.kind === 'exact'
                    ? 'Exact Numeric Count'
                    : empInfo.kind === 'range'
                    ? 'Size Range'
                    : empInfo.kind === 'lower_bound'
                    ? 'Lower Bound'
                    : empInfo.kind === 'approximate'
                    ? 'Approximate'
                    : 'Not Available'}
                </div>
                <div className="text-xs text-[#64748B] mt-1">
                  <span className="font-medium text-[#1E293B]">Scope:</span> {formatValue(company['Employee Scope'])}
                </div>
              </div>
            </div>
          </section>

          {/* 3. Manufacturing Information */}
          <section className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#1E293B]">
              <Cpu className="w-4 h-4 text-[#7C3AED]" />
              <h3>Manufacturing &amp; Customer Information</h3>
            </div>
            <div className="space-y-3 text-sm">
              <div>
                <div className="text-xs text-[#64748B]">Products &amp; Capabilities</div>
                <div className="text-[#1E293B] mt-0.5">{formatValue(company['Products'])}</div>
              </div>
              <div>
                <div className="text-xs text-[#64748B]">Automation or Non-Automation Evidence</div>
                <div className="text-[#1E293B] mt-0.5">
                  {formatValue(company['Automation or Non Automation'], 'Not Available / Undisclosed')}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#64748B]">Recorded Customers</div>
                <div className="text-[#1E293B] mt-0.5">
                  {customers.length > 0 ? customers.join(' · ') : 'Not Available'}
                </div>
              </div>
            </div>
          </section>

          {/* 4. Research and Verification */}
          <section className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#1E293B]">
                <FileSearch className="w-4 h-4 text-[#2563EB]" />
                <h3>Research &amp; Verification</h3>
              </div>
              <span className="text-xs font-mono text-[#64748B]">
                {relatedEvidence.length} evidence records
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-[#64748B] block">Data Sources</span>
                <span className="text-[#1E293B] font-medium">{formatValue(company['Source'])}</span>
              </div>
              <div>
                <span className="text-[#64748B] block">Website Verification</span>
                <span className="text-[#1E293B]">{formatValue(company['Website Verification'])}</span>
              </div>
              <div>
                <span className="text-[#64748B] block">Instagram Scope / Verification</span>
                <span className="text-[#1E293B]">{formatValue(company['Instagram Scope / Verification'])}</span>
              </div>
              <div>
                <span className="text-[#64748B] block">Maps Match Notes &amp; Place ID</span>
                <span className="text-[#1E293B]">
                  {formatValue(company['Maps Match Notes'])}
                  {isPresent(company['Google Place ID (candidate)']) && (
                    <span className="block font-mono text-[11px] text-[#64748B] mt-0.5">
                      Place ID: {company['Google Place ID (candidate)']}
                    </span>
                  )}
                </span>
              </div>
            </div>

            {isPresent(company['Data Verification Notes']) && (
              <div className="p-3 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E] flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#D97706]" />
                <div>
                  <span className="font-semibold">Data Verification Notes: </span>
                  {company['Data Verification Notes']}
                </div>
              </div>
            )}

            {isPresent(company['Source Notes']) && (
              <div className="text-xs text-[#64748B]">
                <span className="font-medium text-[#1E293B]">Source Notes: </span>
                {company['Source Notes']}
              </div>
            )}

            {sourceUrls.length > 0 && (
              <div>
                <div className="text-xs font-medium text-[#1E293B] mb-1.5">Recorded Source URLs</div>
                <div className="space-y-1">
                  {sourceUrls.map((url, idx) => (
                    <a
                      key={idx}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-xs text-[#2563EB] hover:underline break-all"
                    >
                      <ExternalLink className="w-3 h-3 shrink-0" />
                      <span>{url}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Related Research Evidence */}
            <div className="pt-2 border-t border-[#E2E8F0]">
              <div className="text-xs font-semibold text-[#1E293B] mb-2">
                Related Research Evidence ({relatedEvidence.length})
              </div>
              {relatedEvidence.length > 0 ? (
                <div className="space-y-2.5">
                  {relatedEvidence.map((ev, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-lg bg-[#F5F7FA] border border-[#E2E8F0] text-xs space-y-1"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-[#1E293B]">{ev.Fields || 'General'}</span>
                        <span className="text-[#64748B]">
                          {ev['Source type']} · {ev['Research date']}
                        </span>
                      </div>
                      <div className="text-[#1E293B]">{ev['Reported values']}</div>
                      {ev['Scope / limitations'] && (
                        <div className="text-[#64748B]">
                          <span className="font-medium">Scope/Limitations:</span> {ev['Scope / limitations']}
                        </div>
                      )}
                      {ev['Source URL'] && (
                        <a
                          href={ev['Source URL']}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#2563EB] hover:underline break-all"
                        >
                          <ExternalLink className="w-3 h-3 shrink-0" />
                          <span>{ev['Source URL']}</span>
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#64748B]">No linked research evidence records found.</p>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
