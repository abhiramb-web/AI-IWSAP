// Core domain types shared across the app.
// These describe the API contract exposed by the FastAPI backend.
// Keep this file in sync with docs/FRONTEND_API_REQUIREMENTS.md.

export type SeverityLevel =
  | "critical"
  | "high"
  | "medium"
  | "low"
  | "informational";

export type RiskLevel =
  | "critical"
  | "high"
  | "moderate"
  | "low"
  | "minimal";

export type ScanStatus =
  | "queued"
  | "running"
  | "completed"
  | "partial"
  | "failed"
  | "cancelled";

export type ScoreStatus =
  | "available"
  | "incomplete_assessment"
  | "unavailable";

export type FindingStatus =
  | "open"
  | "resolved"
  | "accepted_risk"
  | "false_positive";

export type AssessmentCategory =
  | "http_security_headers"
  | "ssl_tls"
  | "cookie_security"
  | "http_methods"
  | "dns"
  | "technology_detection"
  | "robots_txt"
  | "sitemap_xml";

export interface User {
  user_id: string;
  name: string;
  email: string;
  organization?: string;
  created_at: string;
}

export interface Scan {
  scan_id: string;
  target_url: string;
  status: ScanStatus;
  progress?: number;
  current_stage?: string;
  score_status?: ScoreStatus;
  security_score?: number | null;
  risk_level?: RiskLevel | null;
  total_findings?: number;
  critical_count?: number;
  high_count?: number;
  medium_count?: number;
  low_count?: number;
  informational_count?: number;
  started_at?: string;
  completed_at?: string;
  requested_by?: string;
}

export interface Finding {
  finding_id: string;
  scan_id: string;
  name: string;
  category: AssessmentCategory;
  severity: SeverityLevel;
  status: FindingStatus;
  description: string;
  evidence: string;
  security_impact?: string;
  recommendation: string;
  owasp_category?: string;
}

export interface AiDiagnosis {
  scan_id: string;
  executive_summary: string;
  overall_diagnosis: string;
  risk_interpretation: string;
  priority_findings: string[];
  security_impact_summary: string;
  recommended_actions: string[];
  generated_at: string;
  model_name?: string;
}

export interface ScanComparison {
  previous_scan_id: string;
  current_scan_id: string;
  previous_score: number;
  current_score: number;
  score_difference: number;
  new_findings: Finding[];
  resolved_findings: Finding[];
  persistent_findings: Finding[];
}

export interface AssistantMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface ApiError {
  error: string;
  message: string;
  status: number;
}

// Generic wrapper used by the API layer so components can render
// loading / success / empty / error states consistently.
export type RequestState<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "empty" }
  | { status: "error"; error: string };