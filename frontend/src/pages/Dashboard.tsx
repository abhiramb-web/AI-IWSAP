import { Link, useNavigate } from 'react-router-dom';
import { FileText, GitCompare, PlusCircle, Sparkles } from 'lucide-react';
import { getAssessments, getReports } from '../services/api';
import { useData } from '../hooks/useData';
import { useAuth } from '../context/AuthContext';
import { Loading, PageHead, ScoreNote, ScoreRing, SeverityBars, StatusBadge } from '../components/ui';
import { fmtDay, total } from '../lib/format';

export default function Dashboard() {
  const { user } = useAuth();
  const nav = useNavigate();
  const data = useData(() => Promise.all([getAssessments(), getReports()]), []);
  if (!data) return <Loading />;
  const [as, reports] = data;
  const latest = as[0];
  const findings = as.reduce((n, a) => n + total(a.counts), 0);
  const hc = as.reduce((n, a) => n + a.counts.critical + a.counts.high, 0);
  const stats: [string, number][] = [['Total Assessments', as.length], ['Total Findings', findings], ['High / Critical Findings', hc], ['Reports Generated', reports.length]];
  const quick: [string, string, typeof PlusCircle][] = [
    ['Start new assessment', '/assessment/new', PlusCircle], ['Compare scans', '/compare', GitCompare],
    ['Latest AI diagnosis', '/ai-diagnosis', Sparkles], ['View reports', '/reports', FileText]
  ];
  return (
    <div className="stack">
      <PageHead title={`Welcome back, ${user?.name.split(' ')[0] ?? ''}`} sub="Here is your security assessment overview."
        actions={<Link className="btn btn-primary" to="/assessment/new"><PlusCircle size={16} /> New Assessment</Link>} />
      <div className="grid g4 keep2">
        {stats.map(([l, v]) => <div className="card stat" key={l}><div className="v">{v}</div><div className="l">{l}</div></div>)}
      </div>
      <div className="grid" style={{ gridTemplateColumns: 'minmax(0,2fr) minmax(0,1fr)' }}>
        <div>
          <div className="row between" style={{ marginBottom: 10 }}><h2 style={{ margin: 0 }}>Recent assessments</h2><Link to="/history" className="small">View all</Link></div>
          <div className="tablewrap"><table>
            <thead><tr><th>Target</th><th>Date</th><th>Score</th><th>Findings</th><th>Status</th></tr></thead>
            <tbody>{as.slice(0, 4).map((a) => (
              <tr key={a.id} className="click" onClick={() => nav(`/assessment/results?id=${a.id}`)}>
                <td><Link to={`/assessment/results?id=${a.id}`} onClick={(e) => e.stopPropagation()}>{a.target}</Link></td>
                <td>{fmtDay(a.date)}</td><td><b>{a.score}</b></td><td>{total(a.counts)}</td><td><StatusBadge s={a.status} /></td>
              </tr>))}</tbody>
          </table></div>
        </div>
        <div className="card stack">
          <h2 style={{ margin: 0 }}>Security posture</h2>
          <div className="row"><ScoreRing score={latest.score} /><div><div className="muted small">{latest.target}</div><b>{latest.risk} risk</b></div></div>
          <SeverityBars counts={latest.counts} />
          <ScoreNote />
        </div>
      </div>
      <div><h2>Quick actions</h2>
        <div className="grid g4 keep2">{quick.map(([l, to, I]) => <Link key={l} to={to} className="card row"><I size={18} color="var(--accent)" />{l}</Link>)}</div>
      </div>
    </div>
  );
}
