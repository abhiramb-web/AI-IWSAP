import {
  AlertOctagon,
  AlertTriangle,
  AlertCircle,
  Info,
  type LucideIcon,
} from "lucide-react";

import type {
  RiskLevel,
  SeverityLevel,
  ScanStatus,
  FindingStatus,
} from "../types";

interface SeverityMeta {
  label: string;
  icon: LucideIcon;
  fg: string;
  bg: string;
}

// Single source of truth for severity styling.
// Findings, badges, charts, and summary tiles use this metadata.

export const SEVERITY_META: Record<SeverityLevel, SeverityMeta> = {
  critical: {
    label: "Critical",
    icon: AlertOctagon,
    fg: "text-critical",
    bg: "bg-critical-muted",
  },

  high: {
    label: "High",
    icon: AlertTriangle,
    fg: "text-high",
    bg: "bg-high-muted",
  },

  medium: {
    label: "Medium",
    icon: AlertCircle,
    fg: "text-medium",
    bg: "bg-medium-muted",
  },

  low: {
    label: "Low",
    icon: Info,
    fg: "text-low",
    bg: "bg-low-muted",
  },

  informational: {
    label: "Informational",
    icon: Info,
    fg: "text-info",
    bg: "bg-info-muted",
  },
};

export const RISK_LEVEL_META: Record<
  RiskLevel,
  { label: string; fg: string; bg: string }
> = {
  critical: {
    label: "Critical Risk",
    fg: "text-critical",
    bg: "bg-critical-muted",
  },

  high: {
    label: "High Risk",
    fg: "text-high",
    bg: "bg-high-muted",
  },

  moderate: {
    label: "Moderate Risk",
    fg: "text-medium",
    bg: "bg-medium-muted",
  },

  low: {
    label: "Low Risk",
    fg: "text-low",
    bg: "bg-low-muted",
  },

  minimal: {
    label: "Minimal Risk",
    fg: "text-success",
    bg: "bg-success-muted",
  },
};

export const SCAN_STATUS_META: Record<
  ScanStatus,
  { label: string; fg: string; bg: string }
> = {
  queued: {
    label: "Queued",
    fg: "text-info",
    bg: "bg-info-muted",
  },

  running: {
    label: "Running",
    fg: "text-accent-strong",
    bg: "bg-accent-muted",
  },

  completed: {
    label: "Completed",
    fg: "text-success",
    bg: "bg-success-muted",
  },

  partial: {
    label: "Partially Completed",
    fg: "text-medium",
    bg: "bg-medium-muted",
  },

  failed: {
    label: "Failed",
    fg: "text-critical",
    bg: "bg-critical-muted",
  },

  cancelled: {
    label: "Cancelled",
    fg: "text-ink-muted",
    bg: "bg-surface-raised",
  },
};

export const FINDING_STATUS_META: Record<
  FindingStatus,
  { label: string; fg: string; bg: string }
> = {
  open: {
    label: "Open",
    fg: "text-critical",
    bg: "bg-critical-muted",
  },

  resolved: {
    label: "Resolved",
    fg: "text-success",
    bg: "bg-success-muted",
  },

  accepted_risk: {
    label: "Accepted Risk",
    fg: "text-medium",
    bg: "bg-medium-muted",
  },

  false_positive: {
    label: "False Positive",
    fg: "text-ink-muted",
    bg: "bg-surface-raised",
  },
};