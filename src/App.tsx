import { useMemo, useState, useCallback } from 'react';
import { CheckCircle2 } from 'lucide-react';
import {
  CompanyColumnKey,
  CompanyRecord,
  DEFAULT_GLOBAL_FILTERS,
  GlobalFilters,
  NavSectionId,
  ResearchEvidenceRecord,
} from './types/dataset';
import {
  DEFAULT_COMPANIES,
  DEFAULT_DATASET_NAME,
  DEFAULT_EVIDENCE,
} from './data/defaultData';
import {
  applyGlobalFilters,
  exportCompaniesToCSV,
  exportCompaniesToExcel,
  getLatestResearchDate,
} from './utils/dataUtils';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { GlobalFilterBar } from './components/GlobalFilterBar';
import { CompanyProfileDrawer } from './components/CompanyProfileDrawer';
import { ImportModal } from './components/ImportModal';
import { OverviewView } from './components/views/OverviewView';
import { DirectoryView } from './components/views/DirectoryView';
import { DataExplorerView } from './components/views/DataExplorerView';
import { ContactDirectoryView } from './components/views/ContactDirectoryView';
import { GeographicView } from './components/views/GeographicView';
import { RevenueView } from './components/views/RevenueView';
import { EmployeeView } from './components/views/EmployeeView';
import { AutomationView } from './components/views/AutomationView';
import { ProductsCustomersView } from './components/views/ProductsCustomersView';
import { DigitalPresenceView } from './components/views/DigitalPresenceView';
import { DataQualityView } from './components/views/DataQualityView';
import { ResearchSourcesView } from './components/views/ResearchSourcesView';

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

export default function App() {
  const [companies, setCompanies] = useState<CompanyRecord[]>(DEFAULT_COMPANIES);
  const [evidence, setEvidence] = useState<ResearchEvidenceRecord[]>(DEFAULT_EVIDENCE);
  const [datasetName, setDatasetName] = useState<string>(DEFAULT_DATASET_NAME);

  const [activeSection, setActiveSection] = useState<NavSectionId>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [globalFilters, setGlobalFilters] = useState<GlobalFilters>(DEFAULT_GLOBAL_FILTERS);
  const [selectedCompany, setSelectedCompany] = useState<CompanyRecord | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3000);
  }, []);

  const handleCopy = useCallback(
    async (text: string, label: string) => {
      try {
        await navigator.clipboard.writeText(text);
        showToast(`${label} copied to clipboard`);
      } catch {
        showToast(`Ready to copy ${label}: ${text}`);
      }
    },
    [showToast]
  );

  const filteredCompanies = useMemo(
    () => applyGlobalFilters(companies, globalFilters, evidence),
    [companies, globalFilters, evidence]
  );

  const lastUpdateDate = useMemo(
    () => getLatestResearchDate(companies, evidence),
    [companies, evidence]
  );

  const activeFilterCount = useMemo(() => {
    let count = 0;
    (Object.keys(DEFAULT_GLOBAL_FILTERS) as (keyof GlobalFilters)[]).forEach((k) => {
      if (k === 'search') return;
      if (globalFilters[k] !== DEFAULT_GLOBAL_FILTERS[k]) count++;
    });
    return count;
  }, [globalFilters]);

  const handleReloadDataset = () => {
    setCompanies(DEFAULT_COMPANIES);
    setEvidence(DEFAULT_EVIDENCE);
    setDatasetName(DEFAULT_DATASET_NAME);
    setGlobalFilters(DEFAULT_GLOBAL_FILTERS);
    setSelectedCompany(null);
    showToast(`Reloaded default dataset (${DEFAULT_COMPANIES.length} companies)`);
  };

  const handleApplyImport = (
    mode: 'replace' | 'append',
    importedCompanies: CompanyRecord[],
    importedEvidence: ResearchEvidenceRecord[],
    label: string
  ) => {
    if (mode === 'replace') {
      setCompanies(importedCompanies);
      setEvidence(importedEvidence.length > 0 ? importedEvidence : []);
      setDatasetName(label || 'Imported_Dataset');
      setGlobalFilters(DEFAULT_GLOBAL_FILTERS);
      showToast(`Loaded ${importedCompanies.length} companies from ${label}`);
    } else {
      const existingNames = new Set(companies.map((c) => c['Company Name'].trim().toLowerCase()));
      const uniqueNew = importedCompanies.filter(
        (c) => !existingNames.has(c['Company Name'].trim().toLowerCase())
      );
      const mergedCompanies = [...companies, ...uniqueNew];
      const mergedEvidence =
        importedEvidence.length > 0 ? [...evidence, ...importedEvidence] : evidence;

      setCompanies(mergedCompanies);
      setEvidence(mergedEvidence);
      setDatasetName(`${datasetName} + ${label}`);
      showToast(
        `Appended ${uniqueNew.length} new companies (${importedCompanies.length - uniqueNew.length} duplicates skipped)`
      );
    }
  };

  const renderSection = () => {
    switch (activeSection) {
      case 'overview':
        return (
          <OverviewView
            companies={filteredCompanies}
            allCompaniesCount={companies.length}
            evidence={evidence}
            onSelectCompany={setSelectedCompany}
            onNavigate={setActiveSection}
            onCopy={handleCopy}
          />
        );
      case 'directory':
        return (
          <DirectoryView
            companies={filteredCompanies}
            onSelectCompany={setSelectedCompany}
            onCopy={handleCopy}
          />
        );
      case 'explorer':
        return (
          <DataExplorerView
            companies={filteredCompanies}
            globalFilters={globalFilters}
            onResetGlobalFilters={() => setGlobalFilters(DEFAULT_GLOBAL_FILTERS)}
            onSelectCompany={setSelectedCompany}
            onCopy={handleCopy}
          />
        );
      case 'contacts':
        return (
          <ContactDirectoryView
            companies={filteredCompanies}
            onSelectCompany={setSelectedCompany}
            onCopy={handleCopy}
          />
        );
      case 'geographic':
        return (
          <GeographicView
            companies={filteredCompanies}
            onSelectCompany={setSelectedCompany}
            onCopy={handleCopy}
          />
        );
      case 'revenue':
        return (
          <RevenueView
            companies={filteredCompanies}
            onSelectCompany={setSelectedCompany}
          />
        );
      case 'employees':
        return (
          <EmployeeView
            companies={filteredCompanies}
            onSelectCompany={setSelectedCompany}
          />
        );
      case 'automation':
        return (
          <AutomationView
            companies={filteredCompanies}
            onSelectCompany={setSelectedCompany}
          />
        );
      case 'products':
        return (
          <ProductsCustomersView
            companies={filteredCompanies}
            onSelectCompany={setSelectedCompany}
          />
        );
      case 'digital':
        return (
          <DigitalPresenceView
            companies={filteredCompanies}
            evidence={evidence}
            onSelectCompany={setSelectedCompany}
          />
        );
      case 'quality':
        return (
          <DataQualityView
            companies={filteredCompanies}
            onSelectCompany={setSelectedCompany}
          />
        );
      case 'sources':
        return (
          <ResearchSourcesView
            evidence={evidence}
            companies={companies}
            onSelectCompany={setSelectedCompany}
          />
        );
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F5F7FA] text-[#1E293B]">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
        companyCount={companies.length}
        evidenceCount={evidence.length}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          datasetName={datasetName}
          lastUpdateDate={lastUpdateDate}
          searchQuery={globalFilters.search}
          onSearchChange={(val) => setGlobalFilters((f) => ({ ...f, search: val }))}
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onOpenImport={() => setImportOpen(true)}
          onReloadDataset={handleReloadDataset}
          onExportAllExcel={() =>
            exportCompaniesToExcel(companies, `${datasetName}_Full.xlsx`, evidence)
          }
          onExportFilteredExcel={() =>
            exportCompaniesToExcel(filteredCompanies, `${datasetName}_Filtered.xlsx`)
          }
          onExportFilteredCSV={() =>
            exportCompaniesToCSV(filteredCompanies, `${datasetName}_Filtered.csv`)
          }
          onExportContactsExcel={() =>
            exportCompaniesToExcel(
              filteredCompanies,
              `${datasetName}_Contacts.xlsx`,
              undefined,
              CONTACT_EXPORT_COLS
            )
          }
          onPrintSummary={() => window.print()}
          filtersOpen={filtersOpen}
          onToggleFilters={() => setFiltersOpen((o) => !o)}
          activeFilterCount={activeFilterCount}
          filteredCount={filteredCompanies.length}
          totalCount={companies.length}
        />

        <GlobalFilterBar
          companies={companies}
          filters={globalFilters}
          onChange={setGlobalFilters}
          onReset={() => setGlobalFilters(DEFAULT_GLOBAL_FILTERS)}
          isOpen={filtersOpen}
        />

        <main className="flex-1 p-4 sm:p-6 max-w-[1600px] w-full mx-auto">
          {renderSection()}
        </main>
      </div>

      <CompanyProfileDrawer
        company={selectedCompany}
        evidence={evidence}
        onClose={() => setSelectedCompany(null)}
        onCopy={handleCopy}
      />

      <ImportModal
        isOpen={importOpen}
        onClose={() => setImportOpen(false)}
        existingCompanies={companies}
        onApplyImport={handleApplyImport}
      />

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 bg-[#182538] text-white px-4 py-2.5 rounded-xl shadow-lg border border-slate-700 flex items-center gap-2 text-xs font-medium no-print"
        >
          <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
