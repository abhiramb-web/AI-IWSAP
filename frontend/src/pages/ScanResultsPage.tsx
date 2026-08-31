import { useParams } from "react-router-dom";
import { ListChecks } from "lucide-react";
import { PlaceholderPage } from "../components/ui/PlaceholderPage";

export function ScanResultsPage() {
  const { scanId } = useParams();
  return (
    <PlaceholderPage
      title="Security Results"
      phase="Phase 8"
      icon={ListChecks}
      description={`Findings, severity summary, and category breakdown for scan ${scanId ?? "—"} will appear here.`}
    />
  );
}
