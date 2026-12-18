import { useMemo } from 'react';
import {
  Building2,
  IndianRupee,
  Users,
  Mail,
  Phone,
  Globe,
  Linkedin,
  Instagram,
  Cpu,
  BookOpenCheck,
  ShieldCheck,
  Info,
  Copy,
  MapPin,
  ExternalLink,
} from 'lucide-react';
import { CompanyRecord, ResearchEvidenceRecord, NavSectionId } from '../../types/dataset';
import {
  classifyAutomation,
  classifyEmployee,
  classifyProductCategory,
  computeCompleteness,
  extractFoundingYear,
  extractLocationArea,
  formatValue,
  isPresent,
  splitMultiValues,
} from '../../utils/dataUtils';
import { ChartCanvas } from '../ChartCanvas';

interface OverviewViewProps {
  companies: CompanyRecord[];
  allCompaniesCount: number;
  evidence: ResearchEvidenceRecord[];
  onSelectCompany: (company: CompanyRecord) => void;
  onNavigate: (section: NavSectionId) => void;
  onCopy: (text: string, label: string) => void;
}

const CHART_PALETTE = [
  '#2563EB', // blue
  '#0D9488', // teal
  '#16A34A', // green
  '#7C3AED', // purple
  '#EA580C', // orange
  '#D97706', // yellow/amber
  '#DC2626', // red
  '#0284C7', // sky
];

export function OverviewView({
  companies,
  allCompaniesCount,
  evidence,
  onSelectCompany,
  onNavigate,
  onCopy,
}: OverviewViewProps) {
  const stats = useMemo(() => {
    const total = companies.length;
    const withRev = companies.filter((c) => isPresent(c['Revenue (INR Crore)'])).length;
    const withEmp = companies.filter((c) => isPresent(c['Employee'])).length;
    const withEmail = companies.filter((c) => isPresent(c['Email ID'])).length;
    const withPhone = companies.filter((c) => isPresent(c['Phone No.'])).length;
    const withWeb = companies.filter((c) => isPresent(c['Official Website'])).length;
    const withLi = companies.filter((c) => isPresent(c['LinkedIn ID'])).length;
    const withIg = companies.filter((c) => isPresent(c['Instagram Page'])).length;
    const withAuto = companies.filter((c) => isPresent(c['Automation or Non Automation'])).length;
    const companyNamesSet = new Set(companies.map((c) => c['Company Name'].trim().toLowerCase()));
    const relevantEvidence = evidence.filter((e) =>
      companyNamesSet.has(e.Company.trim().toLowerCase())
    ).length;
    const completeness = computeCompleteness(companies);

    return {
      total,
      withRev,
      withEmp,
      withEmail,
      withPhone,
      withWeb,
      withLi,
      withIg,
      withAuto,
      relevantEvidence,
      completeness,
    };
  }, [companies, evidence]);

  // 1. Location-wise distribution
  const locationChartConfig = useMemo(() => {
    const counts = new Map<string, number>();
    for (const c of companies) {
      const loc = extractLocationArea(c['Location']);
      counts.set(loc, (counts.get(loc) || 0) + 1);
    }
    const entries = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
    return {
      type: 'bar' as const,
      data: {
        labels: entries.map(([k]) => k.replace('IMT Manesar — ', '')),
        datasets: [
          {
            label: 'Companies',
            data: entries.map(([, v]) => v),
            backgroundColor: entries.map((_, i) => CHART_PALETTE[i % CHART_PALETTE.length]),
            borderRadius: 6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: true, ticks: { precision: 0 } },
          x: { ticks: { font: { size: 11 } } },
        },
      },
    };
  }, [companies]);

  // 2. Product category distribution
  const productChartConfig = useMemo(() => {
    const counts = new Map<string, number>();
    for (const c of companies) {
      const cat = classifyProductCategory(c['Products']);
      counts.set(cat, (counts.get(cat) || 0) + 1);
    }
    const entries = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
    return {
      type: 'bar' as const,
      data: {
        labels: entries.map(([k]) => k),
        datasets: [
          {
            label: 'Companies',
            data: entries.map(([, v]) => v),
            backgroundColor: entries.map((_, i) => CHART_PALETTE[i % CHART_PALETTE.length]),
            borderRadius: 6,
          },
        ],
      },
      options: {
        indexAxis: 'y' as const,
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { beginAtZero: true, ticks: { precision: 0 } },
          y: { ticks: { font: { size: 11 } } },
        },
      },
    };
  }, [companies]);

  // 3. Revenue data availability
  const revenueAvailConfig = useMemo(() => {
    let numericCount = 0;
    let qualifiedCount = 0;
    let missingCount = 0;
    for (const c of companies) {
      const r = c['Revenue (INR Crore)'];
      if (!isPresent(r)) missingCount++;
      else if (typeof r === 'number' || /^\d+(\.\d+)?$/.test(String(r).trim())) numericCount++;
      else qualifiedCount++;
    }
    return {
      type: 'doughnut' as const,
      data: {
        labels: ['Numeric Revenue Reported', 'Qualified / Lower Bound', 'Not Available'],
        datasets: [
          {
            data: [numericCount, qualifiedCount, missingCount],
            backgroundColor: ['#16A34A', '#D97706', '#CBD5E1'],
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
    };
  }, [companies]);

  // 4. Employee data availability
  const employeeAvailConfig = useMemo(() => {
    let exact = 0;
    let range = 0;
    let lowerOrApprox = 0;
    let missing = 0;
    for (const c of companies) {
      const info = classifyEmployee(c['Employee']);
      if (info.kind === 'exact') exact++;
      else if (info.kind === 'range') range++;
      else if (info.kind === 'lower_bound' || info.kind === 'approximate') lowerOrApprox++;
      else missing++;
    }
    return {
      type: 'doughnut' as const,
      data: {
        labels: ['Exact Count', 'LinkedIn Range', 'Lower Bound / Approx.', 'Not Available'],
        datasets: [
          {
            data: [exact, range, lowerOrApprox, missing],
            backgroundColor: ['#2563EB', '#7C3AED', '#0D9488', '#CBD5E1'],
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
    };
  }, [companies]);

  // 5. Contact coverage
  const contactChartConfig = useMemo(() => {
    const withCeo = companies.filter((c) => isPresent(c['CEO / MD'])).length;
    const withMaps = companies.filter(
      (c) => isPresent(c['Google Maps Listing Link']) || isPresent(c['Google Maps Search (lookup only)'])
    ).length;
    return {
      type: 'bar' as const,
      data: {
        labels: ['Phone No.', 'Email ID', 'Official Website', 'Maps Lookup', 'CEO / MD'],
        datasets: [
          {
            label: 'Available',
            data: [stats.withPhone, stats.withEmail, stats.withWeb, withMaps, withCeo],
            backgroundColor: '#16A34A',
            borderRadius: 4,
          },
          {
            label: 'Missing',
            data: [
              stats.total - stats.withPhone,
              stats.total - stats.withEmail,
              stats.total - stats.withWeb,
              stats.total - withMaps,
              stats.total - withCeo,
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
          x: { stacked: true, ticks: { font: { size: 11 } } },
          y: { stacked: true, beginAtZero: true, ticks: { precision: 0 } },
        },
      },
    };
  }, [companies, stats]);

  // 6. Automation availability
  const automationChartConfig = useMemo(() => {
    const counts = new Map<string, number>();
    for (const c of companies) {
      const cat = classifyAutomation(c['Automation or Non Automation']);
      counts.set(cat, (counts.get(cat) || 0) + 1);
    }
    const labels = [
      'Process / Equipment-Specific Automation',
      'Fully Automatic Claimed (Source-Reported)',
      'Group Initiative / Scope Undisclosed',
      'Not Available / Undisclosed',
    ];
    return {
      type: 'pie' as const,
      data: {
        labels: ['Process / Equipment Specific', 'Fully Automatic Claimed', 'Group Initiative', 'Undisclosed / N/A'],
        datasets: [
          {
            data: labels.map((l) => counts.get(l) || 0),
            backgroundColor: ['#0D9488', '#16A34A', '#EA580C', '#CBD5E1'],
            borderWidth: 0,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom' as const, labels: { boxWidth: 12, font: { size: 11 } } } },
      },
    };
  }, [companies]);

  // 7. Company establishment trends
  const foundingChartConfig = useMemo(() => {
    const buckets: Record<string, number> = {
      '1960–1979': 0,
      '1980–1989': 0,
      '1990–1999': 0,
      '2000–2009': 0,
      '2010–2019': 0,
      '2020–2026': 0,
      'Undisclosed': 0,
    };
    for (const c of companies) {
      const yr = extractFoundingYear(c['Starting Date of Firm']);
      if (!yr) buckets['Undisclosed']++;
      else if (yr < 1980) buckets['1960–1979']++;
      else if (yr < 1990) buckets['1980–1989']++;
      else if (yr < 2000) buckets['1990–1999']++;
      else if (yr < 2010) buckets['2000–2009']++;
      else if (yr < 2020) buckets['2010–2019']++;
      else buckets['2020–2026']++;
    }
    const keys = Object.keys(buckets).filter((k) => k !== 'Undisclosed');
    return {
      type: 'line' as const,
      data: {
        labels: keys,
        datasets: [
          {
            label: `Companies Founded (Undisclosed: ${buckets['Undisclosed']})`,
            data: keys.map((k) => buckets[k]),
            borderColor: '#2563EB',
            backgroundColor: 'rgba(37, 99, 235, 0.12)',
            fill: true,
            tension: 0.3,
            pointBackgroundColor: '#2563EB',
            pointRadius: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom' as const, labels: { boxWidth: 12, font: { size: 11 } } } },
        scales: {
          y: { beginAtZero: true, ticks: { precision: 0 } },
          x: { ticks: { font: { size: 11 } } },
        },
      },
    };
  }, [companies]);

  // 8. Digital Presence
  const digitalChartConfig = useMemo(() => {
    return {
      type: 'bar' as const,
      data: {
        labels: ['Official Website', 'LinkedIn Profile', 'Instagram Page'],
        datasets: [
          {
            label: 'Present',
            data: [stats.withWeb, stats.withLi, stats.withIg],
            backgroundColor: ['#0D9488', '#2563EB', '#7C3AED'],
            borderRadius: 6,
          },
          {
            label: 'Not Available',
            data: [stats.total - stats.withWeb, stats.total - stats.withLi, stats.total - stats.withIg],
            backgroundColor: '#E2E8F0',
            borderRadius: 6,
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
    };
  }, [stats]);

  // 9. Overall Data Completeness
  const completenessChartConfig = useMemo(() => {
    return {
      type: 'doughnut' as const,
      data: {
        labels: ['Filled Cells', 'Missing / Blank Cells'],
        datasets: [
          {
            data: [stats.completeness.filledCells, stats.completeness.missingCells],
            backgroundColor: ['#2563EB', '#E2E8F0'],
            borderWidth: 0,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '68%',
        plugins: { legend: { position: 'bottom' as const, labels: { boxWidth: 12, font: { size: 11 } } } },
      },
    };
  }, [stats.completeness]);

  const kpiCards = [
    {
      label: 'Total Companies',
      value: stats.total.toLocaleString('en-IN'),
      sub: `${allCompaniesCount} total in workbook`,
      icon: Building2,
      color: 'text-[#2563EB]',
      bg: 'bg-[#2563EB]/10',
    },
    {
      label: 'Companies with Revenue Data',
      value: stats.withRev.toLocaleString('en-IN'),
      sub: `${stats.total ? Math.round((stats.withRev / stats.total) * 100) : 0}% of active view`,
      icon: IndianRupee,
      color: 'text-[#16A34A]',
      bg: 'bg-[#16A34A]/10',
    },
    {
      label: 'Companies with Employee Data',
      value: stats.withEmp.toLocaleString('en-IN'),
      sub: `${stats.total ? Math.round((stats.withEmp / stats.total) * 100) : 0}% exact or range`,
      icon: Users,
      color: 'text-[#7C3AED]',
      bg: 'bg-[#7C3AED]/10',
    },
    {
      label: 'Available Email Records',
      value: stats.withEmail.toLocaleString('en-IN'),
      sub: `${stats.total ? Math.round((stats.withEmail / stats.total) * 100) : 0}% direct email`,
      icon: Mail,
      color: 'text-[#2563EB]',
      bg: 'bg-[#2563EB]/10',
    },
    {
      label: 'Available Phone Records',
      value: stats.withPhone.toLocaleString('en-IN'),
      sub: `${stats.total ? Math.round((stats.withPhone / stats.total) * 100) : 0}% direct phone`,
      icon: Phone,
      color: 'text-[#16A34A]',
      bg: 'bg-[#16A34A]/10',
    },
    {
      label: 'Company Websites',
      value: stats.withWeb.toLocaleString('en-IN'),
      sub: `${stats.total ? Math.round((stats.withWeb / stats.total) * 100) : 0}% verified/indexed`,
      icon: Globe,
      color: 'text-[#0D9488]',
      bg: 'bg-[#0D9488]/10',
    },
    {
      label: 'LinkedIn Profiles',
      value: stats.withLi.toLocaleString('en-IN'),
      sub: 'Company & group profiles',
      icon: Linkedin,
      color: 'text-[#0A66C2]',
      bg: 'bg-[#0A66C2]/10',
    },
    {
      label: 'Instagram Profiles',
      value: stats.withIg.toLocaleString('en-IN'),
      sub: 'Includes parent/group links',
      icon: Instagram,
      color: 'text-[#EA580C]',
      bg: 'bg-[#EA580C]/10',
    },
    {
      label: 'Automation Info Recorded',
      value: stats.withAuto.toLocaleString('en-IN'),
      sub: 'Documented process/plant notes',
      icon: Cpu,
      color: 'text-[#0D9488]',
      bg: 'bg-[#0D9488]/10',
    },
    {
      label: 'Research Evidence Records',
      value: stats.relevantEvidence.toLocaleString('en-IN'),
      sub: `${evidence.length} total in dataset`,
      icon: BookOpenCheck,
      color: 'text-[#D97706]',
      bg: 'bg-[#D97706]/10',
    },
    {
      label: 'Overall Data Completeness',
      value: `${stats.completeness.overallPct}%`,
      sub: `${stats.completeness.filledCells.toLocaleString('en-IN')} / ${stats.completeness.totalCells.toLocaleString('en-IN')} cells`,
      icon: ShieldCheck,
      color: 'text-[#2563EB]',
      bg: 'bg-[#2563EB]/10',
    },
  ];

  // Companies ready for outreach (both email or phone available)
  const reachableCompanies = useMemo(
    () =>
      companies
        .filter((c) => isPresent(c['Phone No.']) || isPresent(c['Email ID']))
        .slice(0, 10),
    [companies]
  );

  return (
    <div className="space-y-6">
      {/* Authenticity & Scope Disclosure */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
          <div className="text-xs text-[#64748B] leading-relaxed">
            <span className="font-semibold text-[#1E293B]">Dataset Scope Notice: </span>
            This Batch 01 intelligence dataset covers {allCompaniesCount} documented companies and{' '}
            {evidence.length} source-linked research evidence records. It is not exhaustive of all enterprises
            in Manesar and Gurugram, and exact 30 km IMT Manesar radius verification remains pending.
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('quality')}
          className="text-xs font-medium text-[#2563EB] hover:underline whitespace-nowrap shrink-0 self-start sm:self-center"
        >
          Inspect Data Quality
        </button>
      </div>

      {/* 11 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex items-start justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="text-xs font-medium text-[#64748B] truncate">{kpi.label}</div>
                <div className="text-2xl font-bold font-mono tabular-nums text-[#1E293B] mt-1">
                  {kpi.value}
                </div>
                <div className="text-[11px] text-[#64748B] mt-1 truncate">{kpi.sub}</div>
              </div>
              <div className={`w-10 h-10 rounded-lg ${kpi.bg} flex items-center justify-center shrink-0`}>
                <Icon className={`w-5 h-5 ${kpi.color}`} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Primary Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ChartCanvas
          title="Location-Wise Company Distribution"
          subtitle="Grouped strictly by recorded IMT Manesar sector and Gurugram industrial area"
          config={locationChartConfig}
        />
        <ChartCanvas
          title="Product Category Distribution"
          subtitle="Derived from recorded manufacturing product descriptions"
          config={productChartConfig}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        <ChartCanvas
          title="Revenue Data Availability"
          subtitle="Separates exact reported values from lower-bound claims"
          config={revenueAvailConfig}
          heightClass="h-64"
        />
        <ChartCanvas
          title="Employee Data Availability"
          subtitle="Exact headcounts vs LinkedIn ranges vs lower-bound counts"
          config={employeeAvailConfig}
          heightClass="h-64"
        />
        <ChartCanvas
          title="Contact Information Coverage"
          subtitle="Direct outreach readiness across phone, email, web, maps & leadership"
          config={contactChartConfig}
          heightClass="h-64"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        <ChartCanvas
          title="Automation Information Availability"
          subtitle="Process-level facts vs undisclosed site-wide status"
          config={automationChartConfig}
          heightClass="h-64"
        />
        <ChartCanvas
          title="Company Establishment Trends"
          subtitle="Decade distribution from recorded firm starting dates"
          config={foundingChartConfig}
          heightClass="h-64"
        />
        <ChartCanvas
          title="Digital Presence Coverage"
          subtitle="Official websites, LinkedIn & Instagram records"
          config={digitalChartConfig}
          heightClass="h-64"
        />
        <ChartCanvas
          title="Overall Data Completeness"
          subtitle={`${stats.completeness.overallPct}% filled across ${stats.completeness.totalCols} columns`}
          config={completenessChartConfig}
          heightClass="h-64"
        />
      </div>

      {/* Quick-Reach Contact Overview */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-[15px] font-semibold text-[#1E293B]">
              Outreach-Ready Companies Overview
            </h3>
            <p className="text-xs text-[#64748B] mt-0.5">
              Companies with verified phone or email contact details ready for direct outreach.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('contacts')}
            className="text-xs font-medium text-[#2563EB] hover:underline"
          >
            Open Full Contact Directory
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#182538] text-white text-xs">
                <th className="py-3 px-4 font-semibold">Company Name</th>
                <th className="py-3 px-4 font-semibold">CEO / MD</th>
                <th className="py-3 px-4 font-semibold">Phone No.</th>
                <th className="py-3 px-4 font-semibold">Email ID</th>
                <th className="py-3 px-4 font-semibold">Quick Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-xs">
              {reachableCompanies.map((c, i) => {
                const phones = splitMultiValues(c['Phone No.']);
                const emails = splitMultiValues(c['Email ID']);
                const maps = c['Google Maps Listing Link'] || c['Google Maps Search (lookup only)'];
                return (
                  <tr key={c['Company Name']} className={i % 2 === 1 ? 'bg-[#F8FAFC]' : 'bg-white'}>
                    <td className="py-3 px-4 font-medium text-[#1E293B]">
                      <button
                        type="button"
                        onClick={() => onSelectCompany(c)}
                        className="text-left text-[#2563EB] hover:underline font-semibold"
                      >
                        {c['Company Name']}
                      </button>
                      <div className="text-[11px] text-[#64748B] truncate max-w-xs mt-0.5">
                        {extractLocationArea(c['Location'])}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-[#1E293B]">{formatValue(c['CEO / MD'])}</td>
                    <td className="py-3 px-4 font-mono text-[#1E293B]">
                      {phones.length > 0 ? (
                        <span className="inline-flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
                          <span>{phones[0]}</span>
                        </span>
                      ) : (
                        <span className="text-[#64748B]">Not Available</span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono text-[#1E293B]">
                      {emails.length > 0 ? (
                        <span className="inline-flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                          <span>{emails[0]}</span>
                        </span>
                      ) : (
                        <span className="text-[#64748B]">Not Available</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5">
                        {phones.length > 0 && (
                          <a
                            href={`tel:${phones[0].replace(/[^+\d]/g, '')}`}
                            title="Call Now"
                            className="p-1.5 rounded-md bg-[#16A34A]/10 text-[#16A34A] hover:bg-[#16A34A] hover:text-white transition-colors"
                          >
                            <Phone className="w-3.5 h-3.5" />
                          </a>
                        )}
                        {emails.length > 0 && (
                          <a
                            href={`mailto:${emails[0]}`}
                            title="Send Email"
                            className="p-1.5 rounded-md bg-[#2563EB]/10 text-[#2563EB] hover:bg-[#2563EB] hover:text-white transition-colors"
                          >
                            <Mail className="w-3.5 h-3.5" />
                          </a>
                        )}
                        {emails.length > 0 && (
                          <button
                            type="button"
                            onClick={() => onCopy(c['Email ID']!, 'Email address')}
                            title="Copy Email"
                            className="p-1.5 rounded-md bg-[#F5F7FA] text-[#64748B] hover:text-[#1E293B] border border-[#E2E8F0]"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {maps && (
                          <a
                            href={maps}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Open Google Maps"
                            className="p-1.5 rounded-md bg-[#EA580C]/10 text-[#EA580C] hover:bg-[#EA580C] hover:text-white transition-colors"
                          >
                            <MapPin className="w-3.5 h-3.5" />
                          </a>
                        )}
                        {isPresent(c['Official Website']) && (
                          <a
                            href={c['Official Website']!}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Visit Website"
                            className="p-1.5 rounded-md bg-[#0D9488]/10 text-[#0D9488] hover:bg-[#0D9488] hover:text-white transition-colors"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {reachableCompanies.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[#64748B]">
                    No companies match the active filters.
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
