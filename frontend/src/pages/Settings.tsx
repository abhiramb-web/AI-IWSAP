import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PageHead } from '../components/ui';
import { RESPONSIBLE } from './content';

export default function Settings() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const [saved, setSaved] = useState('');
  const save = (what: string) => setSaved(`${what} saved (demo only — not persisted to a backend).`);
  return (
    <div className="stack" style={{ maxWidth: 760 }}>
      <PageHead title="Settings" />
      {saved && <div className="notice">{saved}</div>}
      <div className="card stack"><h3 style={{ margin: 0 }}>ACCOUNT</h3>
        <div><label className="f" htmlFor="sn">Name</label><input id="sn" className="input" defaultValue={user?.name} /></div>
        <div><label className="f" htmlFor="se">Email</label><input id="se" className="input" defaultValue={user?.email} /></div>
        <div><button className="btn btn-sm" onClick={() => save('Profile')}>Save profile</button></div></div>
      <div className="card stack"><h3 style={{ margin: 0 }}>SECURITY</h3>
        <div><label className="f" htmlFor="cp">Change password</label><input id="cp" type="password" className="input" placeholder="New password" /></div>
        <div className="row"><button className="btn btn-sm" onClick={() => save('Password')}>Update password</button>
          <button className="btn btn-sm" onClick={() => { logout(); nav('/login'); }}>Log out</button></div></div>
      <div className="card stack"><h3 style={{ margin: 0 }}>PREFERENCES</h3>
        <div><label className="f" htmlFor="th">Theme</label><select id="th" defaultValue="dark"><option value="dark">Dark</option><option disabled>Light (coming later)</option></select></div>
        <label className="row"><input type="checkbox" defaultChecked /> Email me when an assessment completes</label>
        <div><label className="f" htmlFor="dm">Default assessment mode</label><select id="dm" defaultValue="standard"><option value="standard">Standard Assessment</option><option value="custom">Custom Assessment</option></select></div>
        <div><button className="btn btn-sm" onClick={() => save('Preferences')}>Save preferences</button></div></div>
      <div className="card"><h3>ABOUT</h3><p className="muted small">AI-IWSAP frontend v0.4.0 (prototype, mock data).</p><p className="muted small" style={{ margin: 0 }}>{RESPONSIBLE}</p></div>
    </div>
  );
}
