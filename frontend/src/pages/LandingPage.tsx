import { LandingNavbar } from "../components/landing/LandingNavbar";
import { HeroSection } from "../components/landing/HeroSection";
import { CapabilitySection } from "../components/landing/CapabilitySection";
import { AboutSection } from "../components/landing/AboutSection";
import { AssessmentModules } from "../components/landing/AssessmentModules";
import { WorkflowSection } from "../components/landing/WorkflowSection";
import { RiskSection } from "../components/landing/RiskSection";
import { AiDiagnosisSection } from "../components/landing/AiDiagnosisSection";
import { ReportingSection } from "../components/landing/ReportingSection";
import { ResponsibleUse } from "../components/landing/ResponsibleUse";
import { CallToAction } from "../components/landing/CallToAction";
import { LandingFooter } from "../components/landing/LandingFooter";

export function LandingPage() {
  return (
    <div className="bg-canvas">
      <LandingNavbar />
      <main>
        <HeroSection />
        <CapabilitySection />
        <AboutSection />
        <AssessmentModules />
        <WorkflowSection />
        <RiskSection />
        <AiDiagnosisSection />
        <ReportingSection />
        <ResponsibleUse />
        <CallToAction />
      </main>
      <LandingFooter />
    </div>
  );
}
