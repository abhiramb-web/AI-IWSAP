import { useSearchParams } from 'react-router-dom';
import { getAssessments, getFindings } from '../services/api';
import { useData } from '../hooks/useData';
import { Loading, PageHead, SeverityBadge } from '../components/ui';
import { fmtDay, SEV_LABEL, scoreColor } from '../lib/format';
import { SEVERITIES } from '../types';

const Delta = ({ v, goodWhenUp }: { v: number; goodWhenUp: boolean }) => (
  <b style={{ color: v === 0 ? 'var(--muted)' : (v > 0) === goodWhenUp ? 'var(--good)' : 'var(--critical)' }}>{v > 0 ? '+' : ''}{v}</b>);

export default function Compare() {
  const [sp, setSp] = useSearchParams();
  const as = useData(getAssessments, []);
  const aId = sp.get('a'), bId = sp.get('b');
  const ids = as ? { a: aId ?? as.find((x) => x.id !== bId && x.target === as.find((y) => y.id === bId)?.target)?.id ?? as[as.length - 1].id, b: bId ?? as[0].id } : null;
  const fa = useData(() => (ids ? getFindings(ids.a) : Promise.resolve([])), [ids?.a]);
  const fb = useData(() => (ids ? getFindings(ids.b) : Promise.resolve([])), [ids?.b]);
  if (!as || !ids || !fa || !fb) return <Loading />;
  const A = as.find((x) => x.id === ids.a)!, B = as.find((x) => x.id === ids.b)!;
  const ka = new Set(fa.map((f) => f.key)), kb = new Set(fb.map((f) => f.key));
  const resolved = fa.filter((f) => !kb.has(f.key)), added = fb.filter((f) => !ka.has(f.key)), same = fb.filter((f) => ka.has(f.key));
  const sel = (k: 'a' | 'b') => (
    <select value={ids[k]} onChange={(e) => setSp({ a: k === 'a' ? e.target.value : ids.a, b: k === 'b' ? e.target.value : ids.b })} aria-label={k === 'a' ? 'Baseline' : 'Comparison'}>
      {as.map((x) => <option key={x.id} value={x.id}>{x.target} — {fmtDay(x.date)}</option>)}</select>);
  const List = ({ t, items }: { t: string; items: typeof fa }) => (
    <div className="card"><h3>{t} ({items.length})</h3>{items.length ? items.map((f) => <p key={f.id} className="small" style={{ margin: '6px 0' }}><SeverityBadge s={f.severity} /> {f.title}</p>) : <p className="muted small" style={{ margin: 0 }}>None</p>}</div>);
  return (
    <div className="stack">
      <PageHead title="Compare Scans" sub="Track how security posture changes over time." />
      <div className="grid g2"><div><label className="f">Baseline (earlier)</label>{sel('a')}</div><div><label className="f">Comparison (later)</label>{sel('b')}</div></div>
      <div className="grid g3">
        <div className="card stat"><div className="l">Security score</div><div className="v" style={{ color: scoreColor(B.score) }}>{A.score} → {B.score}</div><Delta v={B.score - A.score} goodWhenUp /></div>
        <div className="card stat"><div className="l">Total findings</div><div className="v">{fa.length} → {fb.length}</div><Delta v={fb.length - fa.length} goodWhenUp={false} /></div>
        <div className="card stat"><div className="l">Risk level</div><div className="v">{A.risk} → {B.risk}</div></div>
      </div>
      <div className="tablewrap"><table>
        <thead><tr><th>Severity</th><th>Baseline</th><th>Comparison</th><th>Change</th></tr></thead>
        <tbody>{SEVERITIES.map((s) => <tr key={s}><td>{SEV_LABEL[s]}</td><td>{A.counts[s]}</td><td>{B.counts[s]}</td><td><Delta v={B.counts[s] - A.counts[s]} goodWhenUp={false} /></td></tr>)}</tbody>
      </table></div>
      <div className="grid g3"><List t="Improved (resolved)" items={resolved} /><List t="Unchanged" items={same} /><List t="New findings" items={added} /></div>
    </div>
  );
}
