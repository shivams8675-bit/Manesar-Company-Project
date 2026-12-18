import { useMemo } from 'react';
import { RotateCcw } from 'lucide-react';
import { AvailabilityFilter, CompanyRecord, GlobalFilters } from '../types/dataset';
import {
  classifyProductCategory,
  classifyRevenueScopeCategory,
  extractLocationArea,
  isPresent,
} from '../utils/dataUtils';

interface GlobalFilterBarProps {
  companies: CompanyRecord[];
  filters: GlobalFilters;
  onChange: (next: GlobalFilters) => void;
  onReset: () => void;
  isOpen: boolean;
}

export function GlobalFilterBar({
  companies,
  filters,
  onChange,
  onReset,
  isOpen,
}: GlobalFilterBarProps) {
  const options = useMemo(() => {
    const locations = Array.from(new Set(companies.map((c) => extractLocationArea(c['Location'])))).sort();
    const products = Array.from(new Set(companies.map((c) => classifyProductCategory(c['Products'])))).sort();
    const fys = Array.from(
      new Set(companies.map((c) => (isPresent(c['Revenue FY']) ? String(c['Revenue FY']) : 'Unavailable')))
    ).sort();
    const revScopes = Array.from(
      new Set(companies.map((c) => classifyRevenueScopeCategory(c['Revenue Scope'])))
    ).sort();
    return { locations, products, fys, revScopes };
  }, [companies]);

  if (!isOpen) return null;

  const setField = <K extends keyof GlobalFilters>(key: K, value: GlobalFilters[K]) => {
    onChange({ ...filters, [key]: value });
  };

  const renderAvailabilitySelect = (
    label: string,
    key:
      | 'revenueAvailability'
      | 'emailAvailability'
      | 'phoneAvailability'
      | 'websiteAvailability'
      | 'linkedinAvailability'
      | 'instagramAvailability'
  ) => (
    <div>
      <label className="block text-[11px] font-medium text-[#64748B] mb-1">{label}</label>
      <select
        value={filters[key]}
        onChange={(e) => setField(key, e.target.value as AvailabilityFilter)}
        className="w-full px-2.5 py-1.5 text-xs bg-[#F5F7FA] border border-[#E2E8F0] rounded-lg text-[#1E293B] focus:outline-none focus:border-[#2563EB]"
      >
        <option value="all">All</option>
        <option value="available">Available</option>
        <option value="missing">Not Available</option>
      </select>
    </div>
  );

  return (
    <div className="bg-white border-b border-[#E2E8F0] px-4 sm:px-6 py-4 no-print">
      <div className="flex items-center justify-between gap-4 mb-3">
        <div>
          <h2 className="text-xs font-semibold text-[#1E293B]">
            Global Analytical Filters
          </h2>
          <p className="text-[11px] text-[#64748B]">
            Synchronizes KPI cards, charts, directories, and explorer tables across all views.
          </p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1E293B] bg-[#F5F7FA] hover:bg-[#E2E8F0]/70 border border-[#E2E8F0] rounded-lg transition-colors whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset All Filters</span>
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        <div>
          <label className="block text-[11px] font-medium text-[#64748B] mb-1">Company Name</label>
          <input
            type="text"
            value={filters.companyName}
            onChange={(e) => setField('companyName', e.target.value)}
            placeholder="Filter name..."
            className="w-full px-2.5 py-1.5 text-xs bg-[#F5F7FA] border border-[#E2E8F0] rounded-lg text-[#1E293B] focus:outline-none focus:border-[#2563EB]"
          />
        </div>

        <div>
          <label className="block text-[11px] font-medium text-[#64748B] mb-1">Location / Sector</label>
          <select
            value={filters.location}
            onChange={(e) => setField('location', e.target.value)}
            className="w-full px-2.5 py-1.5 text-xs bg-[#F5F7FA] border border-[#E2E8F0] rounded-lg text-[#1E293B] focus:outline-none focus:border-[#2563EB]"
          >
            <option value="all">All Locations</option>
            {options.locations.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-[#64748B] mb-1">Product Category</label>
          <select
            value={filters.productCategory}
            onChange={(e) => setField('productCategory', e.target.value)}
            className="w-full px-2.5 py-1.5 text-xs bg-[#F5F7FA] border border-[#E2E8F0] rounded-lg text-[#1E293B] focus:outline-none focus:border-[#2563EB]"
          >
            <option value="all">All Categories</option>
            {options.products.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-[#64748B] mb-1">Financial Year</label>
          <select
            value={filters.financialYear}
            onChange={(e) => setField('financialYear', e.target.value)}
            className="w-full px-2.5 py-1.5 text-xs bg-[#F5F7FA] border border-[#E2E8F0] rounded-lg text-[#1E293B] focus:outline-none focus:border-[#2563EB]"
          >
            <option value="all">All Years</option>
            {options.fys.map((fy) => (
              <option key={fy} value={fy}>
                {fy}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-[#64748B] mb-1">Revenue Scope</label>
          <select
            value={filters.revenueScope}
            onChange={(e) => setField('revenueScope', e.target.value)}
            className="w-full px-2.5 py-1.5 text-xs bg-[#F5F7FA] border border-[#E2E8F0] rounded-lg text-[#1E293B] focus:outline-none focus:border-[#2563EB]"
          >
            <option value="all">All Scopes</option>
            {options.revScopes.map((sc) => (
              <option key={sc} value={sc}>
                {sc}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-[#64748B] mb-1">Employee Info</label>
          <select
            value={filters.employeeFilter}
            onChange={(e) => setField('employeeFilter', e.target.value)}
            className="w-full px-2.5 py-1.5 text-xs bg-[#F5F7FA] border border-[#E2E8F0] rounded-lg text-[#1E293B] focus:outline-none focus:border-[#2563EB]"
          >
            <option value="all">All</option>
            <option value="available">Available (Any)</option>
            <option value="exact">Exact Count Recorded</option>
            <option value="range">LinkedIn Size Range</option>
            <option value="lower_bound">Lower Bound / Approx.</option>
            <option value="missing">Not Available</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-[#64748B] mb-1">Automation Info</label>
          <select
            value={filters.automationFilter}
            onChange={(e) => setField('automationFilter', e.target.value)}
            className="w-full px-2.5 py-1.5 text-xs bg-[#F5F7FA] border border-[#E2E8F0] rounded-lg text-[#1E293B] focus:outline-none focus:border-[#2563EB]"
          >
            <option value="all">All</option>
            <option value="documented">Any Automation Info</option>
            <option value="full_claimed">Full Plant Claimed</option>
            <option value="process_specific">Process / Equipment Specific</option>
            <option value="group_undisclosed">Group Initiative / Undisclosed</option>
            <option value="unavailable">Not Available / Undisclosed</option>
          </select>
        </div>

        {renderAvailabilitySelect('Revenue Data', 'revenueAvailability')}
        {renderAvailabilitySelect('Email Availability', 'emailAvailability')}
        {renderAvailabilitySelect('Phone Availability', 'phoneAvailability')}
        {renderAvailabilitySelect('Website Availability', 'websiteAvailability')}
        {renderAvailabilitySelect('LinkedIn Availability', 'linkedinAvailability')}
        {renderAvailabilitySelect('Instagram Availability', 'instagramAvailability')}
      </div>
    </div>
  );
}
