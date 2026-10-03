import { Link } from 'react-router-dom';
import { FlowChain } from '../components/ui';
import { WORKFLOW } from './content';

const DETAIL = [
  'You provide the URL of a system you are authorized to assess and confirm authorization.',
  'The target is checked for a valid, reachable web address before anything runs.',
  'Selected modules run safe, non-destructive checks in a defined order.',
  'Headers, certificates, records and files are stored as evidence.',
  'Raw results are converted into consistent findings with severity and status.',
  'A project-defined score and risk level summarise the posture.',
  'Qwen 3 explains the findings and suggests remediation, based only on the evidence.',
  'Everything is compiled into a structured security report.'
];

export default function HowItWorks() {
  return (
    <div className="wrap section">
      <div className="eyebrow">Methodology</div><h1>How It Works</h1>
      <p className="muted" style={{ maxWidth: 640 }}>AI-IWSAP separates technical assessment from AI explanation, so every conclusion traces back to collected evidence.</p>
      <div style={{ margin: '24px 0' }}><FlowChain steps={WORKFLOW} horizontal /></div>
      <div className="grid g2">
        {WORKFLOW.map((s, i) => <div className="card" key={s}><div className="eyebrow">Step {i + 1}</div><h3>{s}</h3><p className="muted" style={{ margin: 0 }}>{DETAIL[i]}</p></div>)}
      </div>
      <p style={{ marginTop: 24 }}><Link className="btn btn-primary" to="/login">Login to start</Link></p>
    </div>
  );
}
