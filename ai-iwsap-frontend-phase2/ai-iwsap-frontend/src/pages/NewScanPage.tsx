import { PlusCircle } from "lucide-react";
import { PlaceholderPage } from "../components/ui/PlaceholderPage";

export function NewScanPage() {
  return (
    <PlaceholderPage
      title="New Security Assessment"
      phase="Phase 6"
      icon={PlusCircle}
      description="The target URL form and authorization confirmation will be built here."
    />
  );
}
