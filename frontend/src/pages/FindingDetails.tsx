import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { MODULES } from '../data/modules';
import { getFinding } from '../services/api';
import { useData } from '../hooks/useData';
import { Loading, NotFound, SeverityBadge, StatusBadge } from '../components/ui';

export default function FindingDetails() {
  const { id = '' } = useParams();
  const f = useData(() => getFinding(id), [id]);
  if (f === null) return <Loading />;
  if (!f) return <NotFound what="Finding" />;
  const mod = MODULES.find((m) => m.id === f.moduleId);
  const Block = ({ t, children }: { t: string; children: React.ReactNode }) => <div className="card"><h3>{t}</h3>{children}</div>;
  return (
    <div className="stack" style={{ maxWidth: 860 }}>
      <Link to={`/assessment/results?id=${f.assessmentId}`} className="row small"><ArrowLeft size={14} /> Back to results</Link>
      <div><h1>{f.title}</h1>
        <div className="row"><SeverityBadge s={f.severity} /><StatusBadge s={f.status} /><Link to={`/security-checks/${f.moduleId}`} className="small">{mod?.name}</Link></div></div>
      <Block t="Description"><p className="muted" style={{ margin: 0 }}>{f.description}</p></Block>
      <Block t="Technical evidence"><div className="pre">{f.evidence}</div></Block>
      <Block t="Security impact"><p className="muted" style={{ margin: 0 }}>{f.impact}</p></Block>
      <Block t="Recommendation"><p className="muted" style={{ margin: 0 }}>{f.recommendation}</p></Block>
      <Block t="Technical details"><div className="pre">{f.technical.join('\n')}</div></Block>
      <div><Link className="btn btn-primary" to={`/ai-diagnosis?id=${f.assessmentId}`}>View AI Diagnosis</Link></div>
    </div>
  );
}
