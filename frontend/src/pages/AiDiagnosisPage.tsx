import { useParams } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { PlaceholderPage } from "../components/ui/PlaceholderPage";

export function AiDiagnosisPage() {
  const { scanId } = useParams();
  return (
    <PlaceholderPage
      title="AI Diagnosis"
      phase="Phase 10"
      icon={Sparkles}
      description={`AI-generated interpretation for scan ${scanId ?? "—"}, clearly separated from observed evidence, will appear here.`}
    />
  );
}
