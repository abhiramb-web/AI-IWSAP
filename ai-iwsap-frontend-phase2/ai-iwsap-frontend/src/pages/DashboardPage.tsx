import { LayoutDashboard } from "lucide-react";
import { PlaceholderPage } from "../components/ui/PlaceholderPage";

export function DashboardPage() {
  return (
    <PlaceholderPage
      title="Dashboard"
      phase="Phase 5"
      icon={LayoutDashboard}
      description="Security score, risk summary, findings breakdown, and recent scans will appear here."
    />
  );
}
