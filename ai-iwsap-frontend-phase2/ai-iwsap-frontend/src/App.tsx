import { Routes, Route } from "react-router-dom";
import { AppLayout } from "./components/layout/AppLayout";

import { LandingPage } from "./pages/LandingPage";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { DashboardPage } from "./pages/DashboardPage";
import { NewScanPage } from "./pages/NewScanPage";
import { ScanProgressPage } from "./pages/ScanProgressPage";
import { ScanResultsPage } from "./pages/ScanResultsPage";
import { FindingDetailsPage } from "./pages/FindingDetailsPage";
import { AiDiagnosisPage } from "./pages/AiDiagnosisPage";
import { ScanHistoryPage } from "./pages/ScanHistoryPage";
import { ScanComparisonPage } from "./pages/ScanComparisonPage";
import { SecurityReportPage } from "./pages/SecurityReportPage";
import { AiAssistantPage } from "./pages/AiAssistantPage";
import { SettingsPage } from "./pages/SettingsPage";
import { NotFoundPage } from "./pages/NotFoundPage";

// Routing only - no page content lives in this file. Public routes render
// standalone; everything else renders inside AppLayout (sidebar + navbar).
function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Authenticated app shell */}
      <Route element={<AppLayout />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/scan/new" element={<NewScanPage />} />
        <Route path="/scan/:scanId/progress" element={<ScanProgressPage />} />
        <Route path="/scan/:scanId/results" element={<ScanResultsPage />} />
        <Route
          path="/scan/:scanId/findings/:findingId"
          element={<FindingDetailsPage />}
        />
        <Route path="/scan/:scanId/diagnosis" element={<AiDiagnosisPage />} />
        <Route path="/history" element={<ScanHistoryPage />} />
        <Route path="/comparison" element={<ScanComparisonPage />} />
        <Route path="/reports/:scanId" element={<SecurityReportPage />} />
        <Route path="/assistant" element={<AiAssistantPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;
