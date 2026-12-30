import {
  LayoutDashboard,
  PlusCircle,
  History,
  ListChecks,
  ShieldCheck,
  GitCompare,
  FileText,
  Settings,
  Headset,
  Shield,
  Users,
  ClipboardList,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  matchPrefixes?: string[];
}

export interface NavSection {
  label: string;
  items: NavItem[];
  adminOnly?: boolean;
}

export const NAV_SECTIONS: NavSection[] = [
  {
    label: "Main",
    items: [
      {
        label: "Dashboard",
        to: "/dashboard",
        icon: LayoutDashboard,
      },
      {
        label: "New Assessment",
        to: "/scan/new",
        icon: PlusCircle,
      },
      {
        label: "Scan History",
        to: "/history",
        icon: History,
      },
    ],
  },
  {
    label: "Analysis",
    items: [
      {
        label: "Security Results",
        to: "/results",
        icon: ListChecks,
        matchPrefixes: ["/scan/", "/results"],
      },
      {
        label: "AI Security Analyst",
        to: "/ai-analyst",
        icon: ShieldCheck,
        matchPrefixes: ["/ai-analyst", "/scan/"],
      },
      {
        label: "Scan Comparison",
        to: "/comparison",
        icon: GitCompare,
      },
    ],
  },
  {
    label: "Reporting",
    items: [
      {
        label: "Security Reports",
        to: "/reports",
        icon: FileText,
        matchPrefixes: ["/reports"],
      },
    ],
  },
  {
    label: "Support",
    items: [
      {
        label: "Contact Us",
        to: "/contact",
        icon: Headset,
      },
    ],
  },
  {
    label: "System",
    items: [
      {
        label: "Settings",
        to: "/settings",
        icon: Settings,
      },
    ],
  },

  // Administrator-only navigation
  {
    label: "Administration",
    adminOnly: true,
    items: [
      {
        label: "Admin Dashboard",
        to: "/admin",
        icon: Shield,
      },
      {
        label: "User Management",
        to: "/admin/users",
        icon: Users,
        matchPrefixes: ["/admin/users"],
      },
      {
        label: "Assessment Management",
        to: "/admin/assessments",
        icon: ClipboardList,
        matchPrefixes: ["/admin/assessments"],
      },
    ],
  },
];