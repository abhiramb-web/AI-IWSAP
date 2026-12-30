import { api } from "./api";

// ============================================
// Types: Assessment Findings
// ============================================

export interface BackendFinding {
  id: string;
  module: string;
  title: string;
  severity: string;
  description: string;
  evidence?: string | null;
  impact?: string | null;
  recommendation?: string | null;
}

// ============================================
// Types: Assessment Modules
// ============================================

export interface ModuleResult {
  module: string;
  status: "completed" | "failed";
  findings_count: number;
  error?: string | null;
}

// ============================================
// Types: Assessment Response
// ============================================

export interface BackendAssessmentResult {
  scan_id?: number;
  display_scan_number?: number | null;
  target_url: string;
  status: "completed" | "partial" | "failed";
  score_status: "available" | "incomplete_assessment" | "unavailable";
  security_score: number | null;
  risk_level: string | null;
  finding_counts: Record<string, number>;
  total_findings: number;
  modules_completed: number;
  modules_failed: number;
  module_results: ModuleResult[];
  findings: BackendFinding[];

  // Assessment metadata
  created_at?: string | null;
  performed_by_name?: string | null;
  performed_by_email?: string | null;
}

// ============================================
// Types: Scan History
// ============================================

export interface ScanHistoryItem {
  scan_id: number;
  display_scan_number: number | null;
  target_url: string;
  status: "completed" | "partial" | "failed";
  score_status: "available" | "incomplete_assessment" | "unavailable";
  security_score: number | null;
  risk_level: string | null;
  total_findings: number;
  modules_completed: number;
  modules_failed: number;
  created_at: string | null;

  // Admin-only assessment owner information
  performed_by_name?: string | null;
  performed_by_email?: string | null;
}

export interface ScanHistoryResponse {
  items: ScanHistoryItem[];
  total: number;
  limit: number;
  offset: number;
}

// ============================================
// Types: Saved Scan Details
// ============================================

export interface SavedScanDetails extends ScanHistoryItem {
  finding_counts: Record<string, number>;
  findings: BackendFinding[];
  module_results: ModuleResult[];
}

// ============================================
// Types: Scan Comparison
// ============================================

export interface ComparisonFinding extends BackendFinding {}

export interface SeverityChange {
  finding_id?: string;
  module: string;
  title: string;
  old_severity: string;
  new_severity: string;
}

export interface ScanComparisonResponse {
  baseline: ScanHistoryItem;
  current: ScanHistoryItem;

  score_delta: number | null;
  score_result:
    | "improved"
    | "declined"
    | "unchanged"
    | "unavailable";

  new_findings: ComparisonFinding[];
  resolved_findings: ComparisonFinding[];
  unchanged_findings: ComparisonFinding[];
  severity_changes: SeverityChange[];

  unavailable_modules: string[];
}

// ============================================
// API: Create a New Scan
// POST /api/scans
// ============================================

export async function createScan(
  targetUrl: string
): Promise<BackendAssessmentResult> {
  return api.post<BackendAssessmentResult>("/scans", {
    target_url: targetUrl.trim(),
  });
}

// ============================================
// API: Retrieve Scan History
// GET /api/scans?limit=20&offset=0
// ============================================

export async function getScanHistory(
  limit = 20,
  offset = 0
): Promise<ScanHistoryResponse> {
  const safeLimit = Math.min(
    Math.max(1, Math.floor(limit)),
    100
  );

  const safeOffset = Math.max(
    0,
    Math.floor(offset)
  );

  const query = new URLSearchParams({
    limit: String(safeLimit),
    offset: String(safeOffset),
  });

  return api.get<ScanHistoryResponse>(
    `/scans?${query.toString()}`
  );
}

// ============================================
// API: Retrieve One Saved Scan
// GET /api/scans/{scanId}
// ============================================

export async function getSavedScan(
  scanId: number
): Promise<SavedScanDetails> {
  if (!Number.isInteger(scanId) || scanId <= 0) {
    throw new Error("A valid scan ID is required.");
  }

  return api.get<SavedScanDetails>(
    `/scans/${scanId}`
  );
}

// ============================================
// API: Compare Two Scans
// GET /api/scans/compare
// ============================================

export async function compareScans(
  baselineScanId: number,
  currentScanId: number
): Promise<ScanComparisonResponse> {
  if (
    !Number.isInteger(baselineScanId) ||
    baselineScanId <= 0
  ) {
    throw new Error("A valid baseline scan ID is required.");
  }

  if (
    !Number.isInteger(currentScanId) ||
    currentScanId <= 0
  ) {
    throw new Error("A valid current scan ID is required.");
  }

  if (baselineScanId === currentScanId) {
    throw new Error(
      "Please select two different assessments to compare."
    );
  }

  const query = new URLSearchParams({
    baseline_scan_id: String(baselineScanId),
    current_scan_id: String(currentScanId),
  });

  return api.get<ScanComparisonResponse>(
    `/scans/compare?${query.toString()}`
  );
}