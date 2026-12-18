/* ==========================================================================
   Manesar & Gurugram Industrial Intelligence — Pure Vanilla JavaScript App
   Zero React, Zero JSX, Zero TypeScript, Zero Build Step Required
   ========================================================================== */
(function () {
  'use strict';

  var COMPANY_COLUMNS = [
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
  ];

  var CONTACT_EXPORT_COLS = [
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

  var URL_COLUMNS = new Set([
    'LinkedIn ID',
    'Official Website',
    'Instagram Page',
    'Google Search Link',
    'Google Maps Listing Link',
    'Google Maps Search (lookup only)',
  ]);

  var CHART_PALETTE = [
    '#2563EB',
    '#0D9488',
    '#16A34A',
    '#7C3AED',
    '#EA580C',
    '#D97706',
    '#DC2626',
    '#0284C7',
  ];

  var NAV_ITEMS = [
    { id: 'overview', label: 'Dashboard Overview', icon: 'LayoutDashboard' },
    { id: 'directory', label: 'Company Directory', icon: 'Building2' },
    { id: 'explorer', label: 'Data Explorer', icon: 'TableProperties' },
    { id: 'contacts', label: 'Contact Directory', icon: 'PhoneCall' },
    { id: 'geographic', label: 'Geographic Analysis', icon: 'MapPin' },
    { id: 'revenue', label: 'Revenue Analysis', icon: 'IndianRupee' },
    { id: 'employees', label: 'Employee Analysis', icon: 'Users' },
    { id: 'automation', label: 'Automation Analysis', icon: 'Cpu' },
    { id: 'products', label: 'Products & Customers', icon: 'PackageCheck' },
    { id: 'digital', label: 'Digital Presence', icon: 'Globe' },
    { id: 'quality', label: 'Data Quality', icon: 'ShieldCheck' },
    { id: 'sources', label: 'Research Sources', icon: 'BookOpenCheck' },
  ];

  function createDefaultFilters() {
    return {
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
  }

  var initialData = window.MANESAR_DATA || {
    datasetName: 'Manesar_Manufacturing_Companies_Batch_01',
    companies: [],
    evidence: [],
  };

  var state = {
    companies: initialData.companies.slice(),
    evidence: initialData.evidence.slice(),
    datasetName: initialData.datasetName,

    activeSection: 'overview',
    sidebarCollapsed: false,
    mobileNavOpen: false,
    filtersOpen: false,
    exportMenuOpen: false,
    globalFilters: createDefaultFilters(),
    selectedCompanyName: null,

    // Import Modal state
    importModal: {
      open: false,
      mode: 'append',
      parsing: false,
      error: null,
      parsed: null,
      fileName: '',
    },

    // View-specific local states
    directory: {
      viewMode: 'cards',
      nameSearch: '',
      productSearch: '',
      locationFilter: 'all',
      contactFilter: 'all',
      revFilter: 'all',
      empFilter: 'all',
      autoFilter: 'all',
      sortBy: 'name_asc',
    },
    explorer: {
      visibleCols: new Set(COMPANY_COLUMNS),
      colMenuOpen: false,
      colFilters: {},
      revMin: '',
      revMax: '',
      deptFilter: 'all',
      sortCol: 'Company Name',
      sortDir: 'asc',
      pageSize: 25,
      page: 1,
      search: '',
    },
    contacts: {
      search: '',
      onlyEmail: false,
      onlyPhone: false,
      onlyWeb: false,
      onlyCeo: false,
    },
    geographic: {
      search: '',
      selectedArea: 'all',
    },
    revenue: {
      selectedFY: 'all',
      selectedScope: 'all',
      excludeMegaOem: true,
    },
    employees: {
      kindFilter: 'all',
    },
    automation: {
      selectedCategory: 'all',
    },
    products: {
      search: '',
      selectedCat: 'all',
      onlyWithCustomers: false,
    },
    digital: {
      channelFilter: 'all',
    },
    quality: {
      missingColFilter: 'Revenue (INR Crore)',
    },
    sources: {
      search: '',
      companyFilter: 'all',
      sourceTypeFilter: 'all',
    },

    toastMessage: null,
    toastTimer: null,
  };

  var activeChartInstances = {};

  /* ========================================================================
     Utility & Data Authenticity Functions
     ======================================================================== */
  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function icon(name, cls) {
    if (typeof window.renderIcon === 'function') {
      return window.renderIcon(name, cls || '');
    }
    return '';
  }

  function isPresent(val) {
    if (val === null || val === undefined) return false;
    if (typeof val === 'string') {
      var t = val.trim();
      return t !== '' && t.toLowerCase() !== 'null' && t.toLowerCase() !== 'n/a';
    }
    return true;
  }

  function formatValue(val, fallback) {
    if (fallback === undefined) fallback = 'Not Available';
    if (!isPresent(val)) return fallback;
    return String(val).trim();
  }

  function getCompanyInitials(name) {
    var skip = { pvt: 1, ltd: 1, limited: 1, private: 1, llp: 1, india: 1 };
    var words = String(name || '')
      .replace(/[^a-zA-Z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(function (w) {
        return w.length > 0 && !skip[w.toLowerCase()];
      });
    if (words.length === 0) return String(name || '').slice(0, 2).toUpperCase();
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return (words[0][0] + words[1][0]).toUpperCase();
  }

  function splitMultiValues(val, delimiter) {
    if (delimiter === undefined) delimiter = ';';
    if (!isPresent(val)) return [];
    return String(val)
      .split(delimiter)
      .map(function (s) {
        return s.trim();
      })
      .filter(Boolean);
  }

  function splitSourceUrls(val) {
    if (!isPresent(val)) return [];
    return String(val)
      .split('|')
      .map(function (s) {
        return s.trim();
      })
      .filter(Boolean);
  }

  function sanitizeTel(phone) {
    return String(phone || '').replace(/[^+\d]/g, '');
  }

  function extractLocationArea(location) {
    if (!isPresent(location)) return 'Location Not Recorded';
    var loc = String(location);
    if (/bilaspur|pathredi/i.test(loc)) return 'Pathredi / Bilaspur, Gurugram';
    var sectors = [];
    var matches = loc.match(/Sector\s*\d+/gi);
    if (matches) {
      matches.forEach(function (m) {
        var normalized = m.replace(/\s+/g, ' ').replace(/sector/i, 'Sector');
        if (sectors.indexOf(normalized) === -1) sectors.push(normalized);
      });
    }
    if (sectors.length === 1) return 'IMT Manesar — ' + sectors[0];
    if (sectors.length > 1) return 'IMT Manesar — Multi-Sector (' + sectors.join(', ') + ')';
    if (/Phase\s*3A/i.test(loc)) return 'IMT Manesar — Phase 3A';
    if (/Bhangrola/i.test(loc)) return 'IMT Manesar — Alier Bhangrola Rd';
    if (/IMT\s*Manesar/i.test(loc)) return 'IMT Manesar — Other';
    return 'Gurugram / Other Recorded Site';
  }

  function extractIndustrialRegion(location) {
    if (!isPresent(location)) return 'Not Available';
    var loc = String(location);
    if (
      /IMT\s*Manesar/i.test(loc) &&
      /Gurugram|Gurgaon/i.test(loc) &&
      /Bilaspur|Naharpur|Maruti Industrial Area/i.test(loc)
    ) {
      return 'IMT Manesar + Gurugram / Satellite Unit';
    }
    if (/IMT\s*Manesar/i.test(loc)) return 'IMT Manesar Industrial Model Township';
    if (/Bilaspur|Pathredi/i.test(loc)) return 'Ansal Pioneer Industrial Park, Bilaspur';
    return 'Gurugram Industrial Belt';
  }

  function classifyProductCategory(products) {
    if (!isPresent(products)) return 'Unspecified';
    var p = String(products).toLowerCase();
    if (
      /die-cast|casting|machined|press tool|stamped|stamping|sheet-metal|fabrication|steel|iron|bronze|tooling|fixtures|gauges|spindles/.test(
        p
      )
    ) {
      return 'Metal Casting, Stamping & Machining';
    }
    if (/plastic|injection-mould|abs|rubber|polymer|foam/.test(p)) {
      return 'Plastics, Rubber & Polymer Moulding';
    }
    if (/corrugated|carton|box|packaging|label|printed/.test(p)) {
      return 'Packaging, Cartons & Printed Labels';
    }
    if (
      /iot|ecu|switch|connector|harness|server rack|cabinet|enclosure|ev |alternative fuel|electrical/.test(
        p
      )
    ) {
      return 'Electronics, EV, Enclosures & Electrical';
    }
    if (/hydraulic press|paint-shop|hydro turbine|machinery|conveyor|bandsaw/.test(p)) {
      return 'Industrial Machinery & Plant Equipment';
    }
    if (
      /vehicle|clutch|shock absorber|hvac|condenser|radiator|axle|driveshaft|window regulator|anti-vibration|wheel-balancing|automotive/.test(
        p
      )
    ) {
      return 'Automotive Systems & Components';
    }
    return 'Other Manufacturing';
  }

  function parseNumericRevenue(rev) {
    if (rev === null || rev === undefined) return null;
    if (typeof rev === 'number' && !isNaN(rev)) return rev;
    var s = String(rev).trim();
    if (/^\d+(\.\d+)?$/.test(s)) return parseFloat(s);
    return null;
  }

  function classifyRevenueScopeCategory(scope) {
    if (!isPresent(scope)) return 'Not Available';
    var s = String(scope).toLowerCase();
    if (s.indexOf('consolidated') !== -1) return 'Consolidated Group';
    if (s.indexOf('standalone') !== -1) return 'Standalone Entity Operations';
    if (s.indexOf('net sales') !== -1) return 'Company Net Sales';
    if (s.indexOf('operating income') !== -1) return 'Operating Income (CRISIL / Rating)';
    if (s.indexOf('historical website') !== -1) return 'Historical Website Claim (Lower Bound)';
    if (s.indexOf('calendar-year') !== -1) return 'Legal Entity (Calendar Year)';
    if (s.indexOf('secondary') !== -1) return 'Legal Entity (Secondary Filing)';
    return 'Other Reported Scope';
  }

  function classifyEmployee(emp) {
    if (!isPresent(emp)) {
      return {
        kind: 'unavailable',
        numericValue: null,
        displayValue: 'Not Available',
        sizeBucket: 'Not Available',
      };
    }
    if (typeof emp === 'number' && !isNaN(emp)) {
      var bucket = '1–50';
      if (emp > 1000) bucket = '1,000+';
      else if (emp > 500) bucket = '501–1,000';
      else if (emp > 200) bucket = '201–500';
      else if (emp > 50) bucket = '51–200';
      return {
        kind: 'exact',
        numericValue: emp,
        displayValue: emp.toLocaleString('en-IN'),
        sizeBucket: bucket,
      };
    }
    var s = String(emp).trim();
    if (/^\d+$/.test(s)) {
      return classifyEmployee(parseInt(s, 10));
    }
    if (s.indexOf('–') !== -1 || s.indexOf('-') !== -1) {
      return {
        kind: 'range',
        numericValue: null,
        displayValue: s,
        sizeBucket: s.replace('-', '–'),
      };
    }
    if (s.endsWith('+')) {
      return {
        kind: 'lower_bound',
        numericValue: null,
        displayValue: s,
        sizeBucket: s + ' (Lower Bound)',
      };
    }
    if (/approx/i.test(s)) {
      return {
        kind: 'approximate',
        numericValue: null,
        displayValue: s,
        sizeBucket: 'Approximate Count',
      };
    }
    return { kind: 'range', numericValue: null, displayValue: s, sizeBucket: s };
  }

  function classifyAutomation(val) {
    if (!isPresent(val)) return 'Not Available / Undisclosed';
    var s = String(val).toLowerCase();
    if (s.indexOf('fully automatic') !== -1) return 'Fully Automatic Claimed (Source-Reported)';
    if (
      s.indexOf('group states') !== -1 ||
      s.indexOf('group reports') !== -1 ||
      s.indexOf('scope undisclosed') !== -1
    ) {
      return 'Group Initiative / Scope Undisclosed';
    }
    return 'Process / Equipment-Specific Automation';
  }

  function extractFoundingYear(val) {
    if (!isPresent(val)) return null;
    var match = String(val).match(/\b(19\d{2}|20\d{2})\b/);
    return match ? parseInt(match[1], 10) : null;
  }

  function classifyInstagramScope(ig, scopeText) {
    if (!isPresent(ig)) return 'Unavailable / Left Blank';
    var s = String(scopeText || '').toLowerCase();
    if (
      s.indexOf('parent') !== -1 ||
      s.indexOf('group account') !== -1 ||
      s.indexOf('not dana anand') !== -1 ||
      s.indexOf('not haryana') !== -1
    ) {
      return 'Parent / Group Account';
    }
    return 'Company-Specific';
  }

  function classifyLinkedInScope(li, evidence, companyName) {
    if (!isPresent(li)) return 'Unavailable';
    var match = evidence.find(function (e) {
      var fields = String(e.Fields || '').toLowerCase();
      var lim = String(e['Scope / limitations'] || '').toLowerCase();
      return (
        e.Company === companyName &&
        fields.indexOf('linkedin') !== -1 &&
        (lim.indexOf('group') !== -1 || lim.indexOf('shared') !== -1)
      );
    });
    return match ? 'Shared Group Profile' : 'Company-Specific';
  }

  function applyGlobalFilters(companies, filters) {
    return companies.filter(function (c) {
      if (filters.search.trim()) {
        var q = filters.search.trim().toLowerCase();
        var hay = COMPANY_COLUMNS.map(function (k) {
          return String(c[k] != null ? c[k] : '');
        })
          .join(' ')
          .toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }

      if (filters.companyName.trim()) {
        if (
          c['Company Name'].toLowerCase().indexOf(filters.companyName.trim().toLowerCase()) === -1
        ) {
          return false;
        }
      }

      if (filters.location !== 'all' && extractLocationArea(c['Location']) !== filters.location) {
        return false;
      }

      if (
        filters.productCategory !== 'all' &&
        classifyProductCategory(c['Products']) !== filters.productCategory
      ) {
        return false;
      }

      if (filters.financialYear !== 'all') {
        var fy = c['Revenue FY'] || 'Unavailable';
        if (fy !== filters.financialYear) return false;
      }

      if (
        filters.revenueScope !== 'all' &&
        classifyRevenueScopeCategory(c['Revenue Scope']) !== filters.revenueScope
      ) {
        return false;
      }

      if (filters.revenueAvailability === 'available' && !isPresent(c['Revenue (INR Crore)']))
        return false;
      if (filters.revenueAvailability === 'missing' && isPresent(c['Revenue (INR Crore)']))
        return false;

      if (filters.employeeFilter !== 'all') {
        var empInfo = classifyEmployee(c['Employee']);
        if (filters.employeeFilter === 'available' && empInfo.kind === 'unavailable') return false;
        if (filters.employeeFilter === 'missing' && empInfo.kind !== 'unavailable') return false;
        if (filters.employeeFilter === 'exact' && empInfo.kind !== 'exact') return false;
        if (filters.employeeFilter === 'range' && empInfo.kind !== 'range') return false;
        if (
          filters.employeeFilter === 'lower_bound' &&
          empInfo.kind !== 'lower_bound' &&
          empInfo.kind !== 'approximate'
        ) {
          return false;
        }
      }

      if (filters.automationFilter !== 'all') {
        var autoCat = classifyAutomation(c['Automation or Non Automation']);
        if (filters.automationFilter === 'documented' && autoCat === 'Not Available / Undisclosed')
          return false;
        if (
          filters.automationFilter === 'full_claimed' &&
          autoCat !== 'Fully Automatic Claimed (Source-Reported)'
        )
          return false;
        if (
          filters.automationFilter === 'process_specific' &&
          autoCat !== 'Process / Equipment-Specific Automation'
        )
          return false;
        if (
          filters.automationFilter === 'group_undisclosed' &&
          autoCat !== 'Group Initiative / Scope Undisclosed'
        )
          return false;
        if (
          filters.automationFilter === 'unavailable' &&
          autoCat !== 'Not Available / Undisclosed'
        )
          return false;
      }

      if (filters.emailAvailability === 'available' && !isPresent(c['Email ID'])) return false;
      if (filters.emailAvailability === 'missing' && isPresent(c['Email ID'])) return false;

      if (filters.phoneAvailability === 'available' && !isPresent(c['Phone No.'])) return false;
      if (filters.phoneAvailability === 'missing' && isPresent(c['Phone No.'])) return false;

      if (filters.websiteAvailability === 'available' && !isPresent(c['Official Website']))
        return false;
      if (filters.websiteAvailability === 'missing' && isPresent(c['Official Website']))
        return false;

      if (filters.linkedinAvailability === 'available' && !isPresent(c['LinkedIn ID']))
        return false;
      if (filters.linkedinAvailability === 'missing' && isPresent(c['LinkedIn ID'])) return false;

      if (filters.instagramAvailability === 'available' && !isPresent(c['Instagram Page']))
        return false;
      if (filters.instagramAvailability === 'missing' && isPresent(c['Instagram Page']))
        return false;

      return true;
    });
  }

  function computeCompleteness(companies) {
    var totalCompanies = companies.length;
    var totalCols = COMPANY_COLUMNS.length;
    var totalCells = totalCompanies * totalCols;
    var filledCells = 0;

    var columnStats = COMPANY_COLUMNS.map(function (col) {
      var filled = 0;
      companies.forEach(function (c) {
        if (isPresent(c[col])) filled++;
      });
      filledCells += filled;
      var missing = totalCompanies - filled;
      var pct = totalCompanies > 0 ? Math.round((filled / totalCompanies) * 1000) / 10 : 0;
      return { column: col, filled: filled, missing: missing, pct: pct };
    });

    var missingCells = totalCells - filledCells;
    var overallPct = totalCells > 0 ? Math.round((filledCells / totalCells) * 1000) / 10 : 0;

    return {
      totalCompanies: totalCompanies,
      totalCols: totalCols,
      totalCells: totalCells,
      filledCells: filledCells,
      missingCells: missingCells,
      overallPct: overallPct,
      columnStats: columnStats,
    };
  }

  function getLatestResearchDate(companies, evidence) {
    var dates = [];
    companies.forEach(function (c) {
      if (isPresent(c['Research Date'])) dates.push(String(c['Research Date']));
    });
    evidence.forEach(function (e) {
      if (isPresent(e['Research date'])) dates.push(String(e['Research date']));
    });
    if (dates.length === 0) return 'Not Available';
    return dates.sort().reverse()[0];
  }

  /* ========================================================================
     SheetJS (XLSX) Export & Import Functions
     ======================================================================== */
  function exportCompaniesToExcel(companies, filename, evidence, columnsToInclude) {
    if (typeof window.XLSX === 'undefined') {
      showToast('Excel export library is still loading or unavailable.');
      return;
    }
    var cols = columnsToInclude || COMPANY_COLUMNS;
    var rows = companies.map(function (c) {
      var obj = {};
      cols.forEach(function (col) {
        var v = c[col];
        obj[col] = isPresent(v) ? (typeof v === 'number' ? v : String(v)) : '';
      });
      return obj;
    });

    var wb = window.XLSX.utils.book_new();
    var ws = window.XLSX.utils.json_to_sheet(rows, { header: cols.slice() });
    window.XLSX.utils.book_append_sheet(wb, ws, 'Companies');

    if (evidence && evidence.length > 0) {
      var evWs = window.XLSX.utils.json_to_sheet(evidence);
      window.XLSX.utils.book_append_sheet(wb, evWs, 'Research Evidence');
    }

    var finalName = filename.endsWith('.xlsx') ? filename : filename + '.xlsx';
    window.XLSX.writeFile(wb, finalName);
    showToast('Exported ' + finalName);
  }

  function exportCompaniesToCSV(companies, filename, columnsToInclude) {
    if (typeof window.XLSX === 'undefined') {
      showToast('CSV export library is unavailable.');
      return;
    }
    var cols = columnsToInclude || COMPANY_COLUMNS;
    var rows = companies.map(function (c) {
      var obj = {};
      cols.forEach(function (col) {
        var v = c[col];
        obj[col] = isPresent(v) ? (typeof v === 'number' ? v : String(v)) : '';
      });
      return obj;
    });

    var ws = window.XLSX.utils.json_to_sheet(rows, { header: cols.slice() });
    var csv = window.XLSX.utils.sheet_to_csv(ws);
    var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    var finalName = filename.endsWith('.csv') ? filename : filename + '.csv';
    a.download = finalName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Exported ' + finalName);
  }

  function parseUploadedSpreadsheet(file) {
    return file.arrayBuffer().then(function (buffer) {
      if (typeof window.XLSX === 'undefined') {
        throw new Error('SheetJS library not available.');
      }
      var wb = window.XLSX.read(buffer, { type: 'array' });
      var sheetNames = wb.SheetNames;
      var warnings = [];

      if (sheetNames.length === 0) {
        throw new Error('The uploaded workbook contains no sheets.');
      }

      var companiesSheetName =
        sheetNames.find(function (n) {
          return n.toLowerCase().trim() === 'companies';
        }) || sheetNames[0];
      var companiesSheet = wb.Sheets[companiesSheetName];
      var rawMatrix = window.XLSX.utils.sheet_to_json(companiesSheet, {
        header: 1,
        defval: null,
      });

      if (rawMatrix.length < 2) {
        throw new Error('Sheet "' + companiesSheetName + '" has insufficient rows to detect headers.');
      }

      var row0 = (rawMatrix[0] || []).map(function (v) {
        return String(v != null ? v : '').trim();
      });
      var row1 = (rawMatrix[1] || []).map(function (v) {
        return String(v != null ? v : '').trim();
      });

      var headerRowIdx = 0;
      if (row1.indexOf('Company Name') !== -1) {
        headerRowIdx = 1;
      } else if (row0.indexOf('Company Name') !== -1) {
        headerRowIdx = 0;
      } else {
        throw new Error(
          'Required header "Company Name" was not found in row 1 or row 2 of "' +
            companiesSheetName +
            '".'
        );
      }

      var headers = (rawMatrix[headerRowIdx] || []).map(function (v) {
        return String(v != null ? v : '').trim();
      });
      var missingCols = ['Company Name', 'Products', 'Location'].filter(function (req) {
        return headers.indexOf(req) === -1;
      });
      if (missingCols.length > 0) {
        warnings.push('Missing recommended columns: ' + missingCols.join(', '));
      }

      var parsedCompanies = [];
      for (var i = headerRowIdx + 1; i < rawMatrix.length; i++) {
        var row = rawMatrix[i];
        if (
          !row ||
          row.every(function (cell) {
            return cell === null || String(cell).trim() === '';
          })
        ) {
          continue;
        }

        var record = {};
        COMPANY_COLUMNS.forEach(function (col) {
          record[col] = null;
        });

        headers.forEach(function (h, idx) {
          if (!h) return;
          var val = row[idx];
          if (val === undefined || val === null || String(val).trim() === '') {
            record[h] = null;
          } else if (typeof val === 'number') {
            record[h] = val;
          } else {
            var s = String(val).trim();
            if (
              h === 'Revenue (INR Crore)' ||
              h === 'Employee' ||
              h === 'Distance from IMT Manesar (km)'
            ) {
              record[h] = /^\d+(\.\d+)?$/.test(s) ? Number(s) : s;
            } else {
              record[h] = s;
            }
          }
        });

        if (isPresent(record['Company Name'])) {
          parsedCompanies.push(record);
        }
      }

      if (parsedCompanies.length === 0) {
        throw new Error('No valid company records found below the header row.');
      }

      var evidenceSheetName = sheetNames.find(function (n) {
        return n.toLowerCase().trim() === 'research evidence';
      });
      var parsedEvidence = [];
      if (evidenceSheetName) {
        var evSheet = wb.Sheets[evidenceSheetName];
        var evRows = window.XLSX.utils.sheet_to_json(evSheet, { defval: null });
        parsedEvidence = evRows
          .filter(function (r) {
            return isPresent(r['Company']);
          })
          .map(function (r) {
            return {
              Company: String(r['Company']).trim(),
              Fields: isPresent(r['Fields']) ? String(r['Fields']).trim() : null,
              'Reported values': isPresent(r['Reported values'])
                ? String(r['Reported values']).trim()
                : null,
              'Source type': isPresent(r['Source type']) ? String(r['Source type']).trim() : null,
              'Source URL': isPresent(r['Source URL']) ? String(r['Source URL']).trim() : null,
              'Scope / limitations': isPresent(r['Scope / limitations'])
                ? String(r['Scope / limitations']).trim()
                : null,
              'Research date': isPresent(r['Research date'])
                ? String(r['Research date']).trim()
                : null,
            };
          });
      } else if (sheetNames.length > 1) {
        warnings.push('No "Research Evidence" worksheet found; existing evidence records preserved.');
      }

      return {
        companies: parsedCompanies,
        evidence: parsedEvidence,
        warnings: warnings,
        sheetNames: sheetNames,
      };
    });
  }

  /* ========================================================================
     Toast, Clipboard & Focus Preservation Helpers
     ======================================================================== */
  function showToast(msg) {
    state.toastMessage = msg;
    if (state.toastTimer) window.clearTimeout(state.toastTimer);
    renderToast();
    state.toastTimer = window.setTimeout(function () {
      state.toastMessage = null;
      renderToast();
    }, 3000);
  }

  function renderToast() {
    var root = document.getElementById('toast-root');
    if (!root) return;
    if (!state.toastMessage) {
      root.innerHTML = '';
      return;
    }
    root.innerHTML =
      '<div class="toast-banner" role="status">' +
      icon('CheckCircle2', 'text-green') +
      '<span>' +
      escapeHtml(state.toastMessage) +
      '</span>' +
      '</div>';
  }

  function copyText(text, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () {
          showToast(label + ' copied to clipboard');
        },
        function () {
          showToast('Ready to copy ' + label + ': ' + text);
        }
      );
    } else {
      showToast('Ready to copy ' + label + ': ' + text);
    }
  }

  function getFilteredCompanies() {
    return applyGlobalFilters(state.companies, state.globalFilters);
  }

  function getActiveFilterCount() {
    var defaults = createDefaultFilters();
    var count = 0;
    Object.keys(defaults).forEach(function (k) {
      if (k === 'search') return;
      if (state.globalFilters[k] !== defaults[k]) count++;
    });
    return count;
  }

  /* ========================================================================
     Chart.js Lifecycle Management
     ======================================================================== */
  function destroyCharts() {
    Object.keys(activeChartInstances).forEach(function (id) {
      try {
        activeChartInstances[id].destroy();
      } catch (e) {
        // Ignore cleanup errors
      }
      delete activeChartInstances[id];
    });
  }

  function chartCardHtml(id, title, subtitle, heightClass, downloadName) {
    var cls = heightClass ? 'chart-canvas-wrap ' + heightClass : 'chart-canvas-wrap';
    return (
      '<div class="chart-card">' +
      '  <div class="chart-card-head">' +
      '    <div style="min-width:0">' +
      '      <h3 class="chart-title">' +
      escapeHtml(title) +
      '</h3>' +
      (subtitle
        ? '<p class="chart-subtitle">' + escapeHtml(subtitle) + '</p>'
        : '') +
      '    </div>' +
      '    <button type="button" class="btn btn-sm" data-download-chart="' +
      escapeHtml(id) +
      '" data-download-name="' +
      escapeHtml(downloadName || title) +
      '" title="Download chart as PNG">' +
      icon('Download', '') +
      '      <span>PNG</span>' +
      '    </button>' +
      '  </div>' +
      '  <div class="' +
      cls +
      '">' +
      '    <canvas id="chart-' +
      escapeHtml(id) +
      '"></canvas>' +
      '  </div>' +
      '</div>'
    );
  }

  function mountCharts(specs) {
    if (typeof window.Chart === 'undefined') return;
    window.Chart.defaults.font.family = '"DM Sans", system-ui, -apple-system, sans-serif';
    window.Chart.defaults.color = '#64748B';

    specs.forEach(function (spec) {
      var canvas = document.getElementById('chart-' + spec.id);
      if (!canvas) return;
      var ctx = canvas.getContext('2d');
      if (!ctx) return;
      activeChartInstances[spec.id] = new window.Chart(ctx, spec.config);
    });
  }

  /* ========================================================================
     Sidebar & Mobile Drawer Rendering
     ======================================================================== */
  function renderNavItemsHtml(compact) {
    return NAV_ITEMS.map(function (item) {
      var active = state.activeSection === item.id;
      var cls = 'sidebar-nav-btn' + (active ? ' is-active' : '') + (compact ? ' is-compact' : '');
      return (
        '<button type="button" class="' +
        cls +
        '" data-nav="' +
        item.id +
        '"' +
        (compact ? ' title="' + escapeHtml(item.label) + '"' : '') +
        '>' +
        icon(item.icon, 'nav-icon') +
        (!compact ? '<span>' + escapeHtml(item.label) + '</span>' : '') +
        '</button>'
      );
    }).join('');
  }

  function renderSidebar() {
    var aside = document.getElementById('desktop-sidebar');
    if (aside) {
      aside.className = 'sidebar-desktop' + (state.sidebarCollapsed ? ' is-collapsed' : '');
      aside.innerHTML =
        '<div class="sidebar-header">' +
        (!state.sidebarCollapsed
          ? '<div class="sidebar-brand">' +
            '  <div class="sidebar-logo-box">' +
            icon('Factory', '') +
            '  </div>' +
            '  <div class="sidebar-brand-text">' +
            '    <div class="sidebar-brand-title">Manesar BI</div>' +
            '    <div class="sidebar-brand-sub">Industrial Directory</div>' +
            '  </div>' +
            '</div>'
          : '') +
        '<button type="button" class="sidebar-collapse-btn" data-action="toggle-sidebar" title="' +
        (state.sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar') +
        '">' +
        icon(state.sidebarCollapsed ? 'PanelLeftOpen' : 'PanelLeftClose', '') +
        '</button>' +
        '</div>' +
        '<nav class="sidebar-nav" aria-label="Primary navigation">' +
        renderNavItemsHtml(state.sidebarCollapsed) +
        '</nav>' +
        (!state.sidebarCollapsed
          ? '<div class="sidebar-footer">' +
            '  <div class="sidebar-footer-row"><span>Companies Loaded</span><span class="sidebar-footer-val">' +
            state.companies.length +
            '</span></div>' +
            '  <div class="sidebar-footer-row"><span>Evidence Records</span><span class="sidebar-footer-val">' +
            state.evidence.length +
            '</span></div>' +
            '</div>'
          : '');
    }

    var mobileRoot = document.getElementById('mobile-drawer-root');
    if (mobileRoot) {
      if (!state.mobileNavOpen) {
        mobileRoot.innerHTML = '';
      } else {
        mobileRoot.innerHTML =
          '<div class="mobile-drawer-overlay">' +
          '  <div class="backdrop-scrim" data-action="close-mobile-nav"></div>' +
          '  <aside class="mobile-drawer-panel">' +
          '    <div class="sidebar-header">' +
          '      <div class="sidebar-brand">' +
          '        <div class="sidebar-logo-box">' +
          icon('Factory', '') +
          '        </div>' +
          '        <span class="sidebar-brand-title">Manesar &amp; Gurugram BI</span>' +
          '      </div>' +
          '      <button type="button" class="sidebar-collapse-btn" data-action="close-mobile-nav" aria-label="Close navigation">' +
          icon('X', '') +
          '      </button>' +
          '    </div>' +
          '    <nav class="sidebar-nav" aria-label="Mobile navigation">' +
          renderNavItemsHtml(false) +
          '    </nav>' +
          '    <div class="sidebar-footer">' +
          '      <div class="sidebar-footer-row"><span>Companies Loaded</span><span class="sidebar-footer-val">' +
          state.companies.length +
          '</span></div>' +
          '      <div class="sidebar-footer-row"><span>Evidence Records</span><span class="sidebar-footer-val">' +
          state.evidence.length +
          '</span></div>' +
          '    </div>' +
          '  </aside>' +
          '</div>';
      }
    }
  }

  /* ========================================================================
     TopBar Rendering (Preserves Global Search Focus)
     ======================================================================== */
  var topbarInitialized = false;

  function renderTopbar() {
    var topbar = document.getElementById('topbar');
    if (!topbar) return;

    var filteredCount = getFilteredCompanies().length;
    var lastDate = getLatestResearchDate(state.companies, state.evidence);
    var filterCount = getActiveFilterCount();

    if (!topbarInitialized) {
      topbar.innerHTML =
        '<div class="topbar-inner">' +
        '  <div class="topbar-left">' +
        '    <button type="button" class="mobile-menu-btn" data-action="open-mobile-nav" aria-label="Open navigation menu">' +
        icon('Menu', '') +
        '    </button>' +
        '    <div class="topbar-title-wrap">' +
        '      <h1 class="topbar-title">Manesar &amp; Gurugram Industrial Intelligence</h1>' +
        '      <div class="topbar-meta">' +
        '        <span>Manufacturing Company Directory &amp; Business Analytics</span>' +
        '        <span aria-hidden="true">·</span>' +
        '        <span id="topbar-dataset-name" class="topbar-dataset-badge"></span>' +
        '        <span aria-hidden="true">·</span>' +
        '        <span>Updated <span id="topbar-last-date" class="font-mono"></span></span>' +
        '        <span aria-hidden="true">·</span>' +
        '        <span id="topbar-shown-count" class="topbar-shown-count"></span>' +
        '      </div>' +
        '    </div>' +
        '  </div>' +
        '  <div class="topbar-actions">' +
        '    <div class="search-box">' +
        icon('Search', 'search-box-icon') +
        '      <input id="global-search-input" type="text" class="search-input" placeholder="Search companies, products, contacts..." aria-label="Global search" />' +
        '      <button type="button" id="global-search-clear" class="search-clear-btn" data-action="clear-global-search" aria-label="Clear search" hidden>' +
        icon('X', '') +
        '      </button>' +
        '    </div>' +
        '    <button type="button" id="topbar-filters-btn" class="btn" data-action="toggle-filters">' +
        icon('SlidersHorizontal', '') +
        '      <span>Filters</span>' +
        '      <span id="topbar-filter-count" class="font-mono" hidden></span>' +
        '    </button>' +
        '    <button type="button" class="btn" data-action="open-import">' +
        icon('Upload', 'text-teal') +
        '      <span>Import Excel</span>' +
        '    </button>' +
        '    <div class="dropdown-wrap" id="export-dropdown-wrap">' +
        '      <button type="button" class="btn btn-primary" data-action="toggle-export-menu">' +
        icon('Download', '') +
        '        <span>Export Data</span>' +
        icon('ChevronDown', '') +
        '      </button>' +
        '      <div id="export-dropdown-menu" class="dropdown-menu" hidden>' +
        '        <button type="button" class="dropdown-item" data-action="export-filtered-xlsx">' +
        icon('FileSpreadsheet', 'text-green') +
        '          <span>Export Filtered to Excel (.xlsx)</span>' +
        '        </button>' +
        '        <button type="button" class="dropdown-item" data-action="export-filtered-csv">' +
        icon('FileText', 'text-blue') +
        '          <span>Export Filtered to CSV (.csv)</span>' +
        '        </button>' +
        '        <button type="button" class="dropdown-item" data-action="export-all-xlsx">' +
        icon('FileSpreadsheet', 'text-teal') +
        '          <span>Export Full Dataset + Evidence</span>' +
        '        </button>' +
        '        <button type="button" class="dropdown-item" data-action="export-contacts-xlsx">' +
        icon('FileSpreadsheet', 'text-orange') +
        '          <span>Export Contact Directory (.xlsx)</span>' +
        '        </button>' +
        '        <div class="dropdown-divider"></div>' +
        '        <button type="button" class="dropdown-item" data-action="print-summary">' +
        icon('Printer', 'text-secondary') +
        '          <span>Print Current Summary</span>' +
        '        </button>' +
        '      </div>' +
        '    </div>' +
        '    <button type="button" class="btn" data-action="reload-dataset" title="Reload default dataset">' +
        icon('RefreshCw', 'text-secondary') +
        '      <span>Reload</span>' +
        '    </button>' +
        '  </div>' +
        '</div>';
      topbarInitialized = true;
    }

    document.getElementById('topbar-dataset-name').textContent = state.datasetName;
    document.getElementById('topbar-last-date').textContent = lastDate;
    document.getElementById('topbar-shown-count').textContent =
      filteredCount + '/' + state.companies.length + ' shown';

    var searchInput = document.getElementById('global-search-input');
    if (searchInput && searchInput.value !== state.globalFilters.search) {
      searchInput.value = state.globalFilters.search;
    }
    var clearBtn = document.getElementById('global-search-clear');
    if (clearBtn) clearBtn.hidden = !state.globalFilters.search;

    var filtersBtn = document.getElementById('topbar-filters-btn');
    if (filtersBtn) {
      filtersBtn.className =
        'btn' + (state.filtersOpen || filterCount > 0 ? ' btn-filter-active' : '');
    }
    var filterCountEl = document.getElementById('topbar-filter-count');
    if (filterCountEl) {
      filterCountEl.hidden = filterCount === 0;
      filterCountEl.textContent = '(' + filterCount + ')';
    }

    var exportMenu = document.getElementById('export-dropdown-menu');
    if (exportMenu) exportMenu.hidden = !state.exportMenuOpen;
  }

  /* ========================================================================
     Global Filter Bar
     ======================================================================== */
  function renderGlobalFilterBar() {
    var bar = document.getElementById('global-filter-bar');
    if (!bar) return;
    if (!state.filtersOpen) {
      bar.hidden = true;
      bar.innerHTML = '';
      return;
    }
    bar.hidden = false;

    var locations = Array.from(
      new Set(
        state.companies.map(function (c) {
          return extractLocationArea(c['Location']);
        })
      )
    ).sort();
    var products = Array.from(
      new Set(
        state.companies.map(function (c) {
          return classifyProductCategory(c['Products']);
        })
      )
    ).sort();
    var fys = Array.from(
      new Set(
        state.companies.map(function (c) {
          return isPresent(c['Revenue FY']) ? String(c['Revenue FY']) : 'Unavailable';
        })
      )
    ).sort();
    var revScopes = Array.from(
      new Set(
        state.companies.map(function (c) {
          return classifyRevenueScopeCategory(c['Revenue Scope']);
        })
      )
    ).sort();

    function availSelect(label, key) {
      var val = state.globalFilters[key];
      return (
        '<div>' +
        '  <label class="field-label">' +
        escapeHtml(label) +
        '</label>' +
        '  <select class="field-control" data-global-filter="' +
        key +
        '">' +
        '    <option value="all"' +
        (val === 'all' ? ' selected' : '') +
        '>All</option>' +
        '    <option value="available"' +
        (val === 'available' ? ' selected' : '') +
        '>Available</option>' +
        '    <option value="missing"' +
        (val === 'missing' ? ' selected' : '') +
        '>Not Available</option>' +
        '  </select>' +
        '</div>'
      );
    }

    function optionsHtml(arr, selected, allLabel) {
      var html = '<option value="all"' + (selected === 'all' ? ' selected' : '') + '>' + allLabel + '</option>';
      arr.forEach(function (item) {
        html +=
          '<option value="' +
          escapeHtml(item) +
          '"' +
          (selected === item ? ' selected' : '') +
          '>' +
          escapeHtml(item) +
          '</option>';
      });
      return html;
    }

    var gf = state.globalFilters;

    bar.innerHTML =
      '<div class="filter-header-row">' +
      '  <div>' +
      '    <h2 style="font-size:12px;font-weight:600">Global Analytical Filters</h2>' +
      '    <p style="font-size:11px;color:var(--text-secondary)">Synchronizes KPI cards, charts, directories, and explorer tables across all views.</p>' +
      '  </div>' +
      '  <button type="button" class="btn btn-muted" data-action="reset-global-filters">' +
      icon('RotateCcw', '') +
      '    <span>Reset All Filters</span>' +
      '  </button>' +
      '</div>' +
      '<div class="filter-grid">' +
      '  <div>' +
      '    <label class="field-label">Company Name</label>' +
      '    <input type="text" class="field-control" data-global-filter="companyName" value="' +
      escapeHtml(gf.companyName) +
      '" placeholder="Filter name..." />' +
      '  </div>' +
      '  <div>' +
      '    <label class="field-label">Location / Sector</label>' +
      '    <select class="field-control" data-global-filter="location">' +
      optionsHtml(locations, gf.location, 'All Locations') +
      '    </select>' +
      '  </div>' +
      '  <div>' +
      '    <label class="field-label">Product Category</label>' +
      '    <select class="field-control" data-global-filter="productCategory">' +
      optionsHtml(products, gf.productCategory, 'All Categories') +
      '    </select>' +
      '  </div>' +
      '  <div>' +
      '    <label class="field-label">Financial Year</label>' +
      '    <select class="field-control" data-global-filter="financialYear">' +
      optionsHtml(fys, gf.financialYear, 'All Years') +
      '    </select>' +
      '  </div>' +
      '  <div>' +
      '    <label class="field-label">Revenue Scope</label>' +
      '    <select class="field-control" data-global-filter="revenueScope">' +
      optionsHtml(revScopes, gf.revenueScope, 'All Scopes') +
      '    </select>' +
      '  </div>' +
      '  <div>' +
      '    <label class="field-label">Employee Info</label>' +
      '    <select class="field-control" data-global-filter="employeeFilter">' +
      '      <option value="all"' + (gf.employeeFilter === 'all' ? ' selected' : '') + '>All</option>' +
      '      <option value="available"' + (gf.employeeFilter === 'available' ? ' selected' : '') + '>Available (Any)</option>' +
      '      <option value="exact"' + (gf.employeeFilter === 'exact' ? ' selected' : '') + '>Exact Count Recorded</option>' +
      '      <option value="range"' + (gf.employeeFilter === 'range' ? ' selected' : '') + '>LinkedIn Size Range</option>' +
      '      <option value="lower_bound"' + (gf.employeeFilter === 'lower_bound' ? ' selected' : '') + '>Lower Bound / Approx.</option>' +
      '      <option value="missing"' + (gf.employeeFilter === 'missing' ? ' selected' : '') + '>Not Available</option>' +
      '    </select>' +
      '  </div>' +
      '  <div>' +
      '    <label class="field-label">Automation Info</label>' +
      '    <select class="field-control" data-global-filter="automationFilter">' +
      '      <option value="all"' + (gf.automationFilter === 'all' ? ' selected' : '') + '>All</option>' +
      '      <option value="documented"' + (gf.automationFilter === 'documented' ? ' selected' : '') + '>Any Automation Info</option>' +
      '      <option value="full_claimed"' + (gf.automationFilter === 'full_claimed' ? ' selected' : '') + '>Full Plant Claimed</option>' +
      '      <option value="process_specific"' + (gf.automationFilter === 'process_specific' ? ' selected' : '') + '>Process / Equipment Specific</option>' +
      '      <option value="group_undisclosed"' + (gf.automationFilter === 'group_undisclosed' ? ' selected' : '') + '>Group Initiative / Undisclosed</option>' +
      '      <option value="unavailable"' + (gf.automationFilter === 'unavailable' ? ' selected' : '') + '>Not Available / Undisclosed</option>' +
      '    </select>' +
      '  </div>' +
      availSelect('Revenue Data', 'revenueAvailability') +
      availSelect('Email Availability', 'emailAvailability') +
      availSelect('Phone Availability', 'phoneAvailability') +
      availSelect('Website Availability', 'websiteAvailability') +
      availSelect('LinkedIn Availability', 'linkedinAvailability') +
      availSelect('Instagram Availability', 'instagramAvailability') +
      '</div>';
  }

  /* ========================================================================
     Section 1: Dashboard Overview
     ======================================================================== */
  function renderOverview(companies) {
    var total = companies.length;
    var withRev = companies.filter(function (c) { return isPresent(c['Revenue (INR Crore)']); }).length;
    var withEmp = companies.filter(function (c) { return isPresent(c['Employee']); }).length;
    var withEmail = companies.filter(function (c) { return isPresent(c['Email ID']); }).length;
    var withPhone = companies.filter(function (c) { return isPresent(c['Phone No.']); }).length;
    var withWeb = companies.filter(function (c) { return isPresent(c['Official Website']); }).length;
    var withLi = companies.filter(function (c) { return isPresent(c['LinkedIn ID']); }).length;
    var withIg = companies.filter(function (c) { return isPresent(c['Instagram Page']); }).length;
    var withAuto = companies.filter(function (c) { return isPresent(c['Automation or Non Automation']); }).length;

    var namesSet = new Set(companies.map(function (c) { return c['Company Name'].trim().toLowerCase(); }));
    var relevantEvidence = state.evidence.filter(function (e) {
      return namesSet.has(e.Company.trim().toLowerCase());
    }).length;

    var completeness = computeCompleteness(companies);

    var pct = function (n) {
      return total ? Math.round((n / total) * 100) : 0;
    };

    var kpis = [
      { label: 'Total Companies', val: total.toLocaleString('en-IN'), sub: state.companies.length + ' total in workbook', icon: 'Building2', color: 'text-blue', bg: 'bg-blue-soft' },
      { label: 'Companies with Revenue Data', val: withRev.toLocaleString('en-IN'), sub: pct(withRev) + '% of active view', icon: 'IndianRupee', color: 'text-green', bg: 'bg-green-soft' },
      { label: 'Companies with Employee Data', val: withEmp.toLocaleString('en-IN'), sub: pct(withEmp) + '% exact or range', icon: 'Users', color: 'text-purple', bg: 'bg-purple-soft' },
      { label: 'Available Email Records', val: withEmail.toLocaleString('en-IN'), sub: pct(withEmail) + '% direct email', icon: 'Mail', color: 'text-blue', bg: 'bg-blue-soft' },
      { label: 'Available Phone Records', val: withPhone.toLocaleString('en-IN'), sub: pct(withPhone) + '% direct phone', icon: 'Phone', color: 'text-green', bg: 'bg-green-soft' },
      { label: 'Company Websites', val: withWeb.toLocaleString('en-IN'), sub: pct(withWeb) + '% verified/indexed', icon: 'Globe', color: 'text-teal', bg: 'bg-teal-soft' },
      { label: 'LinkedIn Profiles', val: withLi.toLocaleString('en-IN'), sub: 'Company & group profiles', icon: 'Linkedin', color: 'text-blue', bg: 'bg-blue-soft' },
      { label: 'Instagram Profiles', val: withIg.toLocaleString('en-IN'), sub: 'Includes parent/group links', icon: 'Instagram', color: 'text-orange', bg: 'bg-orange-soft' },
      { label: 'Automation Info Recorded', val: withAuto.toLocaleString('en-IN'), sub: 'Documented process/plant notes', icon: 'Cpu', color: 'text-teal', bg: 'bg-teal-soft' },
      { label: 'Research Evidence Records', val: relevantEvidence.toLocaleString('en-IN'), sub: state.evidence.length + ' total in dataset', icon: 'BookOpenCheck', color: 'text-amber', bg: 'bg-amber-soft' },
      { label: 'Overall Data Completeness', val: completeness.overallPct + '%', sub: completeness.filledCells.toLocaleString('en-IN') + ' / ' + completeness.totalCells.toLocaleString('en-IN') + ' cells', icon: 'ShieldCheck', color: 'text-blue', bg: 'bg-blue-soft' },
    ];

    var kpiHtml = kpis
      .map(function (k) {
        return (
          '<div class="kpi-card">' +
          '  <div style="min-width:0">' +
          '    <div class="kpi-label">' + escapeHtml(k.label) + '</div>' +
          '    <div class="kpi-value">' + escapeHtml(k.val) + '</div>' +
          '    <div class="kpi-sub">' + escapeHtml(k.sub) + '</div>' +
          '  </div>' +
          '  <div class="kpi-icon-box ' + k.bg + '">' + icon(k.icon, k.color) + '</div>' +
          '</div>'
        );
      })
      .join('');

    var reachable = companies
      .filter(function (c) { return isPresent(c['Phone No.']) || isPresent(c['Email ID']); })
      .slice(0, 10);

    var reachableRows = reachable.length
      ? reachable
          .map(function (c) {
            var phones = splitMultiValues(c['Phone No.']);
            var emails = splitMultiValues(c['Email ID']);
            var maps = c['Google Maps Listing Link'] || c['Google Maps Search (lookup only)'];
            return (
              '<tr>' +
              '  <td>' +
              '    <button type="button" class="link-primary" data-open-company="' + escapeHtml(c['Company Name']) + '">' + escapeHtml(c['Company Name']) + '</button>' +
              '    <div style="font-size:11px;color:var(--text-secondary);margin-top:2px">' + escapeHtml(extractLocationArea(c['Location'])) + '</div>' +
              '  </td>' +
              '  <td>' + escapeHtml(formatValue(c['CEO / MD'])) + '</td>' +
              '  <td class="font-mono">' +
              (phones.length
                ? '<span style="display:inline-flex;align-items:center;gap:6px">' + icon('Phone', 'text-green') + '<span>' + escapeHtml(phones[0]) + '</span></span>'
                : '<span class="text-secondary">Not Available</span>') +
              '  </td>' +
              '  <td class="font-mono">' +
              (emails.length
                ? '<span style="display:inline-flex;align-items:center;gap:6px">' + icon('Mail', 'text-blue') + '<span>' + escapeHtml(emails[0]) + '</span></span>'
                : '<span class="text-secondary">Not Available</span>') +
              '  </td>' +
              '  <td>' +
              '    <div style="display:flex;align-items:center;gap:6px">' +
              (phones.length ? '<a href="tel:' + escapeHtml(sanitizeTel(phones[0])) + '" class="icon-action-btn icon-action-phone" title="Call Now">' + icon('Phone', '') + '</a>' : '') +
              (emails.length ? '<a href="mailto:' + escapeHtml(emails[0]) + '" class="icon-action-btn icon-action-email" title="Send Email">' + icon('Mail', '') + '</a>' : '') +
              (emails.length ? '<button type="button" class="icon-action-btn icon-action-neutral" data-copy="' + escapeHtml(c['Email ID']) + '" data-copy-label="Email address" title="Copy Email">' + icon('Copy', '') + '</button>' : '') +
              (maps ? '<a href="' + escapeHtml(maps) + '" target="_blank" rel="noopener noreferrer" class="icon-action-btn icon-action-maps" title="Open Google Maps">' + icon('MapPin', '') + '</a>' : '') +
              (isPresent(c['Official Website']) ? '<a href="' + escapeHtml(c['Official Website']) + '" target="_blank" rel="noopener noreferrer" class="icon-action-btn icon-action-web" title="Visit Website">' + icon('ExternalLink', '') + '</a>' : '') +
              '    </div>' +
              '  </td>' +
              '</tr>'
            );
          })
          .join('')
      : '<tr><td colspan="5" style="padding:32px;text-align:center;color:var(--text-secondary)">No companies match the active filters.</td></tr>';

    var html =
      '<div class="section-stack">' +
      '  <div class="notice-card">' +
      '    <div style="display:flex;align-items:flex-start;gap:12px">' +
      icon('Info', 'text-blue') +
      '      <div style="font-size:12px;color:var(--text-secondary);line-height:1.6">' +
      '        <strong style="color:var(--text-primary)">Dataset Scope Notice: </strong>' +
      '        This Batch 01 intelligence dataset covers ' + state.companies.length + ' documented companies and ' + state.evidence.length +
      '        source-linked research evidence records. It is not exhaustive of all enterprises in Manesar and Gurugram, and exact 30 km IMT Manesar radius verification remains pending.' +
      '      </div>' +
      '    </div>' +
      '    <button type="button" class="link-primary" style="font-size:12px;white-space:nowrap" data-nav="quality">Inspect Data Quality</button>' +
      '  </div>' +
      '  <div class="kpi-grid">' + kpiHtml + '</div>' +
      '  <div class="charts-grid-2">' +
      chartCardHtml('ov-location', 'Location-Wise Company Distribution', 'Grouped strictly by recorded IMT Manesar sector and Gurugram industrial area') +
      chartCardHtml('ov-products', 'Product Category Distribution', 'Derived from recorded manufacturing product descriptions') +
      '  </div>' +
      '  <div class="charts-grid-3">' +
      chartCardHtml('ov-rev-avail', 'Revenue Data Availability', 'Separates exact reported values from lower-bound claims', 'h-64') +
      chartCardHtml('ov-emp-avail', 'Employee Data Availability', 'Exact headcounts vs LinkedIn ranges vs lower-bound counts', 'h-64') +
      chartCardHtml('ov-contact', 'Contact Information Coverage', 'Direct outreach readiness across phone, email, web, maps & leadership', 'h-64') +
      '  </div>' +
      '  <div class="charts-grid-4">' +
      chartCardHtml('ov-auto', 'Automation Information Availability', 'Process-level facts vs undisclosed site-wide status', 'h-64') +
      chartCardHtml('ov-founding', 'Company Establishment Trends', 'Decade distribution from recorded firm starting dates', 'h-64') +
      chartCardHtml('ov-digital', 'Digital Presence Coverage', 'Official websites, LinkedIn & Instagram records', 'h-64') +
      chartCardHtml('ov-complete', 'Overall Data Completeness', completeness.overallPct + '% filled across ' + completeness.totalCols + ' columns', 'h-64') +
      '  </div>' +
      '  <div class="table-card">' +
      '    <div class="table-card-head">' +
      '      <div>' +
      '        <h3 style="font-size:15px;font-weight:600">Outreach-Ready Companies Overview</h3>' +
      '        <p style="font-size:12px;color:var(--text-secondary);margin-top:2px">Companies with verified phone or email contact details ready for direct outreach.</p>' +
      '      </div>' +
      '      <button type="button" class="link-primary" style="font-size:12px" data-nav="contacts">Open Full Contact Directory</button>' +
      '    </div>' +
      '    <div class="table-scroll">' +
      '      <table class="data-table">' +
      '        <thead><tr><th>Company Name</th><th>CEO / MD</th><th>Phone No.</th><th>Email ID</th><th>Quick Actions</th></tr></thead>' +
      '        <tbody>' + reachableRows + '</tbody>' +
      '      </table>' +
      '    </div>' +
      '  </div>' +
      '</div>';

    // Compute Chart configs
    var locMap = new Map();
    companies.forEach(function (c) {
      var l = extractLocationArea(c['Location']);
      locMap.set(l, (locMap.get(l) || 0) + 1);
    });
    var locEntries = Array.from(locMap.entries()).sort(function (a, b) { return b[1] - a[1]; });

    var prodMap = new Map();
    companies.forEach(function (c) {
      var p = classifyProductCategory(c['Products']);
      prodMap.set(p, (prodMap.get(p) || 0) + 1);
    });
    var prodEntries = Array.from(prodMap.entries()).sort(function (a, b) { return b[1] - a[1]; });

    var revNum = 0, revQual = 0, revMiss = 0;
    companies.forEach(function (c) {
      var r = c['Revenue (INR Crore)'];
      if (!isPresent(r)) revMiss++;
      else if (typeof r === 'number' || /^\d+(\.\d+)?$/.test(String(r).trim())) revNum++;
      else revQual++;
    });

    var empEx = 0, empRng = 0, empLow = 0, empMiss = 0;
    companies.forEach(function (c) {
      var k = classifyEmployee(c['Employee']).kind;
      if (k === 'exact') empEx++;
      else if (k === 'range') empRng++;
      else if (k === 'lower_bound' || k === 'approximate') empLow++;
      else empMiss++;
    });

    var withCeo = companies.filter(function (c) { return isPresent(c['CEO / MD']); }).length;
    var withMaps = companies.filter(function (c) {
      return isPresent(c['Google Maps Listing Link']) || isPresent(c['Google Maps Search (lookup only)']);
    }).length;

    var autoCounts = new Map();
    companies.forEach(function (c) {
      var a = classifyAutomation(c['Automation or Non Automation']);
      autoCounts.set(a, (autoCounts.get(a) || 0) + 1);
    });

    var buckets = { '1960–1979': 0, '1980–1989': 0, '1990–1999': 0, '2000–2009': 0, '2010–2019': 0, '2020–2026': 0, Undisclosed: 0 };
    companies.forEach(function (c) {
      var yr = extractFoundingYear(c['Starting Date of Firm']);
      if (!yr) buckets.Undisclosed++;
      else if (yr < 1980) buckets['1960–1979']++;
      else if (yr < 1990) buckets['1980–1989']++;
      else if (yr < 2000) buckets['1990–1999']++;
      else if (yr < 2010) buckets['2000–2009']++;
      else if (yr < 2020) buckets['2010–2019']++;
      else buckets['2020–2026']++;
    });
    var decadeKeys = ['1960–1979', '1980–1989', '1990–1999', '2000–2009', '2010–2019', '2020–2026'];

    var charts = [
      {
        id: 'ov-location',
        config: {
          type: 'bar',
          data: {
            labels: locEntries.map(function (e) { return e[0].replace('IMT Manesar — ', ''); }),
            datasets: [{ label: 'Companies', data: locEntries.map(function (e) { return e[1]; }), backgroundColor: locEntries.map(function (_, i) { return CHART_PALETTE[i % CHART_PALETTE.length]; }), borderRadius: 6 }],
          },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } }, x: { ticks: { font: { size: 11 } } } } },
        },
      },
      {
        id: 'ov-products',
        config: {
          type: 'bar',
          data: {
            labels: prodEntries.map(function (e) { return e[0]; }),
            datasets: [{ label: 'Companies', data: prodEntries.map(function (e) { return e[1]; }), backgroundColor: prodEntries.map(function (_, i) { return CHART_PALETTE[i % CHART_PALETTE.length]; }), borderRadius: 6 }],
          },
          options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { beginAtZero: true, ticks: { precision: 0 } }, y: { ticks: { font: { size: 11 } } } } },
        },
      },
      {
        id: 'ov-rev-avail',
        config: {
          type: 'doughnut',
          data: {
            labels: ['Numeric Revenue Reported', 'Qualified / Lower Bound', 'Not Available'],
            datasets: [{ data: [revNum, revQual, revMiss], backgroundColor: ['#16A34A', '#D97706', '#CBD5E1'], borderWidth: 0 }],
          },
          options: { responsive: true, maintainAspectRatio: false, cutout: '62%', plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 11 } } } } },
        },
      },
      {
        id: 'ov-emp-avail',
        config: {
          type: 'doughnut',
          data: {
            labels: ['Exact Count', 'LinkedIn Range', 'Lower Bound / Approx.', 'Not Available'],
            datasets: [{ data: [empEx, empRng, empLow, empMiss], backgroundColor: ['#2563EB', '#7C3AED', '#0D9488', '#CBD5E1'], borderWidth: 0 }],
          },
          options: { responsive: true, maintainAspectRatio: false, cutout: '62%', plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 11 } } } } },
        },
      },
      {
        id: 'ov-contact',
        config: {
          type: 'bar',
          data: {
            labels: ['Phone No.', 'Email ID', 'Official Website', 'Maps Lookup', 'CEO / MD'],
            datasets: [
              { label: 'Available', data: [withPhone, withEmail, withWeb, withMaps, withCeo], backgroundColor: '#16A34A', borderRadius: 4 },
              { label: 'Missing', data: [total - withPhone, total - withEmail, total - withWeb, total - withMaps, total - withCeo], backgroundColor: '#E2E8F0', borderRadius: 4 },
            ],
          },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 11 } } } }, scales: { x: { stacked: true, ticks: { font: { size: 11 } } }, y: { stacked: true, beginAtZero: true, ticks: { precision: 0 } } } },
        },
      },
      {
        id: 'ov-auto',
        config: {
          type: 'pie',
          data: {
            labels: ['Process / Equipment Specific', 'Fully Automatic Claimed', 'Group Initiative', 'Undisclosed / N/A'],
            datasets: [{ data: [autoCounts.get('Process / Equipment-Specific Automation') || 0, autoCounts.get('Fully Automatic Claimed (Source-Reported)') || 0, autoCounts.get('Group Initiative / Scope Undisclosed') || 0, autoCounts.get('Not Available / Undisclosed') || 0], backgroundColor: ['#0D9488', '#16A34A', '#EA580C', '#CBD5E1'], borderWidth: 0 }],
          },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 11 } } } } },
        },
      },
      {
        id: 'ov-founding',
        config: {
          type: 'line',
          data: {
            labels: decadeKeys,
            datasets: [{ label: 'Companies Founded (Undisclosed: ' + buckets.Undisclosed + ')', data: decadeKeys.map(function (k) { return buckets[k]; }), borderColor: '#2563EB', backgroundColor: 'rgba(37, 99, 235, 0.12)', fill: true, tension: 0.3, pointBackgroundColor: '#2563EB', pointRadius: 4 }],
          },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 11 } } } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } }, x: { ticks: { font: { size: 11 } } } } },
        },
      },
      {
        id: 'ov-digital',
        config: {
          type: 'bar',
          data: {
            labels: ['Official Website', 'LinkedIn Profile', 'Instagram Page'],
            datasets: [
              { label: 'Present', data: [withWeb, withLi, withIg], backgroundColor: ['#0D9488', '#2563EB', '#7C3AED'], borderRadius: 6 },
              { label: 'Not Available', data: [total - withWeb, total - withLi, total - withIg], backgroundColor: '#E2E8F0', borderRadius: 6 },
            ],
          },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 11 } } } }, scales: { x: { stacked: true }, y: { stacked: true, beginAtZero: true, ticks: { precision: 0 } } } },
        },
      },
      {
        id: 'ov-complete',
        config: {
          type: 'doughnut',
          data: {
            labels: ['Filled Cells', 'Missing / Blank Cells'],
            datasets: [{ data: [completeness.filledCells, completeness.missingCells], backgroundColor: ['#2563EB', '#E2E8F0'], borderWidth: 0 }],
          },
          options: { responsive: true, maintainAspectRatio: false, cutout: '68%', plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 11 } } } } },
        },
      },
    ];

    return { html: html, charts: charts };
  }

  /* ========================================================================
     Section 2: Company Directory
     ======================================================================== */
  function renderDirectory(companies) {
    var d = state.directory;
    var locations = Array.from(new Set(companies.map(function (c) { return extractLocationArea(c['Location']); }))).sort();

    var filtered = companies.filter(function (c) {
      if (d.nameSearch.trim() && c['Company Name'].toLowerCase().indexOf(d.nameSearch.trim().toLowerCase()) === -1) return false;
      if (d.productSearch.trim() && String(c['Products'] || '').toLowerCase().indexOf(d.productSearch.trim().toLowerCase()) === -1) return false;
      if (d.locationFilter !== 'all' && extractLocationArea(c['Location']) !== d.locationFilter) return false;
      if (d.contactFilter === 'email' && !isPresent(c['Email ID'])) return false;
      if (d.contactFilter === 'phone' && !isPresent(c['Phone No.'])) return false;
      if (d.contactFilter === 'both' && (!isPresent(c['Email ID']) || !isPresent(c['Phone No.']))) return false;
      if (d.revFilter === 'available' && !isPresent(c['Revenue (INR Crore)'])) return false;
      if (d.revFilter === 'missing' && isPresent(c['Revenue (INR Crore)'])) return false;
      if (d.empFilter === 'available' && !isPresent(c['Employee'])) return false;
      if (d.empFilter === 'missing' && isPresent(c['Employee'])) return false;
      if (d.autoFilter === 'documented' && classifyAutomation(c['Automation or Non Automation']) === 'Not Available / Undisclosed') return false;
      if (d.autoFilter === 'missing' && classifyAutomation(c['Automation or Non Automation']) !== 'Not Available / Undisclosed') return false;
      return true;
    });

    filtered.sort(function (a, b) {
      if (d.sortBy === 'name_asc') return a['Company Name'].localeCompare(b['Company Name']);
      if (d.sortBy === 'name_desc') return b['Company Name'].localeCompare(a['Company Name']);
      if (d.sortBy === 'rev_desc') {
        var ra = parseNumericRevenue(a['Revenue (INR Crore)']);
        var rb = parseNumericRevenue(b['Revenue (INR Crore)']);
        return (rb !== null ? rb : -1) - (ra !== null ? ra : -1);
      }
      if (d.sortBy === 'emp_desc') {
        var ea = classifyEmployee(a['Employee']).numericValue;
        var eb = classifyEmployee(b['Employee']).numericValue;
        return (eb !== null ? eb : -1) - (ea !== null ? ea : -1);
      }
      return 0;
    });

    var bodyHtml = '';
    if (filtered.length === 0) {
      bodyHtml =
        '<div class="card card-padded" style="text-align:center;padding:40px">' +
        icon('Factory', 'text-secondary') +
        '  <div style="font-size:14px;font-weight:600;margin-top:8px">No companies match these directory filters</div>' +
        '  <p style="font-size:12px;color:var(--text-secondary);margin-top:4px">Adjust your directory search or global filters to view matching organizations.</p>' +
        '</div>';
    } else if (d.viewMode === 'cards') {
      bodyHtml =
        '<div class="directory-cards-grid">' +
        filtered
          .map(function (c) {
            var phones = splitMultiValues(c['Phone No.']);
            var emails = splitMultiValues(c['Email ID']);
            var empInfo = classifyEmployee(c['Employee']);
            var mapsUrl = c['Google Maps Listing Link'] || c['Google Maps Search (lookup only)'];
            return (
              '<div class="company-card">' +
              '  <div style="display:flex;flex-direction:column;gap:12px">' +
              '    <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px">' +
              '      <div style="display:flex;align-items:flex-start;gap:12px;min-width:0">' +
              '        <div class="company-initials">' + escapeHtml(getCompanyInitials(c['Company Name'])) + '</div>' +
              '        <div style="min-width:0">' +
              '          <button type="button" class="link-primary" style="font-size:15px;font-weight:700;color:var(--text-primary)" data-open-company="' + escapeHtml(c['Company Name']) + '">' + escapeHtml(c['Company Name']) + '</button>' +
              '          <div style="display:flex;align-items:center;gap:6px;font-size:12px;color:var(--text-secondary);margin-top:2px">' +
              icon('MapPin', 'text-orange') +
              '            <span class="truncate">' + escapeHtml(extractLocationArea(c['Location'])) + '</span>' +
              '          </div>' +
              '        </div>' +
              '      </div>' +
              icon('Factory', 'text-secondary') +
              '    </div>' +
              '    <p class="line-clamp-2" style="font-size:12px;color:var(--text-primary);line-height:1.5">' + escapeHtml(formatValue(c['Products'])) + '</p>' +
              '    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;padding-top:10px;border-top:1px solid var(--border-color);font-size:12px">' +
              '      <div>' +
              '        <div style="font-size:11px;color:var(--text-secondary);display:flex;align-items:center;gap:4px">' + icon('IndianRupee', 'text-teal') + '<span>Reported Revenue</span></div>' +
              '        <div class="font-mono" style="font-weight:600;margin-top:2px">' + (isPresent(c['Revenue (INR Crore)']) ? '₹ ' + escapeHtml(c['Revenue (INR Crore)']) + ' Cr' : 'Not Available') + '</div>' +
              '        <div style="font-size:11px;color:var(--text-secondary)">FY: ' + escapeHtml(formatValue(c['Revenue FY'])) + '</div>' +
              '      </div>' +
              '      <div>' +
              '        <div style="font-size:11px;color:var(--text-secondary);display:flex;align-items:center;gap:4px">' + icon('Users', 'text-purple') + '<span>Employees</span></div>' +
              '        <div class="font-mono" style="font-weight:600;margin-top:2px">' + escapeHtml(empInfo.displayValue) + '</div>' +
              '        <div style="font-size:11px;color:var(--text-secondary)" class="truncate" title="' + escapeHtml(c['CEO / MD'] || '') + '">' + icon('UserCheck', 'text-secondary') + ' ' + escapeHtml(formatValue(c['CEO / MD'])) + '</div>' +
              '      </div>' +
              '    </div>' +
              '    <div style="padding-top:10px;border-top:1px solid var(--border-color);display:flex;flex-direction:column;gap:6px;font-size:12px">' +
              '      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">' +
              '        <div style="display:flex;align-items:center;gap:6px;min-width:0">' + icon('Phone', 'text-green') + '<span class="font-mono truncate">' + (phones.length ? escapeHtml(phones[0]) : 'Not Available') + '</span></div>' +
              (phones.length ? '<button type="button" class="link-primary text-secondary" data-copy="' + escapeHtml(c['Phone No.']) + '" data-copy-label="Phone number" title="Copy phone">' + icon('Copy', '') + '</button>' : '') +
              '      </div>' +
              '      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">' +
              '        <div style="display:flex;align-items:center;gap:6px;min-width:0">' + icon('Mail', 'text-blue') + '<span class="font-mono truncate">' + (emails.length ? escapeHtml(emails[0]) : 'Not Available') + '</span></div>' +
              (emails.length ? '<button type="button" class="link-primary text-secondary" data-copy="' + escapeHtml(c['Email ID']) + '" data-copy-label="Email address" title="Copy email">' + icon('Copy', '') + '</button>' : '') +
              '      </div>' +
              '      <div style="display:flex;align-items:center;gap:6px;min-width:0">' + icon('Globe', 'text-teal') +
              (isPresent(c['Official Website'])
                ? '<a href="' + escapeHtml(c['Official Website']) + '" target="_blank" rel="noopener noreferrer" class="link-primary truncate">' + escapeHtml(c['Official Website'].replace(/^https?:\/\/(www\.)?/, '')) + '</a>'
                : '<span class="text-secondary">Not Available</span>') +
              '      </div>' +
              '    </div>' +
              '  </div>' +
              '  <div style="padding-top:12px;border-top:1px solid var(--border-color);display:flex;align-items:center;justify-content:space-between;gap:8px">' +
              '    <div style="display:flex;align-items:center;gap:6px">' +
              (phones.length ? '<a href="tel:' + escapeHtml(sanitizeTel(phones[0])) + '" class="icon-action-btn icon-action-phone" style="padding:4px 8px;font-size:11px;font-weight:500">Call</a>' : '') +
              (emails.length ? '<a href="mailto:' + escapeHtml(emails[0]) + '" class="icon-action-btn icon-action-email" style="padding:4px 8px;font-size:11px;font-weight:500">Email</a>' : '') +
              (mapsUrl ? '<a href="' + escapeHtml(mapsUrl) + '" target="_blank" rel="noopener noreferrer" class="icon-action-btn icon-action-maps" style="padding:4px 8px;font-size:11px;font-weight:500;gap:4px"><span>Maps</span>' + icon('ExternalLink', '') + '</a>' : '') +
              '    </div>' +
              '    <button type="button" class="btn btn-navy btn-sm" data-open-company="' + escapeHtml(c['Company Name']) + '">View Company Profile</button>' +
              '  </div>' +
              '</div>'
            );
          })
          .join('') +
        '</div>';
    } else {
      bodyHtml =
        '<div class="table-card">' +
        '  <div class="table-scroll">' +
        '    <table class="data-table">' +
        '      <thead><tr><th>Company Name</th><th>Products</th><th>Location</th><th>Revenue (Cr)</th><th>FY</th><th>Employees</th><th>CEO / MD</th><th>Phone</th><th>Email</th><th>Profile</th></tr></thead>' +
        '      <tbody>' +
        filtered
          .map(function (c) {
            return (
              '<tr>' +
              '  <td><button type="button" class="link-primary" data-open-company="' + escapeHtml(c['Company Name']) + '">' + escapeHtml(c['Company Name']) + '</button></td>' +
              '  <td style="max-width:280px" class="truncate" title="' + escapeHtml(c['Products'] || '') + '">' + escapeHtml(formatValue(c['Products'])) + '</td>' +
              '  <td style="white-space:nowrap;color:var(--text-secondary)">' + escapeHtml(extractLocationArea(c['Location'])) + '</td>' +
              '  <td class="font-mono">' + (isPresent(c['Revenue (INR Crore)']) ? escapeHtml(c['Revenue (INR Crore)']) : 'Not Available') + '</td>' +
              '  <td class="font-mono" style="white-space:nowrap;color:var(--text-secondary)">' + escapeHtml(formatValue(c['Revenue FY'])) + '</td>' +
              '  <td class="font-mono" style="white-space:nowrap">' + escapeHtml(classifyEmployee(c['Employee']).displayValue) + '</td>' +
              '  <td style="max-width:180px" class="truncate">' + escapeHtml(formatValue(c['CEO / MD'])) + '</td>' +
              '  <td class="font-mono" style="white-space:nowrap">' + escapeHtml(formatValue(splitMultiValues(c['Phone No.'])[0])) + '</td>' +
              '  <td class="font-mono" style="white-space:nowrap">' + escapeHtml(formatValue(splitMultiValues(c['Email ID'])[0])) + '</td>' +
              '  <td><button type="button" class="btn btn-navy btn-sm" data-open-company="' + escapeHtml(c['Company Name']) + '">View Profile</button></td>' +
              '</tr>'
            );
          })
          .join('') +
        '      </tbody>' +
        '    </table>' +
        '  </div>' +
        '</div>';
    }

    var locOpts = '<option value="all">All Locations</option>' +
      locations.map(function (l) { return '<option value="' + escapeHtml(l) + '"' + (d.locationFilter === l ? ' selected' : '') + '>' + escapeHtml(l) + '</option>'; }).join('');

    var html =
      '<div class="section-stack">' +
      '  <div class="card card-padded-sm" style="display:flex;flex-direction:column;gap:16px">' +
      '    <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px">' +
      '      <div>' +
      '        <h2 style="font-size:16px;font-weight:700">Company Directory</h2>' +
      '        <p style="font-size:12px;color:var(--text-secondary)">Showing <strong class="font-mono" style="color:var(--text-primary)">' + filtered.length + '</strong> of <span class="font-mono">' + companies.length + '</span> active companies</p>' +
      '      </div>' +
      '      <div class="segmented-toggle">' +
      '        <button type="button" class="segmented-btn' + (d.viewMode === 'cards' ? ' is-active' : '') + '" data-dir-mode="cards">' + icon('LayoutGrid', '') + '<span>Card View</span></button>' +
      '        <button type="button" class="segmented-btn' + (d.viewMode === 'table' ? ' is-active' : '') + '" data-dir-mode="table">' + icon('Table2', '') + '<span>Table View</span></button>' +
      '      </div>' +
      '    </div>' +
      '    <div class="directory-filters-grid">' +
      '      <input type="text" class="field-control" data-dir-filter="nameSearch" value="' + escapeHtml(d.nameSearch) + '" placeholder="Search company name..." />' +
      '      <input type="text" class="field-control" data-dir-filter="productSearch" value="' + escapeHtml(d.productSearch) + '" placeholder="Search product..." />' +
      '      <select class="field-control" data-dir-filter="locationFilter">' + locOpts + '</select>' +
      '      <select class="field-control" data-dir-filter="contactFilter">' +
      '        <option value="all"' + (d.contactFilter === 'all' ? ' selected' : '') + '>Contact: Any</option>' +
      '        <option value="email"' + (d.contactFilter === 'email' ? ' selected' : '') + '>Has Email</option>' +
      '        <option value="phone"' + (d.contactFilter === 'phone' ? ' selected' : '') + '>Has Phone</option>' +
      '        <option value="both"' + (d.contactFilter === 'both' ? ' selected' : '') + '>Has Both Email &amp; Phone</option>' +
      '      </select>' +
      '      <select class="field-control" data-dir-filter="revFilter">' +
      '        <option value="all"' + (d.revFilter === 'all' ? ' selected' : '') + '>Revenue: Any</option>' +
      '        <option value="available"' + (d.revFilter === 'available' ? ' selected' : '') + '>Revenue Available</option>' +
      '        <option value="missing"' + (d.revFilter === 'missing' ? ' selected' : '') + '>Revenue Missing</option>' +
      '      </select>' +
      '      <select class="field-control" data-dir-filter="empFilter">' +
      '        <option value="all"' + (d.empFilter === 'all' ? ' selected' : '') + '>Employees: Any</option>' +
      '        <option value="available"' + (d.empFilter === 'available' ? ' selected' : '') + '>Employee Info Available</option>' +
      '        <option value="missing"' + (d.empFilter === 'missing' ? ' selected' : '') + '>Employee Info Missing</option>' +
      '      </select>' +
      '      <select class="field-control" data-dir-filter="autoFilter">' +
      '        <option value="all"' + (d.autoFilter === 'all' ? ' selected' : '') + '>Automation: Any</option>' +
      '        <option value="documented"' + (d.autoFilter === 'documented' ? ' selected' : '') + '>Automation Documented</option>' +
      '        <option value="missing"' + (d.autoFilter === 'missing' ? ' selected' : '') + '>Undisclosed / N/A</option>' +
      '      </select>' +
      '      <select class="field-control" data-dir-filter="sortBy">' +
      '        <option value="name_asc"' + (d.sortBy === 'name_asc' ? ' selected' : '') + '>Name (A–Z)</option>' +
      '        <option value="name_desc"' + (d.sortBy === 'name_desc' ? ' selected' : '') + '>Name (Z–A)</option>' +
      '        <option value="rev_desc"' + (d.sortBy === 'rev_desc' ? ' selected' : '') + '>Numeric Revenue (High–Low)</option>' +
      '        <option value="emp_desc"' + (d.sortBy === 'emp_desc' ? ' selected' : '') + '>Exact Headcount (High–Low)</option>' +
      '      </select>' +
      '    </div>' +
      '  </div>' +
      '  <div id="directory-results-wrap">' + bodyHtml + '</div>' +
      '</div>';

    return { html: html, charts: [] };
  }

  /* ========================================================================
     Section 3: Advanced Data Explorer (32 Columns)
     ======================================================================== */
  function getExplorerFiltered(companies) {
    var ex = state.explorer;
    var minVal = ex.revMin.trim() !== '' ? Number(ex.revMin) : null;
    var maxVal = ex.revMax.trim() !== '' ? Number(ex.revMax) : null;

    var list = companies.filter(function (c) {
      if (ex.search.trim()) {
        var q = ex.search.trim().toLowerCase();
        var hay = COMPANY_COLUMNS.map(function (k) { return String(c[k] != null ? c[k] : ''); }).join(' ').toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      if (ex.deptFilter !== 'all') {
        var depts = String(c['Department'] || '').split(';').map(function (d) { return d.trim(); });
        if (depts.indexOf(ex.deptFilter) === -1) return false;
      }
      if (minVal !== null || maxVal !== null) {
        var num = parseNumericRevenue(c['Revenue (INR Crore)']);
        if (num === null) return false;
        if (minVal !== null && num < minVal) return false;
        if (maxVal !== null && num > maxVal) return false;
      }
      for (var col in ex.colFilters) {
        if (!Object.prototype.hasOwnProperty.call(ex.colFilters, col)) continue;
        var fq = ex.colFilters[col];
        if (!fq || !fq.trim()) continue;
        var val = String(c[col] != null ? c[col] : 'Not Available').toLowerCase();
        if (val.indexOf(fq.trim().toLowerCase()) === -1) return false;
      }
      return true;
    });

    list.sort(function (a, b) {
      var va = a[ex.sortCol];
      var vb = b[ex.sortCol];
      if (!isPresent(va) && !isPresent(vb)) return 0;
      if (!isPresent(va)) return 1;
      if (!isPresent(vb)) return -1;
      if (ex.sortCol === 'Revenue (INR Crore)' || ex.sortCol === 'Employee') {
        var na = typeof va === 'number' ? va : /^\d+(\.\d+)?$/.test(String(va)) ? Number(va) : null;
        var nb = typeof vb === 'number' ? vb : /^\d+(\.\d+)?$/.test(String(vb)) ? Number(vb) : null;
        if (na !== null && nb !== null) return ex.sortDir === 'asc' ? na - nb : nb - na;
      }
      var cmp = String(va).localeCompare(String(vb), undefined, { numeric: true });
      return ex.sortDir === 'asc' ? cmp : -cmp;
    });

    return list;
  }

  function renderExplorer(companies) {
    var ex = state.explorer;
    var allDeptsSet = new Set();
    companies.forEach(function (c) {
      if (isPresent(c['Department'])) {
        String(c['Department']).split(';').map(function (d) { return d.trim(); }).filter(Boolean).forEach(function (d) { allDeptsSet.add(d); });
      }
    });
    var allDepts = Array.from(allDeptsSet).sort();

    var filtered = getExplorerFiltered(companies);
    var totalPages = Math.max(1, Math.ceil(filtered.length / ex.pageSize));
    var safePage = Math.min(ex.page, totalPages);
    var paginated = filtered.slice((safePage - 1) * ex.pageSize, safePage * ex.pageSize);

    var orderedVisibleCols = COMPANY_COLUMNS.filter(function (c) { return ex.visibleCols.has(c); });

    var colMenuHtml = ex.colMenuOpen
      ? '<div class="col-menu-popover">' +
        '  <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:8px;margin-bottom:6px;border-bottom:1px solid var(--border-color)">' +
        '    <span style="font-size:12px;font-weight:600">Column Visibility</span>' +
        '    <button type="button" class="link-primary" style="font-size:11px" data-action="explorer-show-all-cols">Show All</button>' +
        '  </div>' +
        COMPANY_COLUMNS.map(function (col, idx) {
          return (
            '<label style="display:flex;align-items:center;gap:8px;font-size:12px;padding:4px 6px;cursor:pointer">' +
            '  <input type="checkbox" data-explorer-toggle-col="' + escapeHtml(col) + '"' + (ex.visibleCols.has(col) ? ' checked' : '') + (col === 'Company Name' ? ' disabled' : '') + ' />' +
            '  <span class="font-mono" style="font-size:10px;color:var(--text-secondary);width:20px">' + (idx + 1) + '.</span>' +
            '  <span class="truncate">' + escapeHtml(col) + '</span>' +
            '</label>'
          );
        }).join('') +
        '</div>'
      : '';

    var headCells = orderedVisibleCols
      .map(function (col, idx) {
        var isFrozen = col === 'Company Name';
        var sortIcon =
          ex.sortCol === col
            ? icon(ex.sortDir === 'asc' ? 'ArrowUp' : 'ArrowDown', '')
            : '';
        return (
          '<th class="' + (isFrozen ? 'frozen-col-head' : '') + '">' +
          '  <button type="button" data-explorer-sort="' + escapeHtml(col) + '" style="display:inline-flex;align-items:center;gap:6px;background:transparent;border:none;color:inherit;font:inherit;padding:0;white-space:nowrap">' +
          '    <span class="font-mono" style="font-size:10px;color:#94A3B8">' + (idx + 1) + '.</span>' +
          '    <span>' + escapeHtml(col) + '</span>' +
          sortIcon +
          '  </button>' +
          '</th>'
        );
      })
      .join('');

    var filterRowCells = orderedVisibleCols
      .map(function (col) {
        var isFrozen = col === 'Company Name';
        return (
          '<th class="' + (isFrozen ? 'frozen-col-filter' : '') + '">' +
          '  <input type="text" class="explorer-filter-input" data-explorer-col-filter="' + escapeHtml(col) + '" value="' + escapeHtml(ex.colFilters[col] || '') + '" placeholder="Filter..." />' +
          '</th>'
        );
      })
      .join('');

    var rowsHtml = paginated.length
      ? paginated
          .map(function (c) {
            var cells = orderedVisibleCols
              .map(function (col) {
                var val = c[col];
                if (col === 'Company Name') {
                  return (
                    '<td class="frozen-col-cell">' +
                    '  <button type="button" class="link-primary truncate" style="display:block;width:100%" data-open-company="' + escapeHtml(c['Company Name']) + '" title="' + escapeHtml(c['Company Name']) + '">' + escapeHtml(c['Company Name']) + '</button>' +
                    '</td>'
                  );
                }
                if (!isPresent(val)) {
                  return '<td style="color:var(--text-muted);white-space:nowrap">Not Available</td>';
                }
                var strVal = String(val);
                if (col === 'Email ID') {
                  return (
                    '<td class="cell-email-highlight" title="' + escapeHtml(strVal) + '">' +
                    '  <div style="display:flex;align-items:center;gap:6px"><span class="truncate" style="max-width:220px">' + escapeHtml(strVal) + '</span><button type="button" class="link-primary text-secondary" data-copy="' + escapeHtml(strVal) + '" data-copy-label="Email ID" title="Copy Email">' + icon('Copy', '') + '</button></div>' +
                    '</td>'
                  );
                }
                if (col === 'Phone No.') {
                  return (
                    '<td class="cell-phone-highlight" title="' + escapeHtml(strVal) + '">' +
                    '  <div style="display:flex;align-items:center;gap:6px"><span class="truncate" style="max-width:200px">' + escapeHtml(strVal) + '</span><button type="button" class="link-primary text-secondary" data-copy="' + escapeHtml(strVal) + '" data-copy-label="Phone number" title="Copy Phone">' + icon('Copy', '') + '</button></div>' +
                    '</td>'
                  );
                }
                if (col === 'Location') {
                  return (
                    '<td class="cell-location-highlight" title="' + escapeHtml(strVal) + '">' +
                    '  <div style="display:flex;align-items:center;justify-content:space-between;gap:6px"><span class="truncate">' + escapeHtml(strVal) + '</span><button type="button" class="link-primary text-secondary" data-copy="' + escapeHtml(strVal) + '" data-copy-label="Address" title="Copy Address">' + icon('Copy', '') + '</button></div>' +
                    '</td>'
                  );
                }
                if (URL_COLUMNS.has(col)) {
                  return (
                    '<td style="white-space:nowrap;max-width:220px">' +
                    '  <a href="' + escapeHtml(strVal) + '" target="_blank" rel="noopener noreferrer" class="link-primary" style="display:inline-flex;align-items:center;gap:4px;max-width:200px" title="' + escapeHtml(strVal) + '"><span class="truncate">' + escapeHtml(strVal.replace(/^https?:\/\/(www\.)?/, '')) + '</span>' + icon('ExternalLink', '') + '</a>' +
                    '</td>'
                  );
                }
                if (col === 'Source URL(s)') {
                  var urls = splitSourceUrls(strVal);
                  var links = urls.slice(0, 2).map(function (u, i) {
                    return '<a href="' + escapeHtml(u) + '" target="_blank" rel="noopener noreferrer" class="link-primary" style="display:inline-flex;align-items:center;gap:2px"><span>Link ' + (i + 1) + '</span>' + icon('ExternalLink', '') + '</a>';
                  }).join('');
                  return (
                    '<td style="white-space:nowrap" title="' + escapeHtml(strVal) + '">' +
                    '  <div style="display:flex;align-items:center;gap:8px">' + links + (urls.length > 2 ? '<span class="text-secondary">+' + (urls.length - 2) + ' more</span>' : '') + '</div>' +
                    '</td>'
                  );
                }
                var isNum = col === 'Revenue (INR Crore)' || col === 'Employee';
                return (
                  '<td class="' + (isNum ? 'font-mono' : '') + ' truncate" style="max-width:260px;' + (isNum ? 'text-align:right;font-weight:500' : '') + '" title="' + escapeHtml(strVal) + '">' +
                  escapeHtml(strVal) +
                  '</td>'
                );
              })
              .join('');
            return '<tr>' + cells + '</tr>';
          })
          .join('')
      : '<tr><td colspan="' + orderedVisibleCols.length + '" style="padding:40px;text-align:center;color:var(--text-secondary)">No records match the current Data Explorer filters.</td></tr>';

    var html =
      '<div class="section-stack">' +
      '  <div class="card card-padded-sm no-print" style="display:flex;flex-direction:column;gap:12px">' +
      '    <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px">' +
      '      <div>' +
      '        <h2 style="font-size:16px;font-weight:700">Advanced Data Explorer (' + COMPANY_COLUMNS.length + ' Columns)</h2>' +
      '        <p style="font-size:12px;color:var(--text-secondary)">Showing <strong class="font-mono" style="color:var(--text-primary)">' + filtered.length + '</strong> matching records · Frozen Company Name column · Click any cell URL or company name</p>' +
      '      </div>' +
      '      <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px">' +
      '        <div class="dropdown-wrap" id="explorer-col-wrap">' +
      '          <button type="button" class="btn btn-muted" data-action="explorer-toggle-col-menu">' + icon('Columns3', '') + '<span>Columns (' + orderedVisibleCols.length + '/' + COMPANY_COLUMNS.length + ')</span></button>' +
      colMenuHtml +
      '        </div>' +
      '        <button type="button" class="btn btn-success" data-action="explorer-export-xlsx">' + icon('FileSpreadsheet', '') + '<span>Export Excel</span></button>' +
      '        <button type="button" class="btn btn-primary" data-action="explorer-export-csv">' + icon('FileText', '') + '<span>Export CSV</span></button>' +
      '        <button type="button" class="btn" data-action="print-summary">' + icon('Printer', '') + '<span>Print</span></button>' +
      '        <button type="button" class="btn btn-muted" data-action="explorer-reset">' + icon('RotateCcw', '') + '<span>Reset</span></button>' +
      '      </div>' +
      '    </div>' +
      '    <div class="explorer-filter-grid">' +
      '      <div class="explorer-search-span" style="position:relative">' +
      icon('Search', 'search-box-icon') +
      '        <input type="text" class="field-control" style="padding-left:32px" data-explorer-filter="search" value="' + escapeHtml(ex.search) + '" placeholder="Search across all 32 columns..." />' +
      '      </div>' +
      '      <select class="field-control" data-explorer-filter="deptFilter">' +
      '        <option value="all">Department: All</option>' +
      allDepts.map(function (d) { return '<option value="' + escapeHtml(d) + '"' + (ex.deptFilter === d ? ' selected' : '') + '>' + escapeHtml(d) + '</option>'; }).join('') +
      '      </select>' +
      '      <input type="number" class="field-control font-mono" data-explorer-filter="revMin" value="' + escapeHtml(ex.revMin) + '" placeholder="Numeric Rev Min (Cr)" />' +
      '      <input type="number" class="field-control font-mono" data-explorer-filter="revMax" value="' + escapeHtml(ex.revMax) + '" placeholder="Numeric Rev Max (Cr)" />' +
      '    </div>' +
      '  </div>' +
      '  <div class="table-card">' +
      '    <div class="table-scroll-explorer">' +
      '      <table class="data-table explorer-table">' +
      '        <thead>' +
      '          <tr>' + headCells + '</tr>' +
      '          <tr class="explorer-filter-row no-print">' + filterRowCells + '</tr>' +
      '        </thead>' +
      '        <tbody id="explorer-tbody">' + rowsHtml + '</tbody>' +
      '      </table>' +
      '    </div>' +
      '    <div class="table-footer no-print">' +
      '      <div style="display:flex;align-items:center;gap:8px;color:var(--text-secondary)">' +
      '        <span>Rows per page:</span>' +
      '        <select class="field-control font-mono" style="width:auto;padding:4px 8px" data-explorer-page-size>' +
      [10, 25, 50, 100].map(function (n) { return '<option value="' + n + '"' + (ex.pageSize === n ? ' selected' : '') + '>' + n + '</option>'; }).join('') +
      '        </select>' +
      '        <span class="font-mono">Showing ' + (filtered.length === 0 ? 0 : (safePage - 1) * ex.pageSize + 1) + '–' + Math.min(safePage * ex.pageSize, filtered.length) + ' of ' + filtered.length + '</span>' +
      '      </div>' +
      '      <div style="display:flex;align-items:center;gap:6px">' +
      '        <button type="button" class="btn btn-sm" data-explorer-page="' + Math.max(1, safePage - 1) + '"' + (safePage <= 1 ? ' disabled' : '') + '>' + icon('ChevronLeft', '') + '</button>' +
      '        <span class="font-mono" style="padding:0 8px">Page ' + safePage + ' / ' + totalPages + '</span>' +
      '        <button type="button" class="btn btn-sm" data-explorer-page="' + Math.min(totalPages, safePage + 1) + '"' + (safePage >= totalPages ? ' disabled' : '') + '>' + icon('ChevronRight', '') + '</button>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '</div>';

    return { html: html, charts: [] };
  }

  /* ========================================================================
     Section 4: Contact Directory
     ======================================================================== */
  function getContactsFiltered(companies) {
    var ct = state.contacts;
    return companies.filter(function (c) {
      if (ct.onlyEmail && !isPresent(c['Email ID'])) return false;
      if (ct.onlyPhone && !isPresent(c['Phone No.'])) return false;
      if (ct.onlyWeb && !isPresent(c['Official Website'])) return false;
      if (ct.onlyCeo && !isPresent(c['CEO / MD'])) return false;
      if (ct.search.trim()) {
        var q = ct.search.trim().toLowerCase();
        var hay = [c['Company Name'], c['CEO / MD'], c['Department'], c['Email ID'], c['Phone No.'], c['Location']].join(' ').toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function renderContacts(companies) {
    var ct = state.contacts;
    var filtered = getContactsFiltered(companies);

    var rows = filtered.length
      ? filtered
          .map(function (c) {
            var emails = splitMultiValues(c['Email ID']);
            var phones = splitMultiValues(c['Phone No.']);
            var mapsUrl = c['Google Maps Listing Link'] || c['Google Maps Search (lookup only)'];
            return (
              '<tr>' +
              '  <td><button type="button" class="link-primary" data-open-company="' + escapeHtml(c['Company Name']) + '">' + escapeHtml(c['Company Name']) + '</button></td>' +
              '  <td style="max-width:180px">' + (isPresent(c['CEO / MD']) ? escapeHtml(c['CEO / MD']) : '<span class="text-muted">Not Available</span>') + '</td>' +
              '  <td style="max-width:180px;color:var(--text-secondary)">' + escapeHtml(formatValue(c['Department'])) + '</td>' +
              '  <td>' +
              (emails.length
                ? '<div style="display:flex;align-items:center;gap:6px;color:#1D4ED8" class="font-mono">' + icon('Mail', 'text-blue') + '<a href="mailto:' + escapeHtml(emails[0]) + '" style="text-decoration:underline">' + escapeHtml(c['Email ID']) + '</a><button type="button" class="link-primary text-secondary" data-copy="' + escapeHtml(c['Email ID']) + '" data-copy-label="Email address" title="Copy email">' + icon('Copy', '') + '</button></div>'
                : '<span style="color:#B45309;background:#FFFBEB;padding:2px 8px;border-radius:4px;font-size:11px">Email Missing</span>') +
              '  </td>' +
              '  <td>' +
              (phones.length
                ? '<div style="display:flex;align-items:center;gap:6px;color:#15803D;white-space:nowrap" class="font-mono">' + icon('Phone', 'text-green') + '<a href="tel:' + escapeHtml(sanitizeTel(phones[0])) + '" style="text-decoration:underline">' + escapeHtml(c['Phone No.']) + '</a><button type="button" class="link-primary text-secondary" data-copy="' + escapeHtml(c['Phone No.']) + '" data-copy-label="Phone number" title="Copy phone">' + icon('Copy', '') + '</button></div>'
                : '<span style="color:#B45309;background:#FFFBEB;padding:2px 8px;border-radius:4px;font-size:11px">Phone Missing</span>') +
              '  </td>' +
              '  <td style="max-width:260px">' +
              '    <div style="display:flex;align-items:flex-start;gap:6px">' +
              icon('MapPin', 'text-orange') +
              '      <div style="min-width:0">' +
              '        <div style="line-height:1.4">' + escapeHtml(formatValue(c['Location'])) + '</div>' +
              '        <div style="display:flex;align-items:center;gap:8px;margin-top:4px">' +
              (mapsUrl ? '<a href="' + escapeHtml(mapsUrl) + '" target="_blank" rel="noopener noreferrer" style="font-size:11px;color:var(--color-orange);display:inline-flex;align-items:center;gap:3px"><span>Maps</span>' + icon('ExternalLink', '') + '</a>' : '') +
              (isPresent(c['Location']) ? '<button type="button" class="link-primary text-secondary" style="font-size:11px;font-weight:400" data-copy="' + escapeHtml(c['Location']) + '" data-copy-label="Address">Copy</button>' : '') +
              '        </div>' +
              '      </div>' +
              '    </div>' +
              '  </td>' +
              '  <td style="white-space:nowrap">' +
              '    <div style="display:flex;align-items:center;gap:8px">' +
              (isPresent(c['Official Website']) ? '<a href="' + escapeHtml(c['Official Website']) + '" target="_blank" rel="noopener noreferrer" class="icon-action-btn icon-action-web" style="padding:4px 8px;gap:4px">' + icon('Globe', '') + '<span>Website</span></a>' : '<span class="text-muted">No Web</span>') +
              (isPresent(c['LinkedIn ID']) ? '<a href="' + escapeHtml(c['LinkedIn ID']) + '" target="_blank" rel="noopener noreferrer" class="icon-action-btn icon-action-email" style="padding:4px 8px;gap:4px">' + icon('Linkedin', '') + '<span>LinkedIn</span></a>' : '<span class="text-muted">No LI</span>') +
              '    </div>' +
              '  </td>' +
              '</tr>'
            );
          })
          .join('')
      : '<tr><td colspan="7" style="padding:40px;text-align:center;color:var(--text-secondary)">No companies match the active contact filters.</td></tr>';

    var html =
      '<div class="section-stack">' +
      '  <div class="card card-padded" style="display:flex;flex-direction:column;gap:16px">' +
      '    <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px">' +
      '      <div>' +
      '        <h2 style="font-size:16px;font-weight:700">Business Outreach Contact Directory</h2>' +
      '        <p style="font-size:12px;color:var(--text-secondary)">Focused outreach table showing <strong class="font-mono" style="color:var(--text-primary)">' + filtered.length + '</strong> organizations. Missing records are explicitly marked without fabrication.</p>' +
      '      </div>' +
      '      <button type="button" class="btn btn-success" data-action="contacts-export-xlsx">' + icon('FileSpreadsheet', '') + '<span>Export Contact List (.xlsx)</span></button>' +
      '    </div>' +
      '    <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px">' +
      '      <div style="position:relative;flex:1 1 220px">' +
      icon('Search', 'search-box-icon') +
      '        <input type="text" class="field-control" style="padding-left:32px;padding-top:8px;padding-bottom:8px" data-contacts-search value="' + escapeHtml(ct.search) + '" placeholder="Search company, CEO/MD, email, phone, or address..." />' +
      '      </div>' +
      '      <button type="button" class="btn ' + (ct.onlyEmail ? 'btn-primary' : 'btn-muted') + '" data-contacts-toggle="onlyEmail">' + icon('Mail', '') + '<span>Has Email</span></button>' +
      '      <button type="button" class="btn ' + (ct.onlyPhone ? 'btn-success' : 'btn-muted') + '" data-contacts-toggle="onlyPhone">' + icon('Phone', '') + '<span>Has Phone</span></button>' +
      '      <button type="button" class="btn ' + (ct.onlyWeb ? 'btn-teal' : 'btn-muted') + '" data-contacts-toggle="onlyWeb">' + icon('Globe', '') + '<span>Has Website</span></button>' +
      '      <button type="button" class="btn ' + (ct.onlyCeo ? 'btn-navy' : 'btn-muted') + '" data-contacts-toggle="onlyCeo"><span>Has CEO / MD</span></button>' +
      '    </div>' +
      '  </div>' +
      '  <div class="table-card">' +
      '    <div class="table-scroll">' +
      '      <table class="data-table">' +
      '        <thead><tr><th>Company Name</th><th>CEO / MD</th><th>Department</th><th>Email ID</th><th>Phone Number</th><th>Complete Address</th><th>Website &amp; LinkedIn</th></tr></thead>' +
      '        <tbody>' + rows + '</tbody>' +
      '      </table>' +
      '    </div>' +
      '  </div>' +
      '</div>';

    return { html: html, charts: [] };
  }

  /* ========================================================================
     Section 5: Geographic Analysis
     ======================================================================== */
  function renderGeographic(companies) {
    var g = state.geographic;
    var areaMap = new Map();
    var regMap = new Map();
    companies.forEach(function (c) {
      var area = extractLocationArea(c['Location']);
      areaMap.set(area, (areaMap.get(area) || 0) + 1);
      var reg = extractIndustrialRegion(c['Location']);
      regMap.set(reg, (regMap.get(reg) || 0) + 1);
    });
    var areaEntries = Array.from(areaMap.entries()).sort(function (a, b) { return b[1] - a[1]; });
    var regEntries = Array.from(regMap.entries()).sort(function (a, b) { return b[1] - a[1]; });

    var filtered = companies.filter(function (c) {
      if (g.selectedArea !== 'all' && extractLocationArea(c['Location']) !== g.selectedArea) return false;
      if (g.search.trim()) {
        var q = g.search.trim().toLowerCase();
        var hay = (c['Company Name'] + ' ' + (c['Location'] || '') + ' ' + (c['Maps Match Notes'] || '')).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    var rows = filtered.length
      ? filtered
          .map(function (c) {
            return (
              '<tr>' +
              '  <td><button type="button" class="link-primary" data-open-company="' + escapeHtml(c['Company Name']) + '">' + escapeHtml(c['Company Name']) + '</button></td>' +
              '  <td style="white-space:nowrap">' + escapeHtml(extractLocationArea(c['Location'])) + '</td>' +
              '  <td style="max-width:340px"><div style="display:flex;align-items:flex-start;gap:6px">' + icon('MapPin', 'text-orange') + '<span>' + escapeHtml(formatValue(c['Location'])) + '</span></div></td>' +
              '  <td style="color:var(--text-secondary)">' + escapeHtml(formatValue(c['Radius Verification'])) + '</td>' +
              '  <td style="color:var(--text-secondary);max-width:260px">' + escapeHtml(formatValue(c['Maps Match Notes'])) + '</td>' +
              '  <td style="white-space:nowrap">' +
              '    <div style="display:flex;align-items:center;gap:8px">' +
              (isPresent(c['Google Maps Listing Link'])
                ? '<a href="' + escapeHtml(c['Google Maps Listing Link']) + '" target="_blank" rel="noopener noreferrer" class="btn btn-orange btn-sm"><span>Listing</span>' + icon('ExternalLink', '') + '</a>'
                : isPresent(c['Google Maps Search (lookup only)'])
                ? '<a href="' + escapeHtml(c['Google Maps Search (lookup only)']) + '" target="_blank" rel="noopener noreferrer" class="btn btn-muted btn-sm"><span>Lookup Only</span>' + icon('ExternalLink', '') + '</a>'
                : '<span class="text-muted">Not Available</span>') +
              (isPresent(c['Location']) ? '<button type="button" class="link-primary text-secondary" data-copy="' + escapeHtml(c['Location']) + '" data-copy-label="Address" title="Copy address">' + icon('Copy', '') + '</button>' : '') +
              '    </div>' +
              '  </td>' +
              '</tr>'
            );
          })
          .join('')
      : '<tr><td colspan="6" style="padding:32px;text-align:center;color:var(--text-secondary)">No locations match the current geographic filters.</td></tr>';

    var html =
      '<div class="section-stack">' +
      '  <div class="notice-warning">' +
      icon('AlertTriangle', 'text-amber') +
      '    <div><strong>Radius &amp; Geolocation Disclosure: </strong>Exact distance from IMT Manesar (km) is uncalculated across all ' + companies.length + ' companies in this view. Companies are NOT represented as verified within a 30 km radius; no synthetic coordinates or fake map pins are rendered. All Google Maps links below reflect verified candidate Place IDs or lookup queries from the workbook.</div>' +
      '  </div>' +
      '  <div class="charts-grid-2">' +
      chartCardHtml('geo-area', 'Sector-Wise & Area Distribution', 'Companies grouped by recorded IMT Manesar sector or Gurugram industrial zone') +
      chartCardHtml('geo-region', 'Industrial Zone Classification', 'Primary IMT Manesar vs multi-plant Gurugram & Bilaspur sites') +
      '  </div>' +
      '  <div class="table-card">' +
      '    <div class="table-card-head">' +
      '      <div><h3 style="font-size:14px;font-weight:700">Recorded Addresses &amp; Google Maps Verification</h3><p style="font-size:12px;color:var(--text-secondary)">' + filtered.length + ' locations shown</p></div>' +
      '      <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px">' +
      '        <div style="position:relative;width:240px">' +
      icon('Search', 'search-box-icon') +
      '          <input type="text" class="field-control" style="padding-left:32px" data-geo-filter="search" value="' + escapeHtml(g.search) + '" placeholder="Search sector, plot, road..." />' +
      '        </div>' +
      '        <select class="field-control" style="width:auto" data-geo-filter="selectedArea">' +
      '          <option value="all">All Recorded Sectors / Areas</option>' +
      areaEntries.map(function (e) { return '<option value="' + escapeHtml(e[0]) + '"' + (g.selectedArea === e[0] ? ' selected' : '') + '>' + escapeHtml(e[0]) + ' (' + e[1] + ')</option>'; }).join('') +
      '        </select>' +
      '      </div>' +
      '    </div>' +
      '    <div class="table-scroll">' +
      '      <table class="data-table">' +
      '        <thead><tr><th>Company Name</th><th>Sector / Area</th><th>Recorded Address</th><th>Radius Status</th><th>Maps Match Notes</th><th>Google Maps</th></tr></thead>' +
      '        <tbody>' + rows + '</tbody>' +
      '      </table>' +
      '    </div>' +
      '  </div>' +
      '</div>';

    var charts = [
      {
        id: 'geo-area',
        config: {
          type: 'bar',
          data: {
            labels: areaEntries.map(function (e) { return e[0].replace('IMT Manesar — ', ''); }),
            datasets: [{ label: 'Companies', data: areaEntries.map(function (e) { return e[1]; }), backgroundColor: areaEntries.map(function (_, i) { return CHART_PALETTE[i % CHART_PALETTE.length]; }), borderRadius: 6 }],
          },
          options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { beginAtZero: true, ticks: { precision: 0 } } } },
        },
      },
      {
        id: 'geo-region',
        config: {
          type: 'doughnut',
          data: {
            labels: regEntries.map(function (e) { return e[0]; }),
            datasets: [{ data: regEntries.map(function (e) { return e[1]; }), backgroundColor: regEntries.map(function (_, i) { return CHART_PALETTE[i % CHART_PALETTE.length]; }), borderWidth: 0 }],
          },
          options: { responsive: true, maintainAspectRatio: false, cutout: '60%', plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 11 } } } } },
        },
      },
    ];

    return { html: html, charts: charts };
  }

  /* ========================================================================
     Section 6: Revenue Analysis
     ======================================================================== */
  function renderRevenue(companies) {
    var r = state.revenue;
    var fyOptions = Array.from(new Set(companies.filter(function (c) { return isPresent(c['Revenue FY']); }).map(function (c) { return String(c['Revenue FY']); }))).sort();
    var scopeOptions = Array.from(new Set(companies.filter(function (c) { return isPresent(c['Revenue Scope']); }).map(function (c) { return classifyRevenueScopeCategory(c['Revenue Scope']); }))).sort();

    var filteredRev = companies.filter(function (c) {
      if (!isPresent(c['Revenue (INR Crore)'])) return false;
      if (r.selectedFY !== 'all' && c['Revenue FY'] !== r.selectedFY) return false;
      if (r.selectedScope !== 'all' && classifyRevenueScopeCategory(c['Revenue Scope']) !== r.selectedScope) return false;
      return true;
    });

    var numericRecs = filteredRev
      .map(function (c) { return { company: c, value: parseNumericRevenue(c['Revenue (INR Crore)']) }; })
      .filter(function (x) { return x.value !== null; })
      .sort(function (a, b) { return b.value - a.value; });

    var qualifiedRecs = filteredRev.filter(function (c) {
      return parseNumericRevenue(c['Revenue (INR Crore)']) === null;
    });

    var chartRecs = numericRecs.filter(function (x) {
      return !(r.excludeMegaOem && x.value > 50000);
    });

    var availNum = 0, availQual = 0, availMiss = 0;
    companies.forEach(function (c) {
      if (!isPresent(c['Revenue (INR Crore)'])) availMiss++;
      else if (parseNumericRevenue(c['Revenue (INR Crore)']) !== null) availNum++;
      else availQual++;
    });

    var scopeCountMap = new Map();
    companies.filter(function (c) { return isPresent(c['Revenue (INR Crore)']); }).forEach(function (c) {
      var sc = classifyRevenueScopeCategory(c['Revenue Scope']);
      scopeCountMap.set(sc, (scopeCountMap.get(sc) || 0) + 1);
    });
    var scopeEntries = Array.from(scopeCountMap.entries()).sort(function (a, b) { return b[1] - a[1]; });

    var qualifiedHtml = qualifiedRecs.length
      ? '<div class="card card-padded-sm">' +
        '  <h3 style="font-size:12px;font-weight:600;margin-bottom:8px">Non-Numeric / Lower-Bound Claims (Excluded from Numeric Charts)</h3>' +
        qualifiedRecs.map(function (c) {
          return '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:10px;border-radius:8px;background:var(--bg-row-alt);border:1px solid var(--border-color);font-size:12px">' +
            '<button type="button" class="link-primary" data-open-company="' + escapeHtml(c['Company Name']) + '">' + escapeHtml(c['Company Name']) + '</button>' +
            '<span class="font-mono text-amber" style="font-weight:600">' + escapeHtml(c['Revenue (INR Crore)']) + ' Cr</span>' +
            '<span class="text-secondary">FY: ' + escapeHtml(formatValue(c['Revenue FY'])) + '</span>' +
            '<span class="text-secondary">' + escapeHtml(formatValue(c['Revenue Scope'])) + '</span>' +
            '</div>';
        }).join('') +
        '</div>'
      : '';

    var tableRows = filteredRev.length
      ? filteredRev.map(function (c) {
          return (
            '<tr>' +
            '  <td><button type="button" class="link-primary" data-open-company="' + escapeHtml(c['Company Name']) + '">' + escapeHtml(c['Company Name']) + '</button></td>' +
            '  <td class="font-mono" style="text-align:right;font-weight:600">' + escapeHtml(c['Revenue (INR Crore)']) + '</td>' +
            '  <td class="font-mono" style="white-space:nowrap">' + escapeHtml(formatValue(c['Revenue FY'])) + '</td>' +
            '  <td class="text-teal" style="font-weight:500;white-space:nowrap">' + escapeHtml(classifyRevenueScopeCategory(c['Revenue Scope'])) + '</td>' +
            '  <td class="text-secondary">' + escapeHtml(formatValue(c['Revenue Scope'])) + '</td>' +
            '</tr>'
          );
        }).join('')
      : '<tr><td colspan="5" style="padding:32px;text-align:center;color:var(--text-secondary)">No revenue records match the current filters.</td></tr>';

    var html =
      '<div class="section-stack">' +
      '  <div class="notice-warning">' +
      icon('AlertTriangle', 'text-amber') +
      '    <div><strong>Financial Comparability Notice: </strong>Reported figures span different reporting periods (FY 2022-23, FY 2023-24, FY 2024-25, FY 2025-26, and Calendar Year 2023) and accounting scopes (Standalone operations, Consolidated group provisional, Legal entity secondary filings, and Company net sales). Totals across incompatible scopes/years are deliberately NOT summed, and qualified lower bounds (e.g., &ldquo;221+&rdquo;) are excluded from numeric calculations.</div>' +
      '  </div>' +
      '  <div class="card card-padded-sm" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px">' +
      '    <div style="display:flex;align-items:center;gap:8px">' + icon('IndianRupee', 'text-green') + '<h2 style="font-size:14px;font-weight:700">Revenue Analysis (' + filteredRev.length + ' companies with recorded revenue)</h2></div>' +
      '    <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px">' +
      '      <select class="field-control" style="width:auto" data-rev-filter="selectedFY"><option value="all">All Reporting Periods</option>' +
      fyOptions.map(function (fy) { return '<option value="' + escapeHtml(fy) + '"' + (r.selectedFY === fy ? ' selected' : '') + '>' + escapeHtml(fy) + '</option>'; }).join('') +
      '      </select>' +
      '      <select class="field-control" style="width:auto" data-rev-filter="selectedScope"><option value="all">All Revenue Scopes</option>' +
      scopeOptions.map(function (sc) { return '<option value="' + escapeHtml(sc) + '"' + (r.selectedScope === sc ? ' selected' : '') + '>' + escapeHtml(sc) + '</option>'; }).join('') +
      '      </select>' +
      '      <label class="field-control" style="width:auto;display:inline-flex;align-items:center;gap:6px;cursor:pointer">' +
      '        <input type="checkbox" data-rev-outlier' + (r.excludeMegaOem ? ' checked' : '') + ' />' +
      '        <span>Exclude &gt;50,000 Cr scale outlier in bar chart</span>' +
      '      </label>' +
      '    </div>' +
      '  </div>' +
      '  <div class="charts-grid-2">' +
      chartCardHtml('rev-avail', 'Revenue Data Availability', 'Numeric records vs qualified claims vs unavailable') +
      chartCardHtml('rev-scope', 'Revenue Reporting Scope Breakdown', 'Distribution across accounting & entity scopes') +
      '  </div>' +
      chartCardHtml('rev-compare', 'Company Revenue Comparison (INR Crore)', 'Color-coded by scope · Use Financial Year and Scope filters above for like-for-like comparison', 'h-96') +
      qualifiedHtml +
      '  <div class="table-card">' +
      '    <div class="table-card-head"><h3 style="font-size:14px;font-weight:700">Company-Wise Revenue &amp; Scope Details</h3></div>' +
      '    <div class="table-scroll">' +
      '      <table class="data-table">' +
      '        <thead><tr><th>Company Name</th><th style="text-align:right">Revenue (INR Cr)</th><th>Reporting Period (FY)</th><th>Scope Category</th><th>Exact Recorded Revenue Scope</th></tr></thead>' +
      '        <tbody>' + tableRows + '</tbody>' +
      '      </table>' +
      '    </div>' +
      '  </div>' +
      '</div>';

    var charts = [
      {
        id: 'rev-avail',
        config: {
          type: 'doughnut',
          data: { labels: ['Numeric Reported', 'Lower-Bound / Qualified', 'Not Available'], datasets: [{ data: [availNum, availQual, availMiss], backgroundColor: ['#16A34A', '#D97706', '#CBD5E1'], borderWidth: 0 }] },
          options: { responsive: true, maintainAspectRatio: false, cutout: '62%', plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 11 } } } } },
        },
      },
      {
        id: 'rev-scope',
        config: {
          type: 'bar',
          data: { labels: scopeEntries.map(function (e) { return e[0]; }), datasets: [{ label: 'Companies', data: scopeEntries.map(function (e) { return e[1]; }), backgroundColor: scopeEntries.map(function (_, i) { return CHART_PALETTE[i % CHART_PALETTE.length]; }), borderRadius: 6 }] },
          options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { beginAtZero: true, ticks: { precision: 0 } } } },
        },
      },
      {
        id: 'rev-compare',
        config: {
          type: 'bar',
          data: {
            labels: chartRecs.map(function (x) { return x.company['Company Name'] + ' (' + (x.company['Revenue FY'] || 'N/A') + ')'; }),
            datasets: [{
              label: 'Reported Revenue (INR Crore — see Scope column)',
              data: chartRecs.map(function (x) { return x.value; }),
              backgroundColor: chartRecs.map(function (x) {
                var sc = classifyRevenueScopeCategory(x.company['Revenue Scope']);
                if (sc.indexOf('Consolidated') !== -1) return '#7C3AED';
                if (sc.indexOf('Standalone') !== -1) return '#2563EB';
                if (sc.indexOf('Operating') !== -1) return '#0D9488';
                if (sc.indexOf('Net Sales') !== -1) return '#16A34A';
                return '#EA580C';
              }),
              borderRadius: 6,
            }],
          },
          options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { beginAtZero: true, title: { display: true, text: 'INR Crore (Different Reporting Scopes & FYs)' } }, y: { ticks: { font: { size: 11 } } } } },
        },
      },
    ];

    return { html: html, charts: charts };
  }

  /* ========================================================================
     Section 7: Employee Analysis
     ======================================================================== */
  function renderEmployees(companies) {
    var em = state.employees;
    var exact = 0, range = 0, lowerBound = 0, approx = 0, unavailable = 0;
    var bucketMap = new Map();
    var exactRecs = [];

    companies.forEach(function (c) {
      var info = classifyEmployee(c['Employee']);
      if (info.kind === 'exact') {
        exact++;
        if (info.numericValue !== null) exactRecs.push({ company: c, info: info });
      } else if (info.kind === 'range') range++;
      else if (info.kind === 'lower_bound') lowerBound++;
      else if (info.kind === 'approximate') approx++;
      else unavailable++;

      if (info.sizeBucket !== 'Not Available') {
        bucketMap.set(info.sizeBucket, (bucketMap.get(info.sizeBucket) || 0) + 1);
      }
    });

    exactRecs.sort(function (a, b) { return b.info.numericValue - a.info.numericValue; });
    var bucketEntries = Array.from(bucketMap.entries()).sort(function (a, b) { return b[1] - a[1]; });

    var filtered = companies.filter(function (c) {
      if (em.kindFilter === 'all') return true;
      return classifyEmployee(c['Employee']).kind === em.kindFilter;
    });

    var filterBtns = [
      ['all', 'All'],
      ['exact', 'Exact Count'],
      ['range', 'LinkedIn Range'],
      ['lower_bound', 'Lower Bound'],
      ['approximate', 'Approximate'],
      ['unavailable', 'Not Available'],
    ].map(function (pair) {
      return '<button type="button" class="btn btn-sm ' + (em.kindFilter === pair[0] ? 'btn-primary' : 'btn-muted') + '" data-emp-filter="' + pair[0] + '">' + pair[1] + '</button>';
    }).join('');

    var rows = filtered.length
      ? filtered.map(function (c) {
          var info = classifyEmployee(c['Employee']);
          var kindLabel = info.kind === 'exact' ? 'Exact Numeric' : info.kind === 'range' ? 'Range' : info.kind === 'lower_bound' ? 'Lower Bound' : info.kind === 'approximate' ? 'Approximate' : 'Not Available';
          return (
            '<tr>' +
            '  <td><button type="button" class="link-primary" data-open-company="' + escapeHtml(c['Company Name']) + '">' + escapeHtml(c['Company Name']) + '</button></td>' +
            '  <td class="font-mono" style="font-weight:600">' + escapeHtml(info.displayValue) + '</td>' +
            '  <td class="text-purple" style="font-weight:500;white-space:nowrap">' + kindLabel + '</td>' +
            '  <td class="text-secondary">' + escapeHtml(formatValue(c['Employee Scope'])) + '</td>' +
            '</tr>'
          );
        }).join('')
      : '<tr><td colspan="4" style="padding:32px;text-align:center;color:var(--text-secondary)">No employee records match the selected filter.</td></tr>';

    var html =
      '<div class="section-stack">' +
      '  <div class="notice-card">' +
      '    <div style="display:flex;align-items:flex-start;gap:12px">' +
      icon('Info', 'text-blue') +
      '      <div style="font-size:12px;color:var(--text-secondary);line-height:1.6"><strong style="color:var(--text-primary)">Workforce Scope Integrity: </strong>Exact numeric headcounts (EPFO/PF records, state directory industrial unit snapshots, and BRSR/annual reports) are separated from LinkedIn company-size ranges (e.g., 51–200) and lower bounds (e.g., 200+, 2000+). Ranges are never converted into arbitrary exact numbers.</div>' +
      '    </div>' +
      '  </div>' +
      '  <div class="charts-grid-2">' +
      chartCardHtml('emp-avail', 'Workforce Data Type Breakdown', 'Distinguishes exact records from LinkedIn size ranges and lower bounds') +
      chartCardHtml('emp-buckets', 'Company Size Buckets (Recorded Data)', 'Includes exact counts bucketed into ranges alongside reported size ranges') +
      '  </div>' +
      chartCardHtml('emp-exact', 'Exact Numeric Workforce Records (PF / State Directory / Filing)', 'Only companies with exact numeric figures are plotted; ranges and lower bounds are tabulated below', 'h-80') +
      '  <div class="table-card">' +
      '    <div class="table-card-head">' +
      '      <div style="display:flex;align-items:center;gap:8px">' + icon('Users', 'text-purple') + '<h3 style="font-size:14px;font-weight:700">Company-Wise Employee &amp; Scope Directory (' + filtered.length + ')</h3></div>' +
      '      <div style="display:flex;flex-wrap:wrap;gap:6px">' + filterBtns + '</div>' +
      '    </div>' +
      '    <div class="table-scroll">' +
      '      <table class="data-table">' +
      '        <thead><tr><th>Company Name</th><th>Employee Value</th><th>Record Type</th><th>Employee Scope</th></tr></thead>' +
      '        <tbody>' + rows + '</tbody>' +
      '      </table>' +
      '    </div>' +
      '  </div>' +
      '</div>';

    var charts = [
      {
        id: 'emp-avail',
        config: {
          type: 'doughnut',
          data: {
            labels: ['Exact Headcount / PF / Directory', 'LinkedIn Size Range', 'Lower Bound (e.g. 200+)', 'Approximate Count', 'Not Available'],
            datasets: [{ data: [exact, range, lowerBound, approx, unavailable], backgroundColor: ['#2563EB', '#7C3AED', '#0D9488', '#EA580C', '#CBD5E1'], borderWidth: 0 }],
          },
          options: { responsive: true, maintainAspectRatio: false, cutout: '60%', plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 11 } } } } },
        },
      },
      {
        id: 'emp-buckets',
        config: {
          type: 'bar',
          data: { labels: bucketEntries.map(function (e) { return e[0]; }), datasets: [{ label: 'Companies', data: bucketEntries.map(function (e) { return e[1]; }), backgroundColor: bucketEntries.map(function (_, i) { return CHART_PALETTE[i % CHART_PALETTE.length]; }), borderRadius: 6 }] },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } },
        },
      },
      {
        id: 'emp-exact',
        config: {
          type: 'bar',
          data: { labels: exactRecs.map(function (r) { return r.company['Company Name']; }), datasets: [{ label: 'Recorded Exact / Snapshot Count', data: exactRecs.map(function (r) { return r.info.numericValue; }), backgroundColor: '#2563EB', borderRadius: 6 }] },
          options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { beginAtZero: true }, y: { ticks: { font: { size: 11 } } } } },
        },
      },
    ];

    return { html: html, charts: charts };
  }

  /* ========================================================================
     Section 8: Automation Analysis
     ======================================================================== */
  function renderAutomation(companies) {
    var au = state.automation;
    var counts = new Map([
      ['Process / Equipment-Specific Automation', 0],
      ['Fully Automatic Claimed (Source-Reported)', 0],
      ['Group Initiative / Scope Undisclosed', 0],
      ['Not Available / Undisclosed', 0],
    ]);
    companies.forEach(function (c) {
      var cat = classifyAutomation(c['Automation or Non Automation']);
      counts.set(cat, (counts.get(cat) || 0) + 1);
    });

    var filtered = companies.filter(function (c) {
      if (au.selectedCategory === 'all') return true;
      return classifyAutomation(c['Automation or Non Automation']) === au.selectedCategory;
    });

    var btns = [
      ['all', 'All'],
      ['Process / Equipment-Specific Automation', 'Process / Equipment Specific'],
      ['Fully Automatic Claimed (Source-Reported)', 'Fully Automatic Claimed'],
      ['Group Initiative / Scope Undisclosed', 'Group Initiative'],
      ['Not Available / Undisclosed', 'Undisclosed / N/A'],
    ].map(function (pair) {
      return '<button type="button" class="btn btn-sm ' + (au.selectedCategory === pair[0] ? 'btn-teal' : 'btn-muted') + '" data-auto-filter="' + escapeHtml(pair[0]) + '">' + pair[1] + '</button>';
    }).join('');

    var rows = filtered.length
      ? filtered.map(function (c) {
          var cat = classifyAutomation(c['Automation or Non Automation']);
          return (
            '<tr>' +
            '  <td><button type="button" class="link-primary" data-open-company="' + escapeHtml(c['Company Name']) + '">' + escapeHtml(c['Company Name']) + '</button></td>' +
            '  <td class="text-teal" style="font-weight:500;white-space:nowrap">' + escapeHtml(cat) + '</td>' +
            '  <td>' + escapeHtml(formatValue(c['Automation or Non Automation'], 'Not Available / Undisclosed')) + '</td>' +
            '  <td class="text-secondary" style="max-width:300px">' + escapeHtml(formatValue(c['Source Notes'])) + '</td>' +
            '</tr>'
          );
        }).join('')
      : '<tr><td colspan="4" style="padding:32px;text-align:center;color:var(--text-secondary)">No companies match the selected automation category.</td></tr>';

    var html =
      '<div class="section-stack">' +
      '  <div class="notice-warning">' +
      icon('AlertTriangle', 'text-amber') +
      '    <div><strong>Automation Classification Rule: </strong>Missing automation records are explicitly labeled as &ldquo;Not Available / Undisclosed&rdquo; and are never treated as non-automated. Evidence of CNC/VMC centers, EDM, or specific robotic welding/deburring cells is classified strictly as process- or equipment-specific rather than full-factory automation.</div>' +
      '  </div>' +
      '  <div class="charts-grid-2">' +
      chartCardHtml('auto-doughnut', 'Automation Documentation Breakdown', 'Strict separation of process-level facts vs undisclosed site-wide automation') +
      chartCardHtml('auto-bar', 'Companies by Automation Evidence Category', 'Derived solely from documented Automation or Non Automation fields') +
      '  </div>' +
      '  <div class="table-card">' +
      '    <div class="table-card-head">' +
      '      <div style="display:flex;align-items:center;gap:8px">' + icon('Cpu', 'text-teal') + '<h3 style="font-size:14px;font-weight:700">Automation Evidence Register (' + filtered.length + ')</h3></div>' +
      '      <div style="display:flex;flex-wrap:wrap;gap:6px">' + btns + '</div>' +
      '    </div>' +
      '    <div class="table-scroll">' +
      '      <table class="data-table">' +
      '        <thead><tr><th>Company Name</th><th>Classification</th><th>Documented Automation Evidence</th><th>Source Notes</th></tr></thead>' +
      '        <tbody>' + rows + '</tbody>' +
      '      </table>' +
      '    </div>' +
      '  </div>' +
      '</div>';

    var vals = [
      counts.get('Process / Equipment-Specific Automation'),
      counts.get('Fully Automatic Claimed (Source-Reported)'),
      counts.get('Group Initiative / Scope Undisclosed'),
      counts.get('Not Available / Undisclosed'),
    ];

    var charts = [
      {
        id: 'auto-doughnut',
        config: {
          type: 'doughnut',
          data: { labels: ['Process / Equipment-Specific', 'Fully Automatic Claimed (Source)', 'Group Initiative / Undisclosed Scope', 'Not Available / Undisclosed'], datasets: [{ data: vals, backgroundColor: ['#0D9488', '#16A34A', '#EA580C', '#CBD5E1'], borderWidth: 0 }] },
          options: { responsive: true, maintainAspectRatio: false, cutout: '62%', plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 11 } } } } },
        },
      },
      {
        id: 'auto-bar',
        config: {
          type: 'bar',
          data: { labels: ['Process-Specific', 'Full Plant Claimed', 'Group Initiative', 'Not Available'], datasets: [{ label: 'Companies', data: vals, backgroundColor: ['#0D9488', '#16A34A', '#EA580C', '#94A3B8'], borderRadius: 6 }] },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } },
        },
      },
    ];

    return { html: html, charts: charts };
  }

  /* ========================================================================
     Section 9: Products & Customers
     ======================================================================== */
  function renderProducts(companies) {
    var pr = state.products;
    var catMap = new Map();
    var withCust = 0;
    var custMap = new Map();

    companies.forEach(function (c) {
      var cat = classifyProductCategory(c['Products']);
      catMap.set(cat, (catMap.get(cat) || 0) + 1);
      if (isPresent(c['Customers'])) withCust++;
      splitMultiValues(c['Customers']).forEach(function (raw) {
        var clean = raw.replace(/\(.*?\)/g, '').trim();
        if (!clean) return;
        var norm = /maruti/i.test(clean)
          ? 'Maruti Suzuki'
          : /mahindra/i.test(clean)
          ? 'Mahindra & Mahindra'
          : /suzuki/i.test(clean)
          ? 'Suzuki / Suzuki Motor'
          : /tata/i.test(clean)
          ? 'Tata Motors'
          : /honda/i.test(clean)
          ? 'Honda'
          : /daimler/i.test(clean)
          ? 'Daimler'
          : /motherson/i.test(clean)
          ? 'Motherson'
          : /tenneco/i.test(clean)
          ? 'Tenneco'
          : clean;
        custMap.set(norm, (custMap.get(norm) || 0) + 1);
      });
    });

    var catEntries = Array.from(catMap.entries()).sort(function (a, b) { return b[1] - a[1]; });
    var topCust = Array.from(custMap.entries()).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 12);

    var filtered = companies.filter(function (c) {
      if (pr.selectedCat !== 'all' && classifyProductCategory(c['Products']) !== pr.selectedCat) return false;
      if (pr.onlyWithCustomers && !isPresent(c['Customers'])) return false;
      if (pr.search.trim()) {
        var q = pr.search.trim().toLowerCase();
        var hay = (c['Company Name'] + ' ' + (c['Products'] || '') + ' ' + (c['Customers'] || '')).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    var rows = filtered.length
      ? filtered.map(function (c) {
          return (
            '<tr>' +
            '  <td><button type="button" class="link-primary" data-open-company="' + escapeHtml(c['Company Name']) + '">' + escapeHtml(c['Company Name']) + '</button></td>' +
            '  <td class="text-teal" style="font-weight:500;white-space:nowrap">' + escapeHtml(classifyProductCategory(c['Products'])) + '</td>' +
            '  <td style="max-width:420px">' + escapeHtml(formatValue(c['Products'])) + '</td>' +
            '  <td style="max-width:340px">' + (isPresent(c['Customers']) ? escapeHtml(c['Customers']) : '<span class="text-muted">Not Available</span>') + '</td>' +
            '</tr>'
          );
        }).join('')
      : '<tr><td colspan="4" style="padding:32px;text-align:center;color:var(--text-secondary)">No products or customers match the active filters.</td></tr>';

    var html =
      '<div class="section-stack">' +
      '  <div class="charts-grid-2-1">' +
      chartCardHtml('prod-cats', 'Product Category Distribution', 'Derived strictly from recorded Products text') +
      chartCardHtml('prod-cust-avail', 'Customer Disclosure Availability', 'Publicly documented client lists vs undisclosed') +
      '  </div>' +
      (topCust.length > 0 ? chartCardHtml('prod-top-cust', 'Most Frequently Recorded Customers', 'Count of companies explicitly listing each customer in source records (no inferred relationships)', 'h-64') : '') +
      '  <div class="table-card">' +
      '    <div class="table-card-head">' +
      '      <div style="display:flex;align-items:center;gap:8px">' + icon('PackageCheck', 'text-blue') + '<h3 style="font-size:14px;font-weight:700">Products &amp; Recorded Customer Relationships (' + filtered.length + ')</h3></div>' +
      '      <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px">' +
      '        <div style="position:relative;width:240px">' +
      icon('Search', 'search-box-icon') +
      '          <input type="text" class="field-control" style="padding-left:32px" data-prod-filter="search" value="' + escapeHtml(pr.search) + '" placeholder="Search products or customers..." />' +
      '        </div>' +
      '        <select class="field-control" style="width:auto" data-prod-filter="selectedCat">' +
      '          <option value="all">All Categories</option>' +
      catEntries.map(function (e) { return '<option value="' + escapeHtml(e[0]) + '"' + (pr.selectedCat === e[0] ? ' selected' : '') + '>' + escapeHtml(e[0]) + ' (' + e[1] + ')</option>'; }).join('') +
      '        </select>' +
      '        <button type="button" class="btn ' + (pr.onlyWithCustomers ? 'btn-success' : 'btn-muted') + '" data-prod-toggle-cust>Only Recorded Customers</button>' +
      '      </div>' +
      '    </div>' +
      '    <div class="table-scroll">' +
      '      <table class="data-table">' +
      '        <thead><tr><th>Company Name</th><th>Category</th><th>Recorded Products</th><th>Recorded Customers</th></tr></thead>' +
      '        <tbody>' + rows + '</tbody>' +
      '      </table>' +
      '    </div>' +
      '  </div>' +
      '</div>';

    var charts = [
      {
        id: 'prod-cats',
        config: {
          type: 'bar',
          data: { labels: catEntries.map(function (e) { return e[0]; }), datasets: [{ label: 'Companies', data: catEntries.map(function (e) { return e[1]; }), backgroundColor: catEntries.map(function (_, i) { return CHART_PALETTE[i % CHART_PALETTE.length]; }), borderRadius: 6 }] },
          options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { beginAtZero: true, ticks: { precision: 0 } } } },
        },
      },
      {
        id: 'prod-cust-avail',
        config: {
          type: 'doughnut',
          data: { labels: ['Customers Recorded', 'Customers Not Disclosed'], datasets: [{ data: [withCust, companies.length - withCust], backgroundColor: ['#16A34A', '#CBD5E1'], borderWidth: 0 }] },
          options: { responsive: true, maintainAspectRatio: false, cutout: '62%', plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 11 } } } } },
        },
      },
    ];

    if (topCust.length > 0) {
      charts.push({
        id: 'prod-top-cust',
        config: {
          type: 'bar',
          data: { labels: topCust.map(function (e) { return e[0]; }), datasets: [{ label: 'Recorded Supplier Mentions', data: topCust.map(function (e) { return e[1]; }), backgroundColor: '#0D9488', borderRadius: 6 }] },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } },
        },
      });
    }

    return { html: html, charts: charts };
  }

  /* ========================================================================
     Section 10: Digital Presence
     ======================================================================== */
  function renderDigital(companies) {
    var dg = state.digital;
    var websites = 0, liCompany = 0, liGroup = 0, igCompany = 0, igGroup = 0;

    companies.forEach(function (c) {
      if (isPresent(c['Official Website'])) websites++;
      var liSc = classifyLinkedInScope(c['LinkedIn ID'], state.evidence, c['Company Name']);
      if (liSc === 'Company-Specific') liCompany++;
      else if (liSc === 'Shared Group Profile') liGroup++;
      var igSc = classifyInstagramScope(c['Instagram Page'], c['Instagram Scope / Verification']);
      if (igSc === 'Company-Specific') igCompany++;
      else if (igSc === 'Parent / Group Account') igGroup++;
    });

    var filtered = companies.filter(function (c) {
      if (dg.channelFilter === 'website') return isPresent(c['Official Website']);
      if (dg.channelFilter === 'linkedin') return isPresent(c['LinkedIn ID']);
      if (dg.channelFilter === 'instagram') return isPresent(c['Instagram Page']);
      return true;
    });

    var rows = filtered.length
      ? filtered.map(function (c) {
          var liScope = classifyLinkedInScope(c['LinkedIn ID'], state.evidence, c['Company Name']);
          var igScope = classifyInstagramScope(c['Instagram Page'], c['Instagram Scope / Verification']);
          return (
            '<tr>' +
            '  <td><button type="button" class="link-primary" data-open-company="' + escapeHtml(c['Company Name']) + '">' + escapeHtml(c['Company Name']) + '</button></td>' +
            '  <td>' + (isPresent(c['Official Website']) ? '<a href="' + escapeHtml(c['Official Website']) + '" target="_blank" rel="noopener noreferrer" class="text-teal" style="display:inline-flex;align-items:center;gap:4px;word-break:break-all">' + escapeHtml(c['Official Website'].replace(/^https?:\/\/(www\.)?/, '')) + icon('ExternalLink', '') + '</a>' : '<span class="text-muted">Not Available</span>') + '</td>' +
            '  <td class="text-secondary" style="max-width:260px">' + escapeHtml(formatValue(c['Website Verification'])) + '</td>' +
            '  <td>' + (isPresent(c['LinkedIn ID']) ? '<a href="' + escapeHtml(c['LinkedIn ID']) + '" target="_blank" rel="noopener noreferrer" class="text-blue" style="display:inline-flex;align-items:center;gap:4px">Open Profile ' + icon('ExternalLink', '') + '</a><div style="font-size:11px;margin-top:2px;color:' + (liScope === 'Shared Group Profile' ? 'var(--color-warning)' : 'var(--color-success)') + '">' + liScope + '</div>' : '<span class="text-muted">Not Available</span>') + '</td>' +
            '  <td style="max-width:280px">' + (isPresent(c['Instagram Page']) ? '<a href="' + escapeHtml(c['Instagram Page']) + '" target="_blank" rel="noopener noreferrer" style="color:var(--color-instagram);display:inline-flex;align-items:center;gap:4px">Open Instagram ' + icon('ExternalLink', '') + '</a><div style="font-size:11px;margin-top:2px;color:' + (igScope === 'Parent / Group Account' ? 'var(--color-warning)' : 'var(--color-success)') + '">' + igScope + ' — ' + escapeHtml(formatValue(c['Instagram Scope / Verification'])) + '</div>' : '<span class="text-secondary" style="font-size:11px">' + escapeHtml(formatValue(c['Instagram Scope / Verification'], 'Not Available')) + '</span>') + '</td>' +
            '</tr>'
          );
        }).join('')
      : '<tr><td colspan="5" style="padding:32px;text-align:center;color:var(--text-secondary)">No companies match the selected digital channel filter.</td></tr>';

    var btns = [['all', 'All'], ['website', 'Has Website'], ['linkedin', 'Has LinkedIn'], ['instagram', 'Has Instagram']].map(function (pair) {
      return '<button type="button" class="btn btn-sm ' + (dg.channelFilter === pair[0] ? 'btn-primary' : 'btn-muted') + '" data-digital-filter="' + pair[0] + '">' + pair[1] + '</button>';
    }).join('');

    var html =
      '<div class="section-stack">' +
      '  <div class="kpi-grid-3">' +
      '    <div class="kpi-card"><div><div class="kpi-label">Official Websites</div><div class="kpi-value">' + websites + ' / ' + companies.length + '</div></div><div class="kpi-icon-box bg-teal-soft">' + icon('Globe', 'text-teal') + '</div></div>' +
      '    <div class="kpi-card"><div><div class="kpi-label">LinkedIn Profiles</div><div class="kpi-value">' + (liCompany + liGroup) + ' / ' + companies.length + '</div><div class="kpi-sub">' + liCompany + ' company · ' + liGroup + ' shared group</div></div><div class="kpi-icon-box bg-blue-soft">' + icon('Linkedin', 'text-blue') + '</div></div>' +
      '    <div class="kpi-card"><div><div class="kpi-label">Instagram Profiles</div><div class="kpi-value">' + (igCompany + igGroup) + ' / ' + companies.length + '</div><div class="kpi-sub">' + igCompany + ' company · ' + igGroup + ' parent/group</div></div><div class="kpi-icon-box bg-orange-soft">' + icon('Instagram', 'text-orange') + '</div></div>' +
      '  </div>' +
      chartCardHtml('dig-scope', 'Digital Presence by Ownership Scope', 'Explicitly distinguishes company-specific accounts from parent-group or shared-group profiles', 'h-64') +
      '  <div class="table-card">' +
      '    <div class="table-card-head"><h3 style="font-size:14px;font-weight:700">Digital Channels &amp; Account Verification (' + filtered.length + ')</h3><div style="display:flex;flex-wrap:wrap;gap:6px">' + btns + '</div></div>' +
      '    <div class="table-scroll">' +
      '      <table class="data-table">' +
      '        <thead><tr><th>Company Name</th><th>Official Website</th><th>Website Verification</th><th>LinkedIn Profile &amp; Scope</th><th>Instagram Page &amp; Scope</th></tr></thead>' +
      '        <tbody>' + rows + '</tbody>' +
      '      </table>' +
      '    </div>' +
      '  </div>' +
      '</div>';

    var charts = [
      {
        id: 'dig-scope',
        config: {
          type: 'bar',
          data: {
            labels: ['Official Website', 'LinkedIn Profile', 'Instagram Page'],
            datasets: [
              { label: 'Company-Specific', data: [websites, liCompany, igCompany], backgroundColor: '#0D9488', borderRadius: 4 },
              { label: 'Parent / Shared Group Account', data: [0, liGroup, igGroup], backgroundColor: '#D97706', borderRadius: 4 },
              { label: 'Not Available', data: [companies.length - websites, companies.length - liCompany - liGroup, companies.length - igCompany - igGroup], backgroundColor: '#E2E8F0', borderRadius: 4 },
            ],
          },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 11 } } } }, scales: { x: { stacked: true }, y: { stacked: true, beginAtZero: true, ticks: { precision: 0 } } } },
        },
      },
    ];

    return { html: html, charts: charts };
  }

  /* ========================================================================
     Section 11: Data Quality Dashboard
     ======================================================================== */
  function renderQuality(companies) {
    var q = state.quality;
    var quality = computeCompleteness(companies);

    function calcDomain(cols) {
      var total = companies.length * cols.length;
      if (total === 0) return 0;
      var filled = 0;
      companies.forEach(function (c) {
        cols.forEach(function (col) { if (isPresent(c[col])) filled++; });
      });
      return Math.round((filled / total) * 1000) / 10;
    }

    var domains = [
      { label: 'Required Core Fields (Name, Products, Location)', pct: calcDomain(['Company Name', 'Products', 'Location']), color: '#16A34A' },
      { label: 'Contact Information (Email, Phone, Website)', pct: calcDomain(['Email ID', 'Phone No.', 'Official Website']), color: '#2563EB' },
      { label: 'Revenue & Scope Fields (Revenue, FY, Scope)', pct: calcDomain(['Revenue (INR Crore)', 'Revenue FY', 'Revenue Scope']), color: '#0D9488' },
      { label: 'Employee & Scope Fields (Employee, Scope)', pct: calcDomain(['Employee', 'Employee Scope']), color: '#7C3AED' },
      { label: 'Source & Verification Fields', pct: calcDomain(['Source', 'Source URL(s)', 'Research Date', 'Website Verification', 'Data Verification Notes']), color: '#EA580C' },
    ];

    var missingList = companies.filter(function (c) { return !isPresent(c[q.missingColFilter]); });
    var missingRows = missingList.length
      ? missingList.map(function (c) {
          return (
            '<tr>' +
            '  <td><button type="button" class="link-primary" data-open-company="' + escapeHtml(c['Company Name']) + '">' + escapeHtml(c['Company Name']) + '</button></td>' +
            '  <td>' + escapeHtml(c['Products'] || 'Not Available') + '</td>' +
            '  <td class="text-secondary">' + escapeHtml(c['Data Verification Notes'] || 'Not Available') + '</td>' +
            '</tr>'
          );
        }).join('')
      : '<tr><td colspan="3" style="padding:32px;text-align:center;color:var(--color-success);font-weight:500">100% populated — no companies are missing &ldquo;' + escapeHtml(q.missingColFilter) + '&rdquo;.</td></tr>';

    var html =
      '<div class="section-stack">' +
      '  <div class="notice-card">' +
      '    <div style="display:flex;align-items:flex-start;gap:12px">' +
      icon('Info', 'text-blue') +
      '      <div style="font-size:12px;color:var(--text-secondary);line-height:1.6"><strong style="color:var(--text-primary)">Completeness vs. Accuracy &amp; Verification: </strong>Field fill rate measures whether a value is recorded (completeness). It is separate from data accuracy, independent audit status, or scope limitations (e.g., secondary filings, provisional figures, or unverified Maps/30 km radius status).</div>' +
      '    </div>' +
      '  </div>' +
      '  <div class="kpi-grid-5">' +
      '    <div class="card card-padded-sm"><div class="kpi-label">Total Records</div><div class="kpi-value">' + quality.totalCompanies + '</div></div>' +
      '    <div class="card card-padded-sm"><div class="kpi-label">Total Columns</div><div class="kpi-value">' + quality.totalCols + '</div></div>' +
      '    <div class="card card-padded-sm"><div class="kpi-label">Filled Cells</div><div class="kpi-value text-green">' + quality.filledCells.toLocaleString('en-IN') + '</div></div>' +
      '    <div class="card card-padded-sm"><div class="kpi-label">Missing Cells</div><div class="kpi-value text-amber">' + quality.missingCells.toLocaleString('en-IN') + '</div></div>' +
      '    <div class="card card-padded-sm"><div class="kpi-label">Overall Completeness</div><div class="kpi-value text-blue">' + quality.overallPct + '%</div></div>' +
      '  </div>' +
      '  <div class="charts-grid-2-1">' +
      '    <div class="card card-padded" style="display:flex;flex-direction:column;gap:16px">' +
      '      <div style="display:flex;align-items:center;gap:8px">' + icon('ShieldCheck', 'text-blue') + '<h3 style="font-size:14px;font-weight:700">Domain Completeness Progress</h3></div>' +
      domains.map(function (d) {
        return '<div style="display:flex;flex-direction:column;gap:6px">' +
          '<div style="display:flex;justify-content:space-between;font-size:12px"><span style="font-weight:500">' + escapeHtml(d.label) + '</span><span class="font-mono" style="font-weight:600">' + d.pct + '%</span></div>' +
          '<div class="progress-track"><div class="progress-fill" style="width:' + d.pct + '%;background:' + d.color + '"></div></div>' +
          '</div>';
      }).join('') +
      '    </div>' +
      chartCardHtml('qual-doughnut', 'Cell Fill Ratio', quality.filledCells + ' filled / ' + quality.totalCells + ' total cells') +
      '  </div>' +
      chartCardHtml('qual-cols', 'Column-Wise Completeness Across All 32 Schema Fields', 'Percentage of non-empty records per column', 'h-680') +
      '  <div class="table-card">' +
      '    <div class="table-card-head">' +
      '      <div><h3 style="font-size:14px;font-weight:700">Identify Companies with Missing Information (' + missingList.length + ')</h3><p style="font-size:12px;color:var(--text-secondary)">Select any field to list companies where that attribute is currently unavailable.</p></div>' +
      '      <select class="field-control" style="width:auto" data-quality-missing-col>' +
      COMPANY_COLUMNS.map(function (col) {
        return '<option value="' + escapeHtml(col) + '"' + (q.missingColFilter === col ? ' selected' : '') + '>Missing: ' + escapeHtml(col) + '</option>';
      }).join('') +
      '      </select>' +
      '    </div>' +
      '    <div class="table-scroll">' +
      '      <table class="data-table">' +
      '        <thead><tr><th>Company Name</th><th>Products</th><th>Verification Notes</th></tr></thead>' +
      '        <tbody>' + missingRows + '</tbody>' +
      '      </table>' +
      '    </div>' +
      '  </div>' +
      '</div>';

    var charts = [
      {
        id: 'qual-doughnut',
        config: {
          type: 'doughnut',
          data: { labels: ['Filled Cells', 'Missing / Blank Cells'], datasets: [{ data: [quality.filledCells, quality.missingCells], backgroundColor: ['#2563EB', '#E2E8F0'], borderWidth: 0 }] },
          options: { responsive: true, maintainAspectRatio: false, cutout: '66%', plugins: { legend: { position: 'bottom' } } },
        },
      },
      {
        id: 'qual-cols',
        config: {
          type: 'bar',
          data: {
            labels: quality.columnStats.map(function (s) { return s.column; }),
            datasets: [{ label: 'Completeness (%)', data: quality.columnStats.map(function (s) { return s.pct; }), backgroundColor: quality.columnStats.map(function (s) { return s.pct >= 80 ? '#16A34A' : s.pct >= 40 ? '#2563EB' : s.pct > 0 ? '#D97706' : '#CBD5E1'; }), borderRadius: 4 }],
          },
          options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { min: 0, max: 100, title: { display: true, text: '% Filled' } }, y: { ticks: { font: { size: 10 } } } } },
        },
      },
    ];

    return { html: html, charts: charts };
  }

  /* ========================================================================
     Section 12: Research Sources
     ======================================================================== */
  function getSourcesFiltered() {
    var sr = state.sources;
    return state.evidence.filter(function (ev) {
      if (sr.companyFilter !== 'all' && ev.Company !== sr.companyFilter) return false;
      if (sr.sourceTypeFilter !== 'all' && ev['Source type'] !== sr.sourceTypeFilter) return false;
      if (sr.search.trim()) {
        var q = sr.search.trim().toLowerCase();
        var hay = [ev.Company, ev.Fields, ev['Reported values'], ev['Source type'], ev['Scope / limitations'], ev['Source URL']].join(' ').toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function renderSources() {
    var sr = state.sources;
    var companyNames = Array.from(new Set(state.evidence.map(function (e) { return e.Company; }))).sort();
    var sourceTypes = Array.from(new Set(state.evidence.map(function (e) { return e['Source type']; }).filter(Boolean))).sort();
    var filtered = getSourcesFiltered();

    var rows = filtered.length
      ? filtered.map(function (ev) {
          var hasCompany = state.companies.some(function (c) {
            return c['Company Name'].trim().toLowerCase() === ev.Company.trim().toLowerCase();
          });
          return (
            '<tr>' +
            '  <td style="min-width:180px;font-weight:600">' +
            (hasCompany
              ? '<button type="button" class="link-primary" data-open-company="' + escapeHtml(ev.Company) + '">' + escapeHtml(ev.Company) + '</button>'
              : escapeHtml(ev.Company)) +
            '  </td>' +
            '  <td class="text-teal" style="font-weight:500;min-width:150px">' + escapeHtml(ev.Fields || 'Not Available') + '</td>' +
            '  <td style="max-width:340px">' + escapeHtml(ev['Reported values'] || 'Not Available') + '</td>' +
            '  <td style="white-space:nowrap">' + escapeHtml(ev['Source type'] || 'Not Available') + '</td>' +
            '  <td class="text-secondary" style="max-width:260px">' + escapeHtml(ev['Scope / limitations'] || 'Not Available') + '</td>' +
            '  <td style="max-width:200px">' +
            (ev['Source URL']
              ? '<a href="' + escapeHtml(ev['Source URL']) + '" target="_blank" rel="noopener noreferrer" class="link-primary" style="display:inline-flex;align-items:center;gap:4px;max-width:190px" title="' + escapeHtml(ev['Source URL']) + '"><span class="truncate">' + escapeHtml(ev['Source URL'].replace(/^https?:\/\/(www\.)?/, '')) + '</span>' + icon('ExternalLink', '') + '</a>'
              : '<span class="text-muted">Not Available</span>') +
            '  </td>' +
            '  <td class="font-mono text-secondary" style="white-space:nowrap">' + escapeHtml(ev['Research date'] || 'Not Available') + '</td>' +
            '</tr>'
          );
        }).join('')
      : '<tr><td colspan="7" style="padding:40px;text-align:center;color:var(--text-secondary)">No research evidence records match your filters.</td></tr>';

    var html =
      '<div class="section-stack">' +
      '  <div class="card card-padded" style="display:flex;flex-direction:column;gap:16px">' +
      '    <div style="display:flex;align-items:center;gap:8px">' +
      icon('BookOpenCheck', 'text-blue') +
      '      <div>' +
      '        <h2 style="font-size:16px;font-weight:700">Research Evidence &amp; Source Audit Log</h2>' +
      '        <p style="font-size:12px;color:var(--text-secondary)">Showing <strong class="font-mono" style="color:var(--text-primary)">' + filtered.length + '</strong> of <span class="font-mono">' + state.evidence.length + '</span> source-linked research evidence records</p>' +
      '      </div>' +
      '    </div>' +
      '    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px">' +
      '      <div style="position:relative">' +
      icon('Search', 'search-box-icon') +
      '        <input type="text" class="field-control" style="padding-left:32px;padding-top:8px;padding-bottom:8px" data-sources-filter="search" value="' + escapeHtml(sr.search) + '" placeholder="Search evidence values, fields, limitations..." />' +
      '      </div>' +
      '      <select class="field-control" data-sources-filter="companyFilter"><option value="all">All Companies (' + companyNames.length + ')</option>' +
      companyNames.map(function (n) { return '<option value="' + escapeHtml(n) + '"' + (sr.companyFilter === n ? ' selected' : '') + '>' + escapeHtml(n) + '</option>'; }).join('') +
      '      </select>' +
      '      <select class="field-control" data-sources-filter="sourceTypeFilter"><option value="all">All Source Types (' + sourceTypes.length + ')</option>' +
      sourceTypes.map(function (st) { return '<option value="' + escapeHtml(st) + '"' + (sr.sourceTypeFilter === st ? ' selected' : '') + '>' + escapeHtml(st) + '</option>'; }).join('') +
      '      </select>' +
      '    </div>' +
      '  </div>' +
      '  <div class="table-card">' +
      '    <div class="table-scroll">' +
      '      <table class="data-table">' +
      '        <thead><tr><th>Company</th><th>Fields</th><th>Reported Values</th><th>Source Type</th><th>Scope / Limitations</th><th>Source URL</th><th>Date</th></tr></thead>' +
      '        <tbody>' + rows + '</tbody>' +
      '      </table>' +
      '    </div>' +
      '  </div>' +
      '</div>';

    return { html: html, charts: [] };
  }

  /* ========================================================================
     Profile Slide-Over Drawer
     ======================================================================== */
  function renderProfileDrawer() {
    var root = document.getElementById('profile-drawer-root');
    if (!root) return;
    if (!state.selectedCompanyName) {
      root.innerHTML = '';
      return;
    }

    var company = state.companies.find(function (c) {
      return c['Company Name'] === state.selectedCompanyName;
    });
    if (!company) {
      root.innerHTML = '';
      return;
    }

    var emails = splitMultiValues(company['Email ID']);
    var phones = splitMultiValues(company['Phone No.']);
    var customers = splitMultiValues(company['Customers']);
    var departments = splitMultiValues(company['Department']);
    var sourceUrls = splitSourceUrls(company['Source URL(s)']);
    var relatedEvidence = state.evidence.filter(function (ev) {
      return ev.Company.trim().toLowerCase() === company['Company Name'].trim().toLowerCase();
    });
    var mapsLink = company['Google Maps Listing Link'] || company['Google Maps Search (lookup only)'];
    var empInfo = classifyEmployee(company['Employee']);
    var igScope = classifyInstagramScope(company['Instagram Page'], company['Instagram Scope / Verification']);
    var liScope = classifyLinkedInScope(company['LinkedIn ID'], state.evidence, company['Company Name']);

    var empKindLabel =
      empInfo.kind === 'exact'
        ? 'Exact Numeric Count'
        : empInfo.kind === 'range'
        ? 'Size Range'
        : empInfo.kind === 'lower_bound'
        ? 'Lower Bound'
        : empInfo.kind === 'approximate'
        ? 'Approximate'
        : 'Not Available';

    root.innerHTML =
      '<div class="drawer-overlay">' +
      '  <div class="backdrop-scrim no-print" data-action="close-profile"></div>' +
      '  <div class="drawer-panel" role="dialog" aria-modal="true" aria-label="' + escapeHtml(company['Company Name']) + ' profile">' +
      '    <div class="drawer-header no-print">' +
      '      <div style="display:flex;align-items:center;gap:14px;min-width:0">' +
      '        <div class="company-initials" style="width:44px;height:44px;border-radius:10px;font-size:14px">' + escapeHtml(getCompanyInitials(company['Company Name'])) + '</div>' +
      '        <div style="min-width:0">' +
      '          <h2 style="font-size:18px;font-weight:700" class="truncate">' + escapeHtml(company['Company Name']) + '</h2>' +
      '          <div style="display:flex;flex-wrap:wrap;gap:8px;font-size:12px;color:var(--text-secondary);margin-top:2px">' +
      '            <span>' + escapeHtml(formatValue(company['Starting Date of Firm'], 'Founding date unrecorded')) + '</span>' +
      '            <span aria-hidden="true">·</span>' +
      '            <span>Research Date: ' + escapeHtml(formatValue(company['Research Date'])) + '</span>' +
      '          </div>' +
      '        </div>' +
      '      </div>' +
      '      <div style="display:flex;align-items:center;gap:8px;flex-shrink:0">' +
      '        <button type="button" class="btn btn-muted" data-action="print-summary">' + icon('Printer', '') + '<span>Print Profile</span></button>' +
      '        <button type="button" class="btn" data-action="close-profile" aria-label="Close profile">' + icon('X', '') + '</button>' +
      '      </div>' +
      '    </div>' +
      '    <div class="drawer-body">' +
      '      <div class="print-only" style="border-bottom:1px solid var(--border-color);padding-bottom:16px">' +
      '        <h1 style="font-size:24px;font-weight:700">' + escapeHtml(company['Company Name']) + '</h1>' +
      '        <p style="font-size:12px;color:var(--text-secondary);margin-top:4px">Manesar &amp; Gurugram Industrial Intelligence · Research Date: ' + escapeHtml(formatValue(company['Research Date'])) + '</p>' +
      '      </div>' +
      '      <section class="card card-padded">' +
      '        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px">' +
      '          <h3 style="font-size:14px;font-weight:600">Contact Information &amp; Outreach</h3>' +
      '          <span style="font-size:12px;color:var(--text-secondary)">Direct Action Links</span>' +
      '        </div>' +
      '        <div class="charts-grid-2" style="gap:14px">' +
      '          <div class="contact-subcard">' +
      '            <div style="display:flex;align-items:center;gap:8px;font-size:12px;font-weight:600">' + icon('Phone', 'text-green') + '<span>Phone Number</span></div>' +
      (phones.length
        ? '<div class="font-mono" style="font-size:14px;word-break:break-word">' + escapeHtml(company['Phone No.']) + '</div>' +
          '<div class="no-print" style="display:flex;flex-wrap:wrap;gap:8px"><a href="tel:' + escapeHtml(sanitizeTel(phones[0])) + '" class="btn btn-success btn-sm">' + icon('Phone', '') + '<span>Call Now</span></a><button type="button" class="btn btn-sm" data-copy="' + escapeHtml(company['Phone No.']) + '" data-copy-label="Phone number">' + icon('Copy', '') + '<span>Copy Phone</span></button></div>'
        : '<div style="font-size:12px;color:var(--text-secondary)">Not Available</div>') +
      '          </div>' +
      '          <div class="contact-subcard">' +
      '            <div style="display:flex;align-items:center;gap:8px;font-size:12px;font-weight:600">' + icon('Mail', 'text-blue') + '<span>Email ID</span></div>' +
      (emails.length
        ? '<div class="font-mono" style="font-size:14px;word-break:break-all">' + escapeHtml(company['Email ID']) + '</div>' +
          '<div class="no-print" style="display:flex;flex-wrap:wrap;gap:8px"><a href="mailto:' + escapeHtml(emails[0]) + '" class="btn btn-primary btn-sm">' + icon('Mail', '') + '<span>Send Email</span></a><button type="button" class="btn btn-sm" data-copy="' + escapeHtml(company['Email ID']) + '" data-copy-label="Email address">' + icon('Copy', '') + '<span>Copy Email</span></button></div>'
        : '<div style="font-size:12px;color:var(--text-secondary)">Not Available</div>') +
      '          </div>' +
      '          <div class="contact-subcard" style="grid-column:1 / -1">' +
      '            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">' +
      '              <div style="display:flex;align-items:center;gap:8px;font-size:12px;font-weight:600">' + icon('MapPin', 'text-orange') + '<span>Complete Address</span></div>' +
      '              <span style="font-size:11px;color:var(--text-secondary)">' + escapeHtml(formatValue(company['Radius Verification'])) + '</span>' +
      '            </div>' +
      '            <div style="font-size:14px">' + escapeHtml(formatValue(company['Location'])) + '</div>' +
      (isPresent(company['Location'])
        ? '<div class="no-print" style="display:flex;flex-wrap:wrap;gap:8px;padding-top:4px">' +
          (mapsLink ? '<a href="' + escapeHtml(mapsLink) + '" target="_blank" rel="noopener noreferrer" class="btn btn-orange btn-sm">' + icon('MapPin', '') + '<span>' + (company['Google Maps Listing Link'] ? 'Open Google Maps' : 'Maps Lookup Search') + '</span>' + icon('ExternalLink', '') + '</a>' : '') +
          '<button type="button" class="btn btn-sm" data-copy="' + escapeHtml(company['Location']) + '" data-copy-label="Complete address">' + icon('Copy', '') + '<span>Copy Address</span></button></div>'
        : '') +
      '          </div>' +
      '        </div>' +
      '        <div class="no-print" style="margin-top:16px;padding-top:16px;border-top:1px solid var(--border-color);display:flex;flex-wrap:wrap;gap:10px">' +
      (isPresent(company['Official Website']) ? '<a href="' + escapeHtml(company['Official Website']) + '" target="_blank" rel="noopener noreferrer" class="btn btn-teal btn-sm">' + icon('Globe', '') + '<span>Visit Website</span>' + icon('ExternalLink', '') + '</a>' : '') +
      (isPresent(company['LinkedIn ID']) ? '<a href="' + escapeHtml(company['LinkedIn ID']) + '" target="_blank" rel="noopener noreferrer" class="btn btn-linkedin btn-sm">' + icon('Linkedin', '') + '<span>Open LinkedIn (' + liScope + ')</span>' + icon('ExternalLink', '') + '</a>' : '') +
      (isPresent(company['Instagram Page']) ? '<a href="' + escapeHtml(company['Instagram Page']) + '" target="_blank" rel="noopener noreferrer" class="btn btn-instagram btn-sm">' + icon('Instagram', '') + '<span>Open Instagram (' + igScope + ')</span>' + icon('ExternalLink', '') + '</a>' : '') +
      (isPresent(company['Google Search Link']) ? '<a href="' + escapeHtml(company['Google Search Link']) + '" target="_blank" rel="noopener noreferrer" class="btn btn-sm"><span>Google Search</span>' + icon('ExternalLink', '') + '</a>' : '') +
      '        </div>' +
      '      </section>' +
      '      <section class="card card-padded" style="display:flex;flex-direction:column;gap:12px">' +
      '        <div style="display:flex;align-items:center;gap:8px;font-size:14px;font-weight:600">' + icon('Building2', 'text-blue') + '<h3>Company Overview</h3></div>' +
      '        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;font-size:13.5px">' +
      '          <div><div style="font-size:12px;color:var(--text-secondary)">Company Name</div><div style="font-weight:500;margin-top:2px">' + escapeHtml(company['Company Name']) + '</div></div>' +
      '          <div><div style="font-size:12px;color:var(--text-secondary)">Starting Date of Firm</div><div class="font-mono" style="font-weight:500;margin-top:2px">' + escapeHtml(formatValue(company['Starting Date of Firm'])) + '</div></div>' +
      '          <div><div style="font-size:12px;color:var(--text-secondary)">CEO / MD</div><div style="font-weight:500;margin-top:2px">' + escapeHtml(formatValue(company['CEO / MD'])) + '</div></div>' +
      '          <div><div style="font-size:12px;color:var(--text-secondary)">Departments</div><div style="margin-top:2px">' + (departments.length ? escapeHtml(departments.join(' · ')) : 'Not Available') + '</div></div>' +
      '          <div style="grid-column:1 / -1"><div style="font-size:12px;color:var(--text-secondary)">Products</div><div style="margin-top:2px">' + escapeHtml(formatValue(company['Products'])) + '</div></div>' +
      '          <div style="grid-column:1 / -1"><div style="font-size:12px;color:var(--text-secondary)">Location</div><div style="margin-top:2px">' + escapeHtml(formatValue(company['Location'])) + '</div></div>' +
      '        </div>' +
      '      </section>' +
      '      <section class="card card-padded" style="display:flex;flex-direction:column;gap:12px">' +
      '        <div style="display:flex;align-items:center;gap:8px;font-size:14px;font-weight:600">' + icon('IndianRupee', 'text-teal') + '<h3>Financial &amp; Workforce Information</h3></div>' +
      '        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px;font-size:13.5px">' +
      '          <div class="contact-subcard">' +
      '            <div style="font-size:12px;color:var(--text-secondary)">Reported Revenue (INR Crore)</div>' +
      '            <div class="font-mono" style="font-size:18px;font-weight:700">' + (isPresent(company['Revenue (INR Crore)']) ? '₹ ' + escapeHtml(company['Revenue (INR Crore)']) + ' Cr' : 'Not Available') + '</div>' +
      '            <div style="font-size:12px;color:var(--text-secondary)"><strong>FY:</strong> ' + escapeHtml(formatValue(company['Revenue FY'])) + '</div>' +
      '            <div style="font-size:12px;color:var(--text-secondary)"><strong>Scope:</strong> ' + escapeHtml(formatValue(company['Revenue Scope'])) + '</div>' +
      '          </div>' +
      '          <div class="contact-subcard">' +
      '            <div style="display:flex;align-items:center;gap:6px;font-size:12px;color:var(--text-secondary)">' + icon('Users', 'text-purple') + '<span>Employee Information</span></div>' +
      '            <div class="font-mono" style="font-size:18px;font-weight:700">' + escapeHtml(empInfo.displayValue) + '</div>' +
      '            <div style="font-size:12px;color:var(--text-secondary)"><strong>Classification:</strong> ' + empKindLabel + '</div>' +
      '            <div style="font-size:12px;color:var(--text-secondary)"><strong>Scope:</strong> ' + escapeHtml(formatValue(company['Employee Scope'])) + '</div>' +
      '          </div>' +
      '        </div>' +
      '      </section>' +
      '      <section class="card card-padded" style="display:flex;flex-direction:column;gap:12px">' +
      '        <div style="display:flex;align-items:center;gap:8px;font-size:14px;font-weight:600">' + icon('Cpu', 'text-purple') + '<h3>Manufacturing &amp; Customer Information</h3></div>' +
      '        <div style="font-size:13.5px;display:flex;flex-direction:column;gap:10px">' +
      '          <div><div style="font-size:12px;color:var(--text-secondary)">Products &amp; Capabilities</div><div>' + escapeHtml(formatValue(company['Products'])) + '</div></div>' +
      '          <div><div style="font-size:12px;color:var(--text-secondary)">Automation or Non-Automation Evidence</div><div>' + escapeHtml(formatValue(company['Automation or Non Automation'], 'Not Available / Undisclosed')) + '</div></div>' +
      '          <div><div style="font-size:12px;color:var(--text-secondary)">Recorded Customers</div><div>' + (customers.length ? escapeHtml(customers.join(' · ')) : 'Not Available') + '</div></div>' +
      '        </div>' +
      '      </section>' +
      '      <section class="card card-padded" style="display:flex;flex-direction:column;gap:14px">' +
      '        <div style="display:flex;align-items:center;justify-content:space-between">' +
      '          <div style="display:flex;align-items:center;gap:8px;font-size:14px;font-weight:600">' + icon('FileSearch', 'text-blue') + '<h3>Research &amp; Verification</h3></div>' +
      '          <span class="font-mono" style="font-size:12px;color:var(--text-secondary)">' + relatedEvidence.length + ' evidence records</span>' +
      '        </div>' +
      '        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;font-size:12px">' +
      '          <div><span class="text-secondary" style="display:block">Data Sources</span><strong style="color:var(--text-primary)">' + escapeHtml(formatValue(company['Source'])) + '</strong></div>' +
      '          <div><span class="text-secondary" style="display:block">Website Verification</span><span>' + escapeHtml(formatValue(company['Website Verification'])) + '</span></div>' +
      '          <div><span class="text-secondary" style="display:block">Instagram Scope / Verification</span><span>' + escapeHtml(formatValue(company['Instagram Scope / Verification'])) + '</span></div>' +
      '          <div><span class="text-secondary" style="display:block">Maps Match Notes &amp; Place ID</span><span>' + escapeHtml(formatValue(company['Maps Match Notes'])) + (isPresent(company['Google Place ID (candidate)']) ? '<span class="font-mono text-secondary" style="display:block;font-size:11px;margin-top:2px">Place ID: ' + escapeHtml(company['Google Place ID (candidate)']) + '</span>' : '') + '</span></div>' +
      '        </div>' +
      (isPresent(company['Data Verification Notes'])
        ? '<div class="notice-warning" style="padding:12px">' + icon('AlertTriangle', 'text-amber') + '<div><strong>Data Verification Notes: </strong>' + escapeHtml(company['Data Verification Notes']) + '</div></div>'
        : '') +
      (isPresent(company['Source Notes'])
        ? '<div style="font-size:12px;color:var(--text-secondary)"><strong style="color:var(--text-primary)">Source Notes: </strong>' + escapeHtml(company['Source Notes']) + '</div>'
        : '') +
      (sourceUrls.length
        ? '<div><div style="font-size:12px;font-weight:600;margin-bottom:6px">Recorded Source URLs</div><div style="display:flex;flex-direction:column;gap:4px">' +
          sourceUrls.map(function (u) { return '<a href="' + escapeHtml(u) + '" target="_blank" rel="noopener noreferrer" style="display:flex;align-items:center;gap:6px;font-size:12px;color:var(--color-primary);word-break:break-all">' + icon('ExternalLink', '') + '<span>' + escapeHtml(u) + '</span></a>'; }).join('') +
          '</div></div>'
        : '') +
      '        <div style="padding-top:10px;border-top:1px solid var(--border-color)">' +
      '          <div style="font-size:12px;font-weight:600;margin-bottom:8px">Related Research Evidence (' + relatedEvidence.length + ')</div>' +
      (relatedEvidence.length
        ? '<div style="display:flex;flex-direction:column;gap:10px">' +
          relatedEvidence.map(function (ev) {
            return '<div class="contact-subcard" style="font-size:12px">' +
              '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px"><strong>' + escapeHtml(ev.Fields || 'General') + '</strong><span class="text-secondary">' + escapeHtml((ev['Source type'] || '') + ' · ' + (ev['Research date'] || '')) + '</span></div>' +
              '<div>' + escapeHtml(ev['Reported values'] || '') + '</div>' +
              (ev['Scope / limitations'] ? '<div class="text-secondary"><strong>Scope/Limitations:</strong> ' + escapeHtml(ev['Scope / limitations']) + '</div>' : '') +
              (ev['Source URL'] ? '<a href="' + escapeHtml(ev['Source URL']) + '" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:4px;color:var(--color-primary);word-break:break-all">' + icon('ExternalLink', '') + '<span>' + escapeHtml(ev['Source URL']) + '</span></a>' : '') +
              '</div>';
          }).join('') +
          '</div>'
        : '<p style="font-size:12px;color:var(--text-secondary)">No linked research evidence records found.</p>') +
      '        </div>' +
      '      </section>' +
      '    </div>' +
      '  </div>' +
      '</div>';
  }

  /* ========================================================================
     Import Modal
     ======================================================================== */
  function renderImportModal() {
    var root = document.getElementById('import-modal-root');
    if (!root) return;
    var im = state.importModal;
    if (!im.open) {
      root.innerHTML = '';
      return;
    }

    var dupCount = im.parsed
      ? im.parsed.companies.filter(function (c) {
          return state.companies.some(function (ex) {
            return ex['Company Name'].trim().toLowerCase() === c['Company Name'].trim().toLowerCase();
          });
        }).length
      : 0;

    root.innerHTML =
      '<div class="modal-overlay">' +
      '  <div class="backdrop-scrim" data-action="close-import"></div>' +
      '  <div class="modal-panel" role="dialog" aria-modal="true" aria-label="Import Excel or CSV Dataset">' +
      '    <div class="modal-head">' +
      '      <div style="display:flex;align-items:center;gap:10px">' + icon('FileSpreadsheet', 'text-teal') + '<h2 style="font-size:16px;font-weight:700">Import Excel / CSV Batch</h2></div>' +
      '      <button type="button" class="btn btn-sm" data-action="close-import">' + icon('X', '') + '</button>' +
      '    </div>' +
      '    <div class="modal-body">' +
      '      <div style="font-size:12px;color:var(--text-secondary);line-height:1.6">' +
      '        <p>Upload a structured <span class="font-mono" style="color:var(--text-primary)">.xlsx</span> or <span class="font-mono" style="color:var(--text-primary)">.csv</span> workbook (such as Batch 02 or Batch 03).</p>' +
      '        <p style="margin-top:4px">Automatically reads <strong style="color:var(--text-primary)">Companies</strong> headers from row 2 (or row 1 for flat CSV) and <strong style="color:var(--text-primary)">Research Evidence</strong> from row 1.</p>' +
      '      </div>' +
      '      <div>' +
      '        <label style="display:block;font-size:12px;font-weight:600;margin-bottom:8px">Import Mode</label>' +
      '        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">' +
      '          <button type="button" class="card card-padded-sm" style="text-align:left;' + (im.mode === 'append' ? 'border-color:var(--color-primary);background:rgba(37,99,235,0.05)' : '') + '" data-import-mode="append">' +
      '            <div style="font-size:12px;font-weight:600">Append New Records</div>' +
      '            <div style="font-size:11px;color:var(--text-secondary);margin-top:2px">Adds non-duplicate companies and appends new evidence.</div>' +
      '          </button>' +
      '          <button type="button" class="card card-padded-sm" style="text-align:left;' + (im.mode === 'replace' ? 'border-color:var(--color-primary);background:rgba(37,99,235,0.05)' : '') + '" data-import-mode="replace">' +
      '            <div style="font-size:12px;font-weight:600">Replace Active Dataset</div>' +
      '            <div style="font-size:11px;color:var(--text-secondary);margin-top:2px">Replaces all current records with the uploaded workbook.</div>' +
      '          </button>' +
      '        </div>' +
      '      </div>' +
      '      <label class="dropzone-label">' +
      icon('Upload', 'text-blue') +
      '        <div style="font-size:14px;font-weight:500;margin-top:8px">' + escapeHtml(im.fileName || 'Select .xlsx, .xls, or .csv file') + '</div>' +
      '        <div style="font-size:12px;color:var(--text-secondary);margin-top:4px">Parsed locally in your browser using SheetJS</div>' +
      '        <input type="file" id="import-file-input" accept=".xlsx,.xls,.csv" class="sr-only" />' +
      '      </label>' +
      (im.parsing ? '<div style="font-size:12px;color:var(--color-primary);font-weight:500">Parsing workbook worksheets...</div>' : '') +
      (im.error ? '<div class="notice-error">' + icon('AlertCircle', 'text-red') + '<span>' + escapeHtml(im.error) + '</span></div>' : '') +
      (im.parsed
        ? '<div class="notice-success">' +
          '  <div style="display:flex;align-items:center;gap:8px;font-weight:600">' + icon('CheckCircle2', 'text-green') + '<span>Workbook validated successfully</span></div>' +
          '  <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;color:var(--text-primary)">' +
          '    <div>Companies detected: <strong class="font-mono">' + im.parsed.companies.length + '</strong></div>' +
          '    <div>Evidence records: <strong class="font-mono">' + im.parsed.evidence.length + '</strong></div>' +
          '    <div style="grid-column:1 / -1;color:var(--text-secondary)">Sheets: ' + escapeHtml(im.parsed.sheetNames.join(', ')) + '</div>' +
          (im.mode === 'append' && dupCount > 0 ? '<div style="grid-column:1 / -1;color:#B45309">' + dupCount + ' duplicate company name(s) detected and will be skipped automatically.</div>' : '') +
          '  </div>' +
          (im.parsed.warnings.length ? '<div style="margin-top:6px;color:#B45309">Notes: ' + escapeHtml(im.parsed.warnings.join(' | ')) + '</div>' : '') +
          '</div>'
        : '') +
      '    </div>' +
      '    <div class="modal-foot">' +
      '      <button type="button" class="btn" data-action="close-import">Cancel</button>' +
      '      <button type="button" class="btn btn-primary" data-action="confirm-import"' + (!im.parsed ? ' disabled' : '') + '>' + (im.mode === 'append' ? 'Append to Dataset' : 'Load Dataset') + '</button>' +
      '    </div>' +
      '  </div>' +
      '</div>';
  }

  /* ========================================================================
     Master Main Viewport Renderer (with Focus Preservation)
     ======================================================================== */
  function renderMainViewport() {
    var viewport = document.getElementById('main-viewport');
    if (!viewport) return;

    // Remember active input focus & cursor position so typing never drops focus
    var activeEl = document.activeElement;
    var focusAttr = null;
    var selStart = null;
    var selEnd = null;
    if (activeEl && viewport.contains(activeEl) && activeEl.tagName === 'INPUT') {
      ['data-dir-filter', 'data-explorer-filter', 'data-explorer-col-filter', 'data-contacts-search', 'data-geo-filter', 'data-prod-filter', 'data-sources-filter'].forEach(function (attr) {
        if (activeEl.hasAttribute(attr)) {
          focusAttr = { attr: attr, val: activeEl.getAttribute(attr) };
          selStart = activeEl.selectionStart;
          selEnd = activeEl.selectionEnd;
        }
      });
    }

    destroyCharts();

    var filtered = getFilteredCompanies();
    var result;
    switch (state.activeSection) {
      case 'overview':
        result = renderOverview(filtered);
        break;
      case 'directory':
        result = renderDirectory(filtered);
        break;
      case 'explorer':
        result = renderExplorer(filtered);
        break;
      case 'contacts':
        result = renderContacts(filtered);
        break;
      case 'geographic':
        result = renderGeographic(filtered);
        break;
      case 'revenue':
        result = renderRevenue(filtered);
        break;
      case 'employees':
        result = renderEmployees(filtered);
        break;
      case 'automation':
        result = renderAutomation(filtered);
        break;
      case 'products':
        result = renderProducts(filtered);
        break;
      case 'digital':
        result = renderDigital(filtered);
        break;
      case 'quality':
        result = renderQuality(filtered);
        break;
      case 'sources':
        result = renderSources();
        break;
      default:
        result = renderOverview(filtered);
    }

    viewport.innerHTML = result.html;
    if (result.charts && result.charts.length > 0) {
      mountCharts(result.charts);
    }

    if (focusAttr) {
      var selector = '[' + focusAttr.attr + '="' + CSS.escape(focusAttr.val) + '"]';
      var nextInput = viewport.querySelector(selector);
      if (nextInput) {
        nextInput.focus();
        if (selStart !== null && typeof nextInput.setSelectionRange === 'function') {
          try {
            nextInput.setSelectionRange(selStart, selEnd);
          } catch (e) {
            // number inputs may not support setSelectionRange
          }
        }
      }
    }
  }

  function renderAll() {
    renderSidebar();
    renderTopbar();
    renderGlobalFilterBar();
    renderMainViewport();
    renderProfileDrawer();
    renderImportModal();
    renderToast();
  }

  /* ========================================================================
     Delegated Event Listeners (Single-pass, leak-free)
     ======================================================================== */
  document.addEventListener('click', function (e) {
    var target = e.target;

    // Close dropdowns when clicking outside
    var exportWrap = document.getElementById('export-dropdown-wrap');
    if (state.exportMenuOpen && exportWrap && !exportWrap.contains(target)) {
      state.exportMenuOpen = false;
      renderTopbar();
    }
    var colWrap = document.getElementById('explorer-col-wrap');
    if (state.explorer.colMenuOpen && colWrap && !colWrap.contains(target)) {
      state.explorer.colMenuOpen = false;
      renderMainViewport();
    }

    var navBtn = target.closest('[data-nav]');
    if (navBtn) {
      state.activeSection = navBtn.getAttribute('data-nav');
      state.mobileNavOpen = false;
      renderSidebar();
      renderMainViewport();
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }

    var openCompBtn = target.closest('[data-open-company]');
    if (openCompBtn) {
      state.selectedCompanyName = openCompBtn.getAttribute('data-open-company');
      renderProfileDrawer();
      return;
    }

    var copyBtn = target.closest('[data-copy]');
    if (copyBtn) {
      copyText(copyBtn.getAttribute('data-copy'), copyBtn.getAttribute('data-copy-label') || 'Value');
      return;
    }

    var chartDlBtn = target.closest('[data-download-chart]');
    if (chartDlBtn) {
      var chartId = chartDlBtn.getAttribute('data-download-chart');
      var inst = activeChartInstances[chartId];
      if (inst) {
        var url = inst.toBase64Image('image/png', 1);
        var a = document.createElement('a');
        a.href = url;
        var safeName = (chartDlBtn.getAttribute('data-download-name') || chartId).toLowerCase().replace(/[^a-z0-9]+/g, '_');
        a.download = safeName + '.png';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }
      return;
    }

    var dirModeBtn = target.closest('[data-dir-mode]');
    if (dirModeBtn) {
      state.directory.viewMode = dirModeBtn.getAttribute('data-dir-mode');
      renderMainViewport();
      return;
    }

    var exSortBtn = target.closest('[data-explorer-sort]');
    if (exSortBtn) {
      var col = exSortBtn.getAttribute('data-explorer-sort');
      if (state.explorer.sortCol === col) {
        state.explorer.sortDir = state.explorer.sortDir === 'asc' ? 'desc' : 'asc';
      } else {
        state.explorer.sortCol = col;
        state.explorer.sortDir = 'asc';
      }
      state.explorer.page = 1;
      renderMainViewport();
      return;
    }

    var exPageBtn = target.closest('[data-explorer-page]');
    if (exPageBtn && !exPageBtn.disabled) {
      state.explorer.page = Number(exPageBtn.getAttribute('data-explorer-page'));
      renderMainViewport();
      return;
    }

    var contactsToggle = target.closest('[data-contacts-toggle]');
    if (contactsToggle) {
      var key = contactsToggle.getAttribute('data-contacts-toggle');
      state.contacts[key] = !state.contacts[key];
      renderMainViewport();
      return;
    }

    var empFilterBtn = target.closest('[data-emp-filter]');
    if (empFilterBtn) {
      state.employees.kindFilter = empFilterBtn.getAttribute('data-emp-filter');
      renderMainViewport();
      return;
    }

    var autoFilterBtn = target.closest('[data-auto-filter]');
    if (autoFilterBtn) {
      state.automation.selectedCategory = autoFilterBtn.getAttribute('data-auto-filter');
      renderMainViewport();
      return;
    }

    if (target.closest('[data-prod-toggle-cust]')) {
      state.products.onlyWithCustomers = !state.products.onlyWithCustomers;
      renderMainViewport();
      return;
    }

    var digBtn = target.closest('[data-digital-filter]');
    if (digBtn) {
      state.digital.channelFilter = digBtn.getAttribute('data-digital-filter');
      renderMainViewport();
      return;
    }

    var impModeBtn = target.closest('[data-import-mode]');
    if (impModeBtn) {
      state.importModal.mode = impModeBtn.getAttribute('data-import-mode');
      renderImportModal();
      return;
    }

    var actionEl = target.closest('[data-action]');
    if (!actionEl) return;
    var action = actionEl.getAttribute('data-action');

    switch (action) {
      case 'toggle-sidebar':
        state.sidebarCollapsed = !state.sidebarCollapsed;
        renderSidebar();
        break;
      case 'open-mobile-nav':
        state.mobileNavOpen = true;
        renderSidebar();
        break;
      case 'close-mobile-nav':
        state.mobileNavOpen = false;
        renderSidebar();
        break;
      case 'clear-global-search':
        state.globalFilters.search = '';
        renderTopbar();
        renderMainViewport();
        break;
      case 'toggle-filters':
        state.filtersOpen = !state.filtersOpen;
        renderTopbar();
        renderGlobalFilterBar();
        break;
      case 'reset-global-filters':
        state.globalFilters = createDefaultFilters();
        renderTopbar();
        renderGlobalFilterBar();
        renderMainViewport();
        break;
      case 'toggle-export-menu':
        state.exportMenuOpen = !state.exportMenuOpen;
        renderTopbar();
        break;
      case 'export-filtered-xlsx':
        state.exportMenuOpen = false;
        renderTopbar();
        exportCompaniesToExcel(getFilteredCompanies(), state.datasetName + '_Filtered.xlsx');
        break;
      case 'export-filtered-csv':
        state.exportMenuOpen = false;
        renderTopbar();
        exportCompaniesToCSV(getFilteredCompanies(), state.datasetName + '_Filtered.csv');
        break;
      case 'export-all-xlsx':
        state.exportMenuOpen = false;
        renderTopbar();
        exportCompaniesToExcel(state.companies, state.datasetName + '_Full.xlsx', state.evidence);
        break;
      case 'export-contacts-xlsx':
        state.exportMenuOpen = false;
        renderTopbar();
        exportCompaniesToExcel(getFilteredCompanies(), state.datasetName + '_Contacts.xlsx', null, CONTACT_EXPORT_COLS);
        break;
      case 'print-summary':
        state.exportMenuOpen = false;
        renderTopbar();
        window.print();
        break;
      case 'reload-dataset':
        state.companies = initialData.companies.slice();
        state.evidence = initialData.evidence.slice();
        state.datasetName = initialData.datasetName;
        state.globalFilters = createDefaultFilters();
        state.selectedCompanyName = null;
        renderAll();
        showToast('Reloaded default dataset (' + initialData.companies.length + ' companies)');
        break;
      case 'open-import':
        state.importModal.open = true;
        renderImportModal();
        break;
      case 'close-import':
        state.importModal.open = false;
        renderImportModal();
        break;
      case 'confirm-import':
        if (state.importModal.parsed) {
          var p = state.importModal.parsed;
          var label = state.importModal.fileName.replace(/\.(xlsx|xls|csv)$/i, '') || 'Imported_Dataset';
          if (state.importModal.mode === 'replace') {
            state.companies = p.companies;
            state.evidence = p.evidence.length ? p.evidence : [];
            state.datasetName = label;
            state.globalFilters = createDefaultFilters();
            showToast('Loaded ' + p.companies.length + ' companies from ' + label);
          } else {
            var existingNames = new Set(state.companies.map(function (c) { return c['Company Name'].trim().toLowerCase(); }));
            var uniqueNew = p.companies.filter(function (c) { return !existingNames.has(c['Company Name'].trim().toLowerCase()); });
            state.companies = state.companies.concat(uniqueNew);
            if (p.evidence.length) state.evidence = state.evidence.concat(p.evidence);
            state.datasetName = state.datasetName + ' + ' + label;
            showToast('Appended ' + uniqueNew.length + ' new companies (' + (p.companies.length - uniqueNew.length) + ' duplicates skipped)');
          }
          state.importModal = { open: false, mode: 'append', parsing: false, error: null, parsed: null, fileName: '' };
          renderAll();
        }
        break;
      case 'close-profile':
        state.selectedCompanyName = null;
        renderProfileDrawer();
        break;
      case 'explorer-toggle-col-menu':
        state.explorer.colMenuOpen = !state.explorer.colMenuOpen;
        renderMainViewport();
        break;
      case 'explorer-show-all-cols':
        state.explorer.visibleCols = new Set(COMPANY_COLUMNS);
        renderMainViewport();
        break;
      case 'explorer-export-xlsx':
        exportCompaniesToExcel(
          getExplorerFiltered(getFilteredCompanies()),
          'Manesar_Filtered_Data_Explorer.xlsx',
          null,
          COMPANY_COLUMNS.filter(function (c) { return state.explorer.visibleCols.has(c); })
        );
        break;
      case 'explorer-export-csv':
        exportCompaniesToCSV(
          getExplorerFiltered(getFilteredCompanies()),
          'Manesar_Filtered_Data_Explorer.csv',
          COMPANY_COLUMNS.filter(function (c) { return state.explorer.visibleCols.has(c); })
        );
        break;
      case 'explorer-reset':
        state.explorer.colFilters = {};
        state.explorer.revMin = '';
        state.explorer.revMax = '';
        state.explorer.deptFilter = 'all';
        state.explorer.search = '';
        state.explorer.visibleCols = new Set(COMPANY_COLUMNS);
        state.explorer.page = 1;
        state.globalFilters = createDefaultFilters();
        renderAll();
        break;
      case 'contacts-export-xlsx':
        exportCompaniesToExcel(
          getContactsFiltered(getFilteredCompanies()),
          'Manesar_Contact_Directory.xlsx',
          null,
          CONTACT_EXPORT_COLS
        );
        break;
    }
  });

  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t.id === 'global-search-input') {
      state.globalFilters.search = t.value;
      renderTopbar();
      renderMainViewport();
      return;
    }
    if (t.hasAttribute('data-global-filter')) {
      var k = t.getAttribute('data-global-filter');
      state.globalFilters[k] = t.value;
      renderTopbar();
      renderMainViewport();
      return;
    }
    if (t.hasAttribute('data-dir-filter')) {
      state.directory[t.getAttribute('data-dir-filter')] = t.value;
      renderMainViewport();
      return;
    }
    if (t.hasAttribute('data-explorer-filter')) {
      state.explorer[t.getAttribute('data-explorer-filter')] = t.value;
      state.explorer.page = 1;
      renderMainViewport();
      return;
    }
    if (t.hasAttribute('data-explorer-col-filter')) {
      state.explorer.colFilters[t.getAttribute('data-explorer-col-filter')] = t.value;
      state.explorer.page = 1;
      renderMainViewport();
      return;
    }
    if (t.hasAttribute('data-contacts-search')) {
      state.contacts.search = t.value;
      renderMainViewport();
      return;
    }
    if (t.hasAttribute('data-geo-filter')) {
      state.geographic[t.getAttribute('data-geo-filter')] = t.value;
      renderMainViewport();
      return;
    }
    if (t.hasAttribute('data-prod-filter')) {
      state.products[t.getAttribute('data-prod-filter')] = t.value;
      renderMainViewport();
      return;
    }
    if (t.hasAttribute('data-sources-filter')) {
      state.sources[t.getAttribute('data-sources-filter')] = t.value;
      renderMainViewport();
      return;
    }
  });

  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t.id === 'import-file-input' && t.files && t.files[0]) {
      var file = t.files[0];
      state.importModal.fileName = file.name;
      state.importModal.error = null;
      state.importModal.parsed = null;
      state.importModal.parsing = true;
      renderImportModal();

      parseUploadedSpreadsheet(file)
        .then(function (parsed) {
          state.importModal.parsed = parsed;
          state.importModal.parsing = false;
          renderImportModal();
        })
        .catch(function (err) {
          state.importModal.error = err && err.message ? err.message : 'Unable to parse spreadsheet file.';
          state.importModal.parsing = false;
          renderImportModal();
        });
      return;
    }
    if (t.hasAttribute('data-global-filter')) {
      state.globalFilters[t.getAttribute('data-global-filter')] = t.value;
      renderTopbar();
      renderMainViewport();
      return;
    }
    if (t.hasAttribute('data-dir-filter')) {
      state.directory[t.getAttribute('data-dir-filter')] = t.value;
      renderMainViewport();
      return;
    }
    if (t.hasAttribute('data-explorer-toggle-col')) {
      var col = t.getAttribute('data-explorer-toggle-col');
      if (col !== 'Company Name') {
        if (state.explorer.visibleCols.has(col)) state.explorer.visibleCols.delete(col);
        else state.explorer.visibleCols.add(col);
        renderMainViewport();
      }
      return;
    }
    if (t.hasAttribute('data-explorer-page-size')) {
      state.explorer.pageSize = Number(t.value);
      state.explorer.page = 1;
      renderMainViewport();
      return;
    }
    if (t.hasAttribute('data-explorer-filter')) {
      state.explorer[t.getAttribute('data-explorer-filter')] = t.value;
      state.explorer.page = 1;
      renderMainViewport();
      return;
    }
    if (t.hasAttribute('data-geo-filter')) {
      state.geographic[t.getAttribute('data-geo-filter')] = t.value;
      renderMainViewport();
      return;
    }
    if (t.hasAttribute('data-rev-filter')) {
      state.revenue[t.getAttribute('data-rev-filter')] = t.value;
      renderMainViewport();
      return;
    }
    if (t.hasAttribute('data-rev-outlier')) {
      state.revenue.excludeMegaOem = t.checked;
      renderMainViewport();
      return;
    }
    if (t.hasAttribute('data-prod-filter')) {
      state.products[t.getAttribute('data-prod-filter')] = t.value;
      renderMainViewport();
      return;
    }
    if (t.hasAttribute('data-quality-missing-col')) {
      state.quality.missingColFilter = t.value;
      renderMainViewport();
      return;
    }
    if (t.hasAttribute('data-sources-filter')) {
      state.sources[t.getAttribute('data-sources-filter')] = t.value;
      renderMainViewport();
      return;
    }
  });

  // Keyboard Escape support for drawer and modal
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (state.importModal.open) {
        state.importModal.open = false;
        renderImportModal();
      } else if (state.selectedCompanyName) {
        state.selectedCompanyName = null;
        renderProfileDrawer();
      } else if (state.mobileNavOpen) {
        state.mobileNavOpen = false;
        renderSidebar();
      }
    }
  });

  // Initial Boot
  renderAll();
})();
