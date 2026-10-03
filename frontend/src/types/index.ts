export type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info';
export const SEVERITIES: Severity[] = ['critical', 'high', 'medium', 'low', 'info'];
export type ModuleId = 'headers' | 'tls' | 'cookies' | 'methods' | 'dns' | 'tech' | 'robots' | 'sitemap';

export interface User { name: string; email: string }

export interface SecurityModule {
  id: ModuleId;
  name: string;
  summary: string;
  purpose: string;
  checks: string[];
  evidence: string[];
  possibleFindings: string[];
  relevance: string;
  remediation: string;
}

export type FindingStatus = 'open' | 'informational' | 'resolved';
export interface Finding {
  id: string;
  key: string; // stable identifier of the issue type, used to compare assessments
  assessmentId: string;
  title: string;
  severity: Severity;
  status: FindingStatus;
  moduleId: ModuleId;
  description: string;
  evidence: string;
  impact: string;
  recommendation: string;
  technical: string[];
}

export type RiskLevel = 'Critical' | 'High' | 'Medium' | 'Low';
export type AssessmentStatus = 'completed' | 'running' | 'failed';
export interface Assessment {
  id: string;
  target: string;
  date: string; // ISO
  score: number; // project-defined security score (0-100)
  risk: RiskLevel;
  status: AssessmentStatus;
  counts: Record<Severity, number>;
  moduleIds: ModuleId[];
}

export interface Report {
  id: string;
  assessmentId: string;
  target: string;
  date: string;
  score: number;
  findingCount: number;
  status: 'ready' | 'draft';
}

export interface AiDiagnosis {
  assessmentId: string;
  model: string;
  summary: string;
  keyFindings: { findingId: string; title: string; severity: Severity; why: string }[];
  actions: string[];
}

export interface StartAssessmentRequest { target: string; modules: ModuleId[] }
