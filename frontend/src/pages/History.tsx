import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getAssessments, reportIdFor } from '../services/api';
import { useData } from '../hooks/useData';
import { Loading, PageHead, StatusBadge } from '../components/ui';
import { fmtDate, total } from '../lib/format';

export default function History() {
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [st, setSt] = useState('all');
  const as = useData(getAssessments, []);
  if (!as) return <Loading />;
  const rows = as.filter((a) => a.target.toLowerCase().includes(q.toLowerCase()) && (st === 'all' || a.status === st));
  return (
    <div className="stack">
      <PageHead title="Scan History" sub="All previous assessments." actions={<Link className="btn btn-primary btn-sm" to="/assessment/new">New Assessment</Link>} />
      <div className="row">
        <input className="input" style={{ maxWidth: 320 }} placeholder="Search by target…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" />
        <select style={{ width: 160 }} value={st} onChange={(e) => setSt(e.target.value)} aria-label="Status"><option value="all">All statuses</option><option value="completed">Completed</option><option value="running">Running</option><option value="failed">Failed</option></select>
      </div>
      <div className="tablewrap"><table>
        <thead><tr><th>Target</th><th>Assessment date</th><th>Security score</th><th>Findings</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>{rows.map((a) => { const rid = reportIdFor(a.id); return (
          <tr key={a.id} className="click" onClick={() => nav(`/assessment/results?id=${a.id}`)}>
            <td>{a.target}</td><td>{fmtDate(a.date)}</td><td><b>{a.score}</b></td><td>{total(a.counts)}</td><td><StatusBadge s={a.status} /></td>
            <td onClick={(e) => e.stopPropagation()}><div className="row">
              <Link className="btn btn-sm" to={`/assessment/results?id=${a.id}`}>View</Link>
              {rid && <Link className="btn btn-sm" to={`/reports/${rid}`}>Report</Link>}
              <Link className="btn btn-sm" to={`/compare?b=${a.id}`}>Compare</Link></div></td>
          </tr>); })}
          {!rows.length && <tr><td colSpan={6} className="muted">No assessments match your search.</td></tr>}</tbody>
      </table></div>
    </div>
  );
}
