import React, { useState } from 'react';
import { X, Upload, FileSpreadsheet, AlertCircle, CheckCircle2 } from 'lucide-react';
import { CompanyRecord, ResearchEvidenceRecord } from '../types/dataset';
import { ParsedImportResult, parseUploadedSpreadsheet } from '../utils/dataUtils';

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  existingCompanies: CompanyRecord[];
  onApplyImport: (
    mode: 'replace' | 'append',
    companies: CompanyRecord[],
    evidence: ResearchEvidenceRecord[],
    datasetLabel: string
  ) => void;
}

export function ImportModal({
  isOpen,
  onClose,
  existingCompanies,
  onApplyImport,
}: ImportModalProps) {
  const [mode, setMode] = useState<'replace' | 'append'>('append');
  const [parsing, setParsing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [parsed, setParsed] = useState<ParsedImportResult | null>(null);
  const [fileName, setFileName] = useState<string>('');

  if (!isOpen) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setParsed(null);
    setFileName(file.name);
    setParsing(true);
    try {
      const result = await parseUploadedSpreadsheet(file);
      setParsed(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to parse spreadsheet file.');
    } finally {
      setParsing(false);
    }
  };

  const duplicateCount = parsed
    ? parsed.companies.filter((c) =>
        existingCompanies.some(
          (ex) => ex['Company Name'].trim().toLowerCase() === c['Company Name'].trim().toLowerCase()
        )
      ).length
    : 0;

  const handleConfirm = () => {
    if (!parsed) return;
    onApplyImport(mode, parsed.companies, parsed.evidence, fileName.replace(/\.(xlsx|xls|csv)$/i, ''));
    setParsed(null);
    setFileName('');
    setError(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Import Excel or CSV Dataset"
        className="relative z-10 w-full max-w-xl bg-white border border-[#E2E8F0] rounded-xl shadow-2xl overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <FileSpreadsheet className="w-5 h-5 text-[#0D9488]" />
            <h2 className="text-base font-bold text-[#1E293B]">Import Excel / CSV Batch</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#1E293B] hover:bg-[#F5F7FA]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="text-xs text-[#64748B] space-y-1 leading-relaxed">
            <p>
              Upload a structured <span className="font-mono text-[#1E293B]">.xlsx</span> or{' '}
              <span className="font-mono text-[#1E293B]">.csv</span> workbook (such as Batch 02 or Batch 03).
            </p>
            <p>
              Automatically reads <span className="font-medium text-[#1E293B]">Companies</span> headers from row 2
              (or row 1 for flat CSV) and <span className="font-medium text-[#1E293B]">Research Evidence</span> from row 1.
            </p>
          </div>

          {/* Import Mode */}
          <div>
            <label className="block text-xs font-semibold text-[#1E293B] mb-2">Import Mode</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setMode('append')}
                className={`p-3 rounded-lg border text-left transition-colors ${
                  mode === 'append'
                    ? 'border-[#2563EB] bg-[#2563EB]/5'
                    : 'border-[#E2E8F0] hover:bg-[#F5F7FA]'
                }`}
              >
                <div className="text-xs font-semibold text-[#1E293B]">Append New Records</div>
                <div className="text-[11px] text-[#64748B] mt-0.5">
                  Adds non-duplicate companies and appends new evidence.
                </div>
              </button>
              <button
                type="button"
                onClick={() => setMode('replace')}
                className={`p-3 rounded-lg border text-left transition-colors ${
                  mode === 'replace'
                    ? 'border-[#2563EB] bg-[#2563EB]/5'
                    : 'border-[#E2E8F0] hover:bg-[#F5F7FA]'
                }`}
              >
                <div className="text-xs font-semibold text-[#1E293B]">Replace Active Dataset</div>
                <div className="text-[11px] text-[#64748B] mt-0.5">
                  Replaces all current records with the uploaded workbook.
                </div>
              </button>
            </div>
          </div>

          {/* File Dropzone */}
          <label className="block border-2 border-dashed border-[#CBD5E1] hover:border-[#2563EB] rounded-xl p-6 text-center cursor-pointer bg-[#F5F7FA]/60 transition-colors">
            <Upload className="w-7 h-7 text-[#2563EB] mx-auto mb-2" />
            <div className="text-sm font-medium text-[#1E293B]">
              {fileName ? fileName : 'Select .xlsx, .xls, or .csv file'}
            </div>
            <div className="text-xs text-[#64748B] mt-1">
              Parsed locally in your browser using SheetJS
            </div>
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>

          {parsing && (
            <div className="text-xs text-[#2563EB] font-medium">Parsing workbook worksheets...</div>
          )}

          {error && (
            <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B] flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#DC2626]" />
              <span>{error}</span>
            </div>
          )}

          {parsed && (
            <div className="p-4 rounded-lg bg-[#F0FDF4] border border-[#BBF7D0] text-xs text-[#166534] space-y-1.5">
              <div className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                <span>Workbook validated successfully</span>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1 text-[#1E293B]">
                <div>
                  Companies detected:{' '}
                  <span className="font-mono font-semibold tabular-nums">{parsed.companies.length}</span>
                </div>
                <div>
                  Evidence records:{' '}
                  <span className="font-mono font-semibold tabular-nums">{parsed.evidence.length}</span>
                </div>
                <div className="col-span-2 text-[#64748B]">
                  Sheets: {parsed.sheetNames.join(', ')}
                </div>
                {mode === 'append' && duplicateCount > 0 && (
                  <div className="col-span-2 text-[#B45309]">
                    {duplicateCount} duplicate company name(s) detected and will be skipped automatically.
                  </div>
                )}
              </div>
              {parsed.warnings.length > 0 && (
                <div className="pt-1 text-[#B45309]">Notes: {parsed.warnings.join(' | ')}</div>
              )}
            </div>
          )}
        </div>

        <div className="px-6 py-4 bg-[#F5F7FA] border-t border-[#E2E8F0] flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-[#1E293B] bg-white border border-[#E2E8F0] rounded-lg hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!parsed}
            onClick={handleConfirm}
            className="px-4 py-2 text-xs font-medium text-white bg-[#2563EB] rounded-lg hover:bg-[#1D4ED8] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {mode === 'append' ? 'Append to Dataset' : 'Load Dataset'}
          </button>
        </div>
      </div>
    </div>
  );
}
