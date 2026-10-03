import { Link } from 'react-router-dom';
import { getReports } from '../services/api';
import { useData } from '../hooks/useData';
import { Loading, PageHead, PdfButton, StatusBadge } from '../components/ui';
import { fmtDay } from '../lib/format';

export default function Reports() {
  const rs = useData(getReports, []);
  if (!rs) return <Loading />;
  return (
    <div className="stack">
      <PageHead title="Reports" sub="Security assessment reports generated from completed assessments." />
      <div className="tablewrap"><table>
        <thead><tr><th>Target</th><th>Assessment date</th><th>Score</th><th>Findings</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>{rs.map((r) => (
          <tr key={r.id}><td>{r.target}</td><td>{fmtDay(r.date)}</td><td><b>{r.score}</b></td><td>{r.findingCount}</td><td><StatusBadge s={r.status} /></td>
            <td><div className="row"><Link className="btn btn-sm" to={`/reports/${r.id}`}>View Report</Link><PdfButton /></div></td></tr>))}</tbody>
      </table></div>
    </div>
  );
}
