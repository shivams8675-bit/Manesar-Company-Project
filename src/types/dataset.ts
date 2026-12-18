export const COMPANY_COLUMNS = [
  'Company Name',
  'Products',
  'Revenue (INR Crore)',
  'Employee',
  'Email ID',
  'Phone No.',
  'Department',
  'CEO / MD',
  'Automation or Non Automation',
  'Starting Date of Firm',
  'Location',
  'LinkedIn ID',
  'Customers',
  'Official Website',
  'Instagram Page',
  'Source',
  'Source URL(s)',
  'Google Search Link',
  'Google Maps Listing Link',
  'Google Maps Search (lookup only)',
  'Revenue FY',
  'Revenue Scope',
  'Employee Scope',
  'Distance from IMT Manesar (km)',
  'Radius Verification',
  'Research Date',
  'Instagram Scope / Verification',
  'Website Verification',
  'Google Place ID (candidate)',
  'Maps Match Notes',
  'Source Notes',
  'Data Verification Notes',
] as const;

export type CompanyColumnKey = (typeof COMPANY_COLUMNS)[number];

export interface CompanyRecord {
  'Company Name': string;
  'Products': string | null;
  'Revenue (INR Crore)': number | string | null;
  'Employee': number | string | null;
  'Email ID': string | null;
  'Phone No.': string | null;
  'Department': string | null;
  'CEO / MD': string | null;
  'Automation or Non Automation': string | null;
  'Starting Date of Firm': string | null;
  'Location': string | null;
  'LinkedIn ID': string | null;
  'Customers': string | null;
  'Official Website': string | null;
  'Instagram Page': string | null;
  'Source': string | null;
  'Source URL(s)': string | null;
  'Google Search Link': string | null;
  'Google Maps Listing Link': string | null;
  'Google Maps Search (lookup only)': string | null;
  'Revenue FY': string | null;
  'Revenue Scope': string | null;
  'Employee Scope': string | null;
  'Distance from IMT Manesar (km)': number | string | null;
  'Radius Verification': string | null;
  'Research Date': string | null;
  'Instagram Scope / Verification': string | null;
  'Website Verification': string | null;
  'Google Place ID (candidate)': string | null;
  'Maps Match Notes': string | null;
  'Source Notes': string | null;
  'Data Verification Notes': string | null;
  [key: string]: string | number | null | undefined;
}

export interface ResearchEvidenceRecord {
  Company: string;
  Fields: string | null;
  'Reported values': string | null;
  'Source type': string | null;
  'Source URL': string | null;
  'Scope / limitations': string | null;
  'Research date': string | null;
}

export type NavSectionId =
  | 'overview'
  | 'directory'
  | 'explorer'
  | 'contacts'
  | 'geographic'
  | 'revenue'
  | 'employees'
  | 'automation'
  | 'products'
  | 'digital'
  | 'quality'
  | 'sources';

export type AvailabilityFilter = 'all' | 'available' | 'missing';

export interface GlobalFilters {
  search: string;
  companyName: string;
  location: string;
  productCategory: string;
  financialYear: string;
  revenueScope: string;
  revenueAvailability: AvailabilityFilter;
  employeeFilter: string; // 'all' | 'available' | 'missing' | 'exact' | 'range' | 'lower_bound'
  automationFilter: string; // 'all' | 'documented' | 'full_claimed' | 'process_specific' | 'group_undisclosed' | 'unavailable'
  emailAvailability: AvailabilityFilter;
  phoneAvailability: AvailabilityFilter;
  websiteAvailability: AvailabilityFilter;
  linkedinAvailability: AvailabilityFilter;
  instagramAvailability: AvailabilityFilter;
}

export const DEFAULT_GLOBAL_FILTERS: GlobalFilters = {
  search: '',
  companyName: '',
  location: 'all',
  productCategory: 'all',
  financialYear: 'all',
  revenueScope: 'all',
  revenueAvailability: 'all',
  employeeFilter: 'all',
  automationFilter: 'all',
  emailAvailability: 'all',
  phoneAvailability: 'all',
  websiteAvailability: 'all',
  linkedinAvailability: 'all',
  instagramAvailability: 'all',
};
