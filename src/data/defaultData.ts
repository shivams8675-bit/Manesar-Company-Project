import companiesJson from './companies.json';
import researchEvidenceJson from './research-evidence.json';
import { CompanyRecord, ResearchEvidenceRecord } from '../types/dataset';

export const DEFAULT_DATASET_NAME = 'Manesar_Manufacturing_Companies_Batch_01';

export const DEFAULT_COMPANIES: CompanyRecord[] = companiesJson as CompanyRecord[];
export const DEFAULT_EVIDENCE: ResearchEvidenceRecord[] = researchEvidenceJson as ResearchEvidenceRecord[];
