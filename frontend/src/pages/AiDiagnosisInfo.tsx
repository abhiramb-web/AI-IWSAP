import { Link } from 'react-router-dom';
import { FlowChain } from '../components/ui';
import { AI_FLOW } from './content';

export default function AiDiagnosisInfo() {
  return (
    <div className="wrap section">
      <div className="eyebrow">AI-assisted diagnosis</div><h1>AI Diagnosis</h1>
      <p className="muted" style={{ maxWidth: 680 }}>The assessment engine performs the technical checks and collects the evidence. Qwen 3, run through Ollama, then helps interpret structured findings, explain their meaning and suggest remediation.</p>
      <div style={{ margin: '24px 0' }}><FlowChain steps={AI_FLOW} /></div>
      <div className="grid g2">
        <div className="card"><h3>What the AI does</h3><ul className="clean muted"><li>Explains findings in plain language</li><li>Adds context about why they matter</li><li>Suggests prioritized remediation steps</li></ul></div>
        <div className="card"><h3>What the AI does not do</h3><ul className="clean muted"><li>It does not scan or test the target</li><li>It does not discover vulnerabilities on its own</li><li>It does not replace professional review</li></ul></div>
      </div>
      <p style={{ marginTop: 24 }}><Link className="btn btn-primary" to="/register">Get Started</Link></p>
    </div>
  );
}
