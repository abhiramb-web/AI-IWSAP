import { useParams } from "react-router-dom";
import { FileSearch } from "lucide-react";
import { PlaceholderPage } from "../components/ui/PlaceholderPage";

export function FindingDetailsPage() {
  const { scanId, findingId } = useParams();
  return (
    <PlaceholderPage
      title="Finding Details"
      phase="Phase 9"
      icon={FileSearch}
      description={`Evidence, impact, and remediation for finding ${findingId ?? "—"} (scan ${scanId ?? "—"}) will appear here.`}
    />
  );
}
