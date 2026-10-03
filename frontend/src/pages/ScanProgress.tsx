import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Check, Circle, Loader2 } from 'lucide-react';
import { MODULES } from '../data/modules';
import { PageHead } from '../components/ui';
import type { ModuleId } from '../types';

export default function ScanProgress() {
  const st = useLocation().state as { target?: string; modules?: ModuleId[] } | null;
  const target = st?.target ?? 'https://example.com';
  const mods = MODULES.filter((m) => (st?.modules ?? MODULES.map((x) => x.id)).includes(m.id));
  const steps = ['Target Validation', ...mods.map((m) => m.name)];
  const [done, setDone] = useState(0);
  useEffect(() => {
    if (done >= steps.length) return;
    const id = setTimeout(() => setDone((d) => d + 1), 900);
    return () => clearTimeout(id);
  }, [done, steps.length]);
  const pct = Math.round((done / steps.length) * 100);
  const finished = done >= steps.length;
  return (
    <div className="stack" style={{ maxWidth: 760 }}>
      <PageHead title="Assessment in Progress" sub={<span className="mono">{target}</span>} />
      <div className="notice">Simulated progress for demonstration. No real scan is performed in this phase.</div>
      <div className="card stack">
        <div className="row between"><b>{pct}%</b><span className="muted small">{done} of {steps.length} completed · {steps.length - done} remaining</span></div>
        <div className="bar" style={{ color: 'var(--accent)' }}><i style={{ width: `${pct}%`, transition: 'width .4s' }} /></div>
        <div className="muted small">{finished ? 'Assessment complete' : `Current: ${steps[done]}`}</div>
        <div className="pipe">
          {steps.map((s, i) => (
            <div className="step" key={s}>
              {i < done ? <Check size={18} color="var(--good)" /> : i === done ? <Loader2 size={18} color="var(--accent)" className="spin" /> : <Circle size={18} color="var(--muted)" />}
              <span style={{ color: i > done ? 'var(--muted)' : undefined }}>{s}</span>
            </div>))}
        </div>
      </div>
      <div className="row">
        {finished ? <Link className="btn btn-primary" to="/assessment/results?id=a1001">View Results</Link> : <button className="btn" disabled>View Results</button>}
        <Link className="btn btn-ghost" to="/assessment/new">{finished ? 'New Assessment' : 'Cancel'}</Link>
      </div>
    </div>
  );
}
