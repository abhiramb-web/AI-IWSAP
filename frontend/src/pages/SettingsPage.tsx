import { Settings as SettingsIcon } from "lucide-react";
import { PlaceholderPage } from "../components/ui/PlaceholderPage";

export function SettingsPage() {
  return (
    <PlaceholderPage
      title="Settings"
      phase="A later phase"
      icon={SettingsIcon}
      description="Profile and account settings will appear here."
    />
  );
}
