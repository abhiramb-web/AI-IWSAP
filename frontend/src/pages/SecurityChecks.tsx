import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { getModule, getModules } from '../services/api';
import { useData } from '../hooks/useData';
import { useAuth } from '../context/AuthContext';
import { ModuleIcon } from '../components/ModuleIcon';
import { Loading, NotFound } from '../components/ui';
import type { SecurityModule } from '../types';

const Sect = ({ t, items, text }: { t: string; items?: string[]; text?: string }) => (
  <div className="card"><h3>{t}</h3>{text ? <p className="muted" style={{ margin: 0 }}>{text}</p> : <ul className="clean muted">{items?.map((i) => <li key={i}>{i}</li>)}</ul>}</div>
);

function Detail({ m, base }: { m: SecurityModule; base: string }) {
  return (
    <div className="stack">
      <Link to={base} className="row small"><ArrowLeft size={14} /> All security checks</Link>
      <div className="row"><span className="mono-ic"><ModuleIcon id={m.id} /></span><div><h1 style={{ margin: 0 }}>{m.name}</h1><div className="muted">{m.summary}</div></div></div>
      <div className="notice">General module information — this is what AI-IWSAP checks, not results for any specific target.</div>
      <div className="grid g2">
        <Sect t="Purpose" text={m.purpose} /><Sect t="What is checked" items={m.checks} />
        <Sect t="Evidence collected" items={m.evidence} /><Sect t="Possible findings" items={m.possibleFindings} />
        <Sect t="Security relevance" text={m.relevance} /><Sect t="Remediation concept" text={m.remediation} />
      </div>
    </div>
  );
}

/** Shared by the public site and the authenticated app (same path, different shell). */
export default function SecurityChecks() {
  const { module } = useParams();
  const { user } = useAuth();
  const mods = useData(getModules, []);
  const one = useData(() => (module ? getModule(module) : Promise.resolve(undefined)), [module]);
  const body = (() => {
    if (module) return one === null ? <Loading /> : one ? <Detail m={one} base="/security-checks" /> : <NotFound what="Module" />;
    if (!mods) return <Loading />;
    return (
      <>
        <div className="pagehead"><div>
          <div className="eyebrow">What AI-IWSAP checks</div><h1>Security Checks</h1>
          <p className="muted" style={{ margin: 0, maxWidth: 620 }}>Eight initial assessment modules. Select one to learn what it covers. These pages describe the checks; they are not scan results.</p>
        </div>
        {user ? <Link className="btn btn-primary" to="/assessment/new">New Assessment</Link> : <Link className="btn btn-primary" to="/register">Get Started</Link>}</div>
        <div className="grid g4">
          {mods.map((m) => (
            <Link key={m.id} to={`/security-checks/${m.id}`} className="card">
              <span className="mono-ic" style={{ marginBottom: 12 }}><ModuleIcon id={m.id} /></span>
              <h3>{m.name}</h3><p className="muted small" style={{ margin: 0 }}>{m.summary}</p>
            </Link>
          ))}
        </div>
      </>
    );
  })();
  return user ? body : <div className="wrap section">{body}</div>;
}
