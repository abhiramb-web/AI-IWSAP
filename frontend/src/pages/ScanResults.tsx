import { Link, useSearchParams } from 'react-router-dom';
import { MODULES } from '../data/modules';
import { getAssessment, getFindings, reportIdFor } from '../services/api';
import { useData } from '../hooks/useData';
import { ModuleIcon } from '../components/ModuleIcon';
import { Loading, NotFound, PageHead, PdfButton, ScoreNote, ScoreRing, SeverityBadge, StatusBadge } from '../components/ui';
import { fmtDate, SEV_LABEL, total } from '../lib/format';
import { SEVERITIES } from '../types';

export default function ScanResults() {
  const id = useSearchParams()[0].get('id');
  const data = useData(async () => { const a = await getAssessment(id); return a ? { a, fs: await getFindings(a.id) } : undefined; }, [id]);
  if (data === null) return <Loading />;
  if (!data) return <NotFound what="Assessment" />;
  const { a, fs } = data;
  const rid = reportIdFor(a.id);
  return (
    <div className="stack">
      <PageHead title="Assessment Results" sub={<><span className="mono">{a.target}</span> · {fmtDate(a.date)}</>}
        actions={<>
          <Link className="btn btn-primary btn-sm" to={`/ai-diagnosis?id=${a.id}`}>AI Diagnosis</Link>
          {rid && <Link className="btn btn-sm" to={`/reports/${rid}`}>View Report</Link>}
          <PdfButton />
        </>} />
      <div className="grid" style={{ gridTemplateColumns: 'minmax(0,1fr) minmax(0,2fr)' }}>
        <div className="card stack">
          <div className="eyebrow">Project-defined Security Score</div>
          <div className="row"><ScoreRing score={a.score} /><div><div className="muted small">Risk level</div><b style={{ fontSize: '1.3rem' }}>{a.risk}</b><div><StatusBadge s={a.status} /></div></div></div>
          <ScoreNote />
        </div>
        <div className="grid g3 keep2" style={{ alignContent: 'start' }}>
          {SEVERITIES.map((s) => <div key={s} className={`card stat sev-${s}`}><div className="v">{a.counts[s]}</div><div className="l">{SEV_LABEL[s]}</div></div>)}
          <div className="card stat"><div className="v">{total(a.counts)}</div><div className="l">Total findings</div></div>
        </div>
      </div>
      <h2>Module summary</h2>
      <div className="grid g4">
        {MODULES.map((m) => {
          const n = fs.filter((f) => f.moduleId === m.id).length;
          return <div className="card row" key={m.id}><span className="mono-ic"><ModuleIcon id={m.id} /></span><div><b className="small">{m.name}</b><div className="small muted">{n} finding{n === 1 ? '' : 's'}</div></div></div>;
        })}
      </div>
      <h2>Detailed findings</h2>
      <div className="tablewrap"><table>
        <thead><tr><th>Finding</th><th>Severity</th><th>Module</th><th>Status</th></tr></thead>
        <tbody>{fs.map((f) => (
          <tr key={f.id}><td><Link to={`/findings/${f.id}`}>{f.title}</Link></td><td><SeverityBadge s={f.severity} /></td>
            <td>{MODULES.find((m) => m.id === f.moduleId)?.name}</td><td><StatusBadge s={f.status} /></td></tr>))}</tbody>
      </table></div>
    </div>
  );
}
