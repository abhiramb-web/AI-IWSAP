import { useParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { PlaceholderPage } from "../components/ui/PlaceholderPage";

export function ScanProgressPage() {
  const { scanId } = useParams();
  return (
    <PlaceholderPage
      title="Scan Progress"
      phase="Phase 7"
      icon={Loader2}
      description={`Live assessment progress for scan ${scanId ?? "—"} will appear here.`}
    />
  );
}
