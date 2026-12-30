import { Routes, Route } from "react-router-dom";
import { AppLayout } from "./components/layout/AppLayout";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";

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
import { ContactPage } from "./pages/ContactPage";
import { AdminRoute } from "./components/auth/AdminRoute";
import { AdminDashboardPage } from "./pages/AdminDashboardPage";
import { AdminUsersPage } from "./pages/AdminUsersPage";
import { AdminAssessmentsPage } from "./pages/AdminAssessmentsPage";

function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Protected application routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />

          {/* Website assessment */}
          <Route path="/scan/new" element={<NewScanPage />} />
          <Route
            path="/scan/:scanId/progress"
            element={<ScanProgressPage />}
          />
          <Route
            path="/scan/:scanId/results"
            element={<ScanResultsPage />}
          />
          <Route
            path="/scan/:scanId/findings/:findingId"
            element={<FindingDetailsPage />}
          />

          {/* Legacy AI Diagnosis - temporarily retained */}
          <Route
            path="/scan/:scanId/diagnosis"
            element={<AiDiagnosisPage />}
          />

          {/* New AI Security Analyst */}
          <Route
            path="/ai-analyst"
            element={<AiAssistantPage />}
          />
          <Route
            path="/scan/:scanId/analyst"
            element={<AiAssistantPage />}
          />

          {/* History and comparison */}
          <Route path="/history" element={<ScanHistoryPage />} />
          <Route path="/comparison" element={<ScanComparisonPage />} />

          {/* PDF reporting */}
          <Route
            path="/reports/:scanId"
            element={<SecurityReportPage />}
          />

          {/* Legacy AI Assistant - temporarily retained */}
          <Route path="/assistant" element={<AiAssistantPage />} />

          {/* Support */}
          <Route path="/contact" element={<ContactPage />} />

          {/* Settings */}
          <Route path="/settings" element={<SettingsPage />} />

                    {/* Administrator-only routes */}
          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route
              path="/admin/assessments"
              element={<AdminAssessmentsPage />}
            />
          </Route>
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;