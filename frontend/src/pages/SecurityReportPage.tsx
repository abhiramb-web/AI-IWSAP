import { useParams } from "react-router-dom";
import { FileText } from "lucide-react";
import { PlaceholderPage } from "../components/ui/PlaceholderPage";

export function SecurityReportPage() {
  const { scanId } = useParams();
  return (
    <PlaceholderPage
      title="Security Report"
      phase="Phase 13"
      icon={FileText}
      description={`A downloadable/printable report for scan ${scanId ?? "—"} will appear here.`}
    />
  );
}
