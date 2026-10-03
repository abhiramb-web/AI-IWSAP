import { useState, type ReactNode } from 'react';
import { Download } from 'lucide-react';
import type { Severity } from '../types';
import { SEV_LABEL, scoreColor } from '../lib/format';

export const SeverityBadge = ({ s }: { s: Severity }) => <span className={`badge sev-${s}`}>{SEV_LABEL[s]}</span>;
export const StatusBadge = ({ s }: { s: string }) => <span className={`badge st-${s}`}>{s[0].toUpperCase() + s.slice(1)}</span>;
export const Loading = () => <p className="muted">Loading…</p>;
export const NotFound = ({ what }: { what: string }) => <div className="card"><h3>{what} not found</h3><p className="muted">The requested item does not exist in the mock data.</p></div>;

export function PageHead({ title, sub, actions }: { title: string; sub?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="pagehead">
      <div><h1>{title}</h1>{sub && <div className="muted">{sub}</div>}</div>
      {actions && <div className="row">{actions}</div>}
    </div>
  );
}

export function ScoreRing({ score }: { score: number }) {
  const r = 56, c = 2 * Math.PI * r;
  return (
    <div className="ring" role="img" aria-label={`Score ${score} out of 100`}>
      <svg viewBox="0 0 132 132" width="132" height="132">
        <circle cx="66" cy="66" r={r} fill="none" stroke="var(--line)" strokeWidth="10" />
        <circle cx="66" cy="66" r={r} fill="none" stroke={scoreColor(score)} strokeWidth="10" strokeLinecap="round"
          strokeDasharray={`${(score / 100) * c} ${c}`} transform="rotate(-90 66 66)" />
      </svg>
      <b style={{ color: scoreColor(score) }}>{score}</b>
    </div>
  );
}

export const ScoreNote = () => (
  <p className="small muted" style={{ margin: 0 }}>
    Based on AI-IWSAP&apos;s own scoring methodology. It is not an official or industry-certified score.
  </p>
);

/** Steps shown as a numbered chain. Used for methodology and AI workflow. */
export function FlowChain({ steps, horizontal }: { steps: string[]; horizontal?: boolean }) {
  return (
    <div className={`chain ${horizontal ? 'h' : ''}`}>
      {steps.map((s, i) => <div className="step" key={s}><span className="n">{i + 1}</span><span>{s}</span></div>)}
    </div>
  );
}

/** PDF generation is not implemented in this phase; shows an honest placeholder message. */
export function PdfButton() {
  const [msg, setMsg] = useState(false);
  return (
    <span>
      <button className="btn btn-sm" onClick={() => setMsg(true)}><Download size={14} /> Download PDF</button>
      {msg && <div className="notice" style={{ marginTop: 8 }}>PDF export will be connected in a later phase.</div>}
    </span>
  );
}

export const SeverityBars = ({ counts }: { counts: Record<Severity, number> }) => {
  const max = Math.max(1, ...Object.values(counts));
  return (
    <div className="stack" style={{ '--gap': '8px' } as React.CSSProperties}>
      {(Object.keys(counts) as Severity[]).map((s) => (
        <div key={s} className={`sev-${s}`}>
          <div className="row between small"><span style={{ color: 'var(--text)' }}>{SEV_LABEL[s]}</span><b>{counts[s]}</b></div>
          <div className="bar"><i style={{ width: `${(counts[s] / max) * 100}%` }} /></div>
        </div>
      ))}
    </div>
  );
};
