import {
  LayoutDashboard,
  PlusCircle,
  History,
  ListChecks,
  Sparkles,
  GitCompare,
  FileText,
  MessageSquare,
  Settings,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  /** Extra route prefixes that should also mark this item active. */
  matchPrefixes?: string[];
}

export interface NavSection {
  label: string;
  items: NavItem[];
}

// Security Results, AI Diagnosis, and Security Reports are all scoped to a
// specific scan (/scan/:scanId/results, /scan/:scanId/diagnosis,
// /reports/:scanId). Until a scan is selected there's no ID to link to, so
// these entries route to Scan History for now, where a scan can be chosen.
// This will be revisited once a "current scan" context exists (Phase 5+).
export const NAV_SECTIONS: NavSection[] = [
  {
    label: "Main",
    items: [
      { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
      { label: "New Assessment", to: "/scan/new", icon: PlusCircle },
      { label: "Scan History", to: "/history", icon: History },
    ],
  },
  {
    label: "Analysis",
    items: [
      {
        label: "Security Results",
        to: "/history",
        icon: ListChecks,
        matchPrefixes: ["/scan/", "/results"],
      },
      {
        label: "AI Diagnosis",
        to: "/history",
        icon: Sparkles,
        matchPrefixes: ["/diagnosis"],
      },
      { label: "Scan Comparison", to: "/comparison", icon: GitCompare },
    ],
  },
  {
    label: "Reporting",
    items: [
      {
        label: "Security Reports",
        to: "/history",
        icon: FileText,
        matchPrefixes: ["/reports/"],
      },
    ],
  },
  {
    label: "AI",
    items: [{ label: "AI Security Assistant", to: "/assistant", icon: MessageSquare }],
  },
  {
    label: "System",
    items: [{ label: "Settings", to: "/settings", icon: Settings }],
  },
];
