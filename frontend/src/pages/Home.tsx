import { Link } from 'react-router-dom';
import { ArrowRight, FileText, Scale, ShieldAlert, Sparkles } from 'lucide-react';
import { MODULES } from '../data/modules';
import { ModuleIcon } from '../components/ModuleIcon';
import { FlowChain } from '../components/ui';
import { RESPONSIBLE, WORKFLOW } from './content';

export default function Home() {
  return (
    <>
      <section className="hero"><div className="wrap">
        <div className="eyebrow" style={{ marginBottom: 12 }}>AI-powered web security assessment</div>
        <h1>Understand your web security posture — with evidence, not guesswork.</h1>
        <p className="lead">AI-IWSAP runs structured, non-destructive assessments against sites you are authorized to test, turns the evidence into prioritized findings, and uses AI to explain what matters and how to fix it.</p>
        <div className="row"><Link className="btn btn-primary" to="/register">Get Started <ArrowRight size={16} /></Link><Link className="btn" to="/how-it-works">How It Works</Link></div>
      </div></section>

      <section className="section"><div className="wrap grid g3">
        <div className="card"><ShieldAlert color="var(--accent)" /><h3 style={{ marginTop: 10 }}>The problem</h3><p className="muted">Security misconfigurations are common, scattered across layers, and hard to interpret for non-specialists.</p></div>
        <div className="card"><Scale color="var(--accent)" /><h3 style={{ marginTop: 10 }}>What it provides</h3><p className="muted">A repeatable assessment, a project-defined security score, clear findings and a history to track progress.</p></div>
        <div className="card"><Sparkles color="var(--accent)" /><h3 style={{ marginTop: 10 }}>AI-assisted diagnosis</h3><p className="muted">AI explains findings and guides remediation. The technical evidence always comes from the assessment engine.</p></div>
      </div></section>

      <section className="section alt"><div className="wrap">
        <h2>High-level workflow</h2><p className="muted">Eight steps from authorized target to security report.</p>
        <FlowChain steps={WORKFLOW} horizontal />
        <p style={{ marginTop: 16 }}><Link to="/how-it-works">See the methodology →</Link></p>
      </div></section>

      <section className="section"><div className="wrap">
        <h2>Eight initial security assessment areas</h2>
        <div className="grid g4" style={{ marginTop: 16 }}>
          {MODULES.map((m) => <Link key={m.id} to={`/security-checks/${m.id}`} className="chip"><ModuleIcon id={m.id} />{m.name}</Link>)}
        </div>
      </div></section>

      <section className="section alt"><div className="wrap grid g2">
        <div className="card"><Sparkles color="var(--accent)" /><h3 style={{ marginTop: 10 }}>AI-assisted diagnosis</h3><p className="muted">Structured findings and risk context are passed to Qwen 3 for explanation and remediation guidance.</p><Link to="/ai-diagnosis">Learn more →</Link></div>
        <div className="card"><FileText color="var(--accent)" /><h3 style={{ marginTop: 10 }}>Security reporting</h3><p className="muted">Each assessment produces a structured report: summary, findings, evidence, recommendations and limitations.</p></div>
      </div></section>

      <section className="section"><div className="wrap">
        <div className="notice"><b style={{ color: 'var(--text)' }}>Responsible use. </b>{RESPONSIBLE}</div>
        <div className="row" style={{ marginTop: 24 }}><Link className="btn btn-primary" to="/register">Get Started <ArrowRight size={16} /></Link><Link className="btn" to="/about">About the project</Link></div>
      </div></section>
    </>
  );
}
