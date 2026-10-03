import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { MODULES } from '../data/modules';
import { ModuleIcon } from '../components/ModuleIcon';
import { PageHead } from '../components/ui';
import { startAssessment } from '../services/api';
import type { ModuleId } from '../types';

const ALL = MODULES.map((m) => m.id);

export default function NewScan() {
  const nav = useNavigate();
  const [target, setTarget] = useState('');
  const [auth, setAuth] = useState(false);
  const [mode, setMode] = useState<'standard' | 'custom'>('standard');
  const [sel, setSel] = useState<ModuleId[]>(ALL);
  const [err, setErr] = useState('');

  const toggle = (id: ModuleId) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    let ok = false;
    try { const u = new URL(target.trim()); ok = u.protocol === 'http:' || u.protocol === 'https:'; } catch { ok = false; }
    if (!ok) return setErr('Enter a valid URL starting with http:// or https://');
    if (!auth) return setErr('You must confirm that you are authorized to assess this target.');
    const modules = mode === 'standard' ? ALL : sel;
    if (!modules.length) return setErr('Select at least one module.');
    setErr('');
    await startAssessment({ target: target.trim(), modules });
    nav('/assessment/progress', { state: { target: target.trim(), modules } });
  };

  return (
    <form onSubmit={submit} className="stack" style={{ maxWidth: 780 }}>
      <PageHead title="New Security Assessment" sub="Only assess targets you own or are explicitly authorized to test." />
      <div className="card"><label className="f" htmlFor="t">Authorized Target URL</label>
        <input id="t" className="input" placeholder="https://example.com" value={target} onChange={(e) => setTarget(e.target.value)} />
        <label className="row" style={{ marginTop: 14, gap: 10, cursor: 'pointer' }}>
          <input type="checkbox" checked={auth} onChange={(e) => setAuth(e.target.checked)} /> I confirm that I have authorization to assess this target.
        </label>
      </div>
      <div className="card stack">
        <h3 style={{ margin: 0 }}>Assessment configuration</h3>
        <div className="grid g2">
          {([['standard', 'Standard Assessment', 'Runs all eight available modules.'], ['custom', 'Custom Assessment', 'Choose individual modules.']] as const).map(([k, t, d]) => (
            <label key={k} className="card click" style={{ borderColor: mode === k ? 'var(--accent)' : undefined }}>
              <div className="row"><input type="radio" name="mode" checked={mode === k} onChange={() => setMode(k)} /><b>{t}</b></div><div className="muted small">{d}</div>
            </label>))}
        </div>
        <div className="grid g2">
          {MODULES.map((m) => (
            <label key={m.id} className="chip" style={{ opacity: mode === 'standard' ? 0.6 : 1 }}>
              <input type="checkbox" disabled={mode === 'standard'} checked={mode === 'standard' || sel.includes(m.id)} onChange={() => toggle(m.id)} />
              <ModuleIcon id={m.id} size={16} />{m.name}
            </label>))}
        </div>
      </div>
      {err && <div className="err">{err}</div>}
      <div><button className="btn btn-primary">Start Assessment</button></div>
    </form>
  );
}
