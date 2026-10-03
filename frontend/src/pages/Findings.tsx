import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MODULES } from '../data/modules';
import { getAssessment, getFindings } from '../services/api';
import { useData } from '../hooks/useData';
import { Loading, PageHead, SeverityBadge, StatusBadge } from '../components/ui';
import { fmtDay, SEV_LABEL } from '../lib/format';
import { SEVERITIES, type Severity } from '../types';

export default function Findings() {
  const [sev, setSev] = useState<Severity | 'all'>('all');
  const data = useData(async () => { const a = await getAssessment(); return a ? { a, fs: await getFindings(a.id) } : undefined; }, []);
  if (!data) return <Loading />;
  const rows = data.fs.filter((f) => sev === 'all' || f.severity === sev);
  return (
    <div className="stack">
      <PageHead title="Findings" sub={<>Latest assessment: <span className="mono">{data.a.target}</span> · {fmtDay(data.a.date)}</>}
        actions={<select value={sev} onChange={(e) => setSev(e.target.value as Severity | 'all')} aria-label="Filter by severity">
          <option value="all">All severities</option>{SEVERITIES.map((s) => <option key={s} value={s}>{SEV_LABEL[s]}</option>)}</select>} />
      <div className="tablewrap"><table>
        <thead><tr><th>Finding</th><th>Severity</th><th>Module</th><th>Status</th></tr></thead>
        <tbody>{rows.map((f) => (
          <tr key={f.id}><td><Link to={`/findings/${f.id}`}>{f.title}</Link></td><td><SeverityBadge s={f.severity} /></td>
            <td>{MODULES.find((m) => m.id === f.moduleId)?.name}</td><td><StatusBadge s={f.status} /></td></tr>))}
          {!rows.length && <tr><td colSpan={4} className="muted">No findings match this filter.</td></tr>}</tbody>
      </table></div>
    </div>
  );
}
