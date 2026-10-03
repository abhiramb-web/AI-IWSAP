import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import PublicLayout from './components/PublicLayout';
import AppLayout from './components/AppLayout';
import Home from './pages/Home';
import HowItWorks from './pages/HowItWorks';
import About from './pages/About';
import Auth from './pages/Auth';
import SecurityChecks from './pages/SecurityChecks';
import AiDiagnosisInfo from './pages/AiDiagnosisInfo';
import AiDiagnosis from './pages/AiDiagnosis';
import Dashboard from './pages/Dashboard';
import NewScan from './pages/NewScan';
import ScanProgress from './pages/ScanProgress';
import ScanResults from './pages/ScanResults';
import Findings from './pages/Findings';
import FindingDetails from './pages/FindingDetails';
import Reports from './pages/Reports';
import SecurityReport from './pages/SecurityReport';
import History from './pages/History';
import Compare from './pages/Compare';
import Settings from './pages/Settings';

function RequireAuth() {
  const { user } = useAuth();
  const loc = useLocation();
  return user ? <Outlet /> : <Navigate to="/login" state={{ from: loc.pathname + loc.search }} replace />;
}
// Shared paths (/security-checks, /ai-diagnosis) render inside the app shell when logged in, otherwise the public shell.
const AdaptiveLayout = () => (useAuth().user ? <AppLayout /> : <PublicLayout />);
const AiDiagnosisRoute = () => (useAuth().user ? <AiDiagnosis /> : <AiDiagnosisInfo />);

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/about" element={<About />} />
        <Route path="/login" element={<Auth mode="login" />} />
        <Route path="/register" element={<Auth mode="register" />} />
      </Route>
      <Route element={<AdaptiveLayout />}>
        <Route path="/security-checks" element={<SecurityChecks />} />
        <Route path="/security-checks/:module" element={<SecurityChecks />} />
        <Route path="/ai-diagnosis" element={<AiDiagnosisRoute />} />
      </Route>
      <Route element={<RequireAuth />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/assessment/new" element={<NewScan />} />
          <Route path="/assessment/progress" element={<ScanProgress />} />
          <Route path="/assessment/results" element={<ScanResults />} />
          <Route path="/history" element={<History />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/findings" element={<Findings />} />
          <Route path="/findings/:id" element={<FindingDetails />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/reports/:id" element={<SecurityReport />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
