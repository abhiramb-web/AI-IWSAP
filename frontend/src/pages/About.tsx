import { RESPONSIBLE } from './content';

export default function About() {
  return (
    <div className="wrap section" style={{ maxWidth: 780 }}>
      <div className="eyebrow">About</div><h1>About AI-IWSAP</h1>
      <p className="muted">AI-IWSAP (AI-powered Intelligent Web Security Assessment Platform) is a project that combines a structured, evidence-based web security assessment with AI-assisted explanation. It aims to make security posture understandable and trackable over time.</p>
      <div className="card"><h3>Responsible use</h3><p className="muted" style={{ margin: 0 }}>{RESPONSIBLE}</p></div>
      <div className="card" style={{ marginTop: 16 }}><h3>Project status</h3><p className="muted" style={{ margin: 0 }}>This build is a frontend prototype. Assessments, AI output and reports shown here use mock data.</p></div>
    </div>
  );
}
