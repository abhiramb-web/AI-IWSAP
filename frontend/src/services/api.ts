// Mock API layer. Each function mirrors a future REST endpoint; swap the bodies for fetch() calls later.
import { ASSESSMENTS, FINDINGS, REPORTS } from '../data/mock';
import { MODULES } from '../data/modules';
import type { AiDiagnosis, Assessment, Finding, Report, SecurityModule, StartAssessmentRequest } from '../types';
import { SEVERITIES } from '../types';

const delay = <T,>(v: T, ms = 120): Promise<T> => new Promise((r) => setTimeout(() => r(v), ms));
const byDate = (a: Assessment, b: Assessment) => b.date.localeCompare(a.date);

export const getAssessments = (): Promise<Assessment[]> => delay([...ASSESSMENTS].sort(byDate));
export const getAssessment = (id?: string | null): Promise<Assessment | undefined> =>
  delay(id ? ASSESSMENTS.find((a) => a.id === id) : [...ASSESSMENTS].sort(byDate)[0]);
export const getFindings = (assessmentId?: string | null): Promise<Finding[]> =>
  delay(FINDINGS.filter((f) => !assessmentId || f.assessmentId === assessmentId)
    .sort((a, b) => SEVERITIES.indexOf(a.severity) - SEVERITIES.indexOf(b.severity)));
export const getFinding = (id: string): Promise<Finding | undefined> => delay(FINDINGS.find((f) => f.id === id));
export const getModules = (): Promise<SecurityModule[]> => delay(MODULES, 0);
export const getModule = (id: string): Promise<SecurityModule | undefined> => delay(MODULES.find((m) => m.id === id), 0);
export const getReports = (): Promise<Report[]> => delay([...REPORTS].sort((a, b) => b.date.localeCompare(a.date)));
export const getReport = (id: string): Promise<Report | undefined> => delay(REPORTS.find((r) => r.id === id));
export const reportIdFor = (assessmentId: string): string | undefined => REPORTS.find((r) => r.assessmentId === assessmentId)?.id;

// Placeholder: a real backend would create and queue an assessment, returning its id.
export const startAssessment = (_req: StartAssessmentRequest): Promise<{ id: string }> => delay({ id: 'a1001' });

export const getDiagnosis = async (assessmentId?: string | null): Promise<AiDiagnosis | undefined> => {
  const a = await getAssessment(assessmentId);
  if (!a) return undefined;
  const fs = await getFindings(a.id);
  const top = fs.filter((f) => f.severity !== 'info').slice(0, 3);
  return {
    assessmentId: a.id, model: 'Qwen 3 via Ollama (mock output)',
    summary: `The assessment of ${a.target} produced ${fs.length} structured findings (${a.counts.critical} critical, ${a.counts.high} high, ${a.counts.medium} medium). The overall posture is rated ${a.risk.toLowerCase()} risk. The themes below are drawn from evidence collected by the assessment engine; the AI layer only explains and prioritises them.`,
    keyFindings: top.map((f) => ({ findingId: f.id, title: f.title, severity: f.severity, why: f.impact })),
    actions: top.map((f) => f.recommendation).concat(['Re-run the assessment after changes to confirm remediation.'])
  };
};
