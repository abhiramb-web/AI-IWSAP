import { Link, useSearchParams } from 'react-router-dom';
import { getAssessment, getDiagnosis, reportIdFor } from '../services/api';
import { useData } from '../hooks/useData';
import { Loading, NotFound, PageHead, SeverityBadge } from '../components/ui';
import { FlowChain } from '../components/ui';
import { fmtDate } from '../lib/format';
import { AI_FLOW } from './content';

export default function AiDiagnosis() {
  const id = useSearchParams()[0].get('id');
  const data = useData(async () => { const a = await getAssessment(id); return a ? { a, d: await getDiagnosis(a.id) } : undefined; }, [id]);
  if (data === null) return <Loading />;
  if (!data?.d) return <NotFound what="Diagnosis" />;
  const { a, d } = data;
  const rid = reportIdFor(a.id);
  return (
    <div className="stack">
      <PageHead title="AI-Assisted Diagnosis" sub={<><span className="mono">{a.target}</span> · {fmtDate(a.date)}</>}
        actions={<><Link className="btn btn-sm" to={`/assessment/results?id=${a.id}`}>View findings</Link>{rid && <Link className="btn btn-sm" to={`/reports/${rid}`}>View report</Link>}</>} />
      <div className="notice">Intended AI technology: <b>Qwen 3 via Ollama</b>. The text below is mock output. The AI explains evidence produced by the assessment engine; it does not discover vulnerabilities itself.</div>
      <FlowChain steps={AI_FLOW} horizontal />
      <div className="card"><h3>Overall diagnosis</h3><p className="muted" style={{ margin: 0 }}>{d.summary}</p></div>
      <h2>Key findings and why they matter</h2>
      <div className="grid g3">{d.keyFindings.map((k) => (
        <Link key={k.findingId} to={`/findings/${k.findingId}`} className="card"><SeverityBadge s={k.severity} /><h3 style={{ marginTop: 10 }}>{k.title}</h3><p className="muted small" style={{ margin: 0 }}>{k.why}</p></Link>))}</div>
      <div className="card"><h3>Recommended actions</h3><ol className="clean muted">{d.actions.map((x) => <li key={x}>{x}</li>)}</ol></div>
    </div>
  );
}
