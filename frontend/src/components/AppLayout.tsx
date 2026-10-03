import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Bell, Bug, ChevronLeft, ChevronRight, FileText, History, LayoutDashboard, ListChecks, LogOut, Menu, PlusCircle, Settings, Sparkles, User as UserIcon } from 'lucide-react';
import { Brand } from './PublicLayout';
import { useAuth } from '../context/AuthContext';

const NAV = [
  ['MAIN', [['/dashboard', 'Dashboard', LayoutDashboard]]],
  ['ASSESSMENT', [['/assessment/new', 'New Assessment', PlusCircle], ['/history', 'Scan History', History]]],
  ['ANALYSIS', [['/security-checks', 'Security Checks', ListChecks], ['/findings', 'Findings', Bug], ['/ai-diagnosis', 'AI Diagnosis', Sparkles]]],
  ['REPORTING', [['/reports', 'Reports', FileText]]],
  ['SYSTEM', [['/settings', 'Settings', Settings]]]
] as const;

const TITLES: [string, string][] = [
  ['/dashboard', 'Dashboard'], ['/assessment/new', 'New Assessment'], ['/assessment/progress', 'Assessment Progress'], ['/assessment/results', 'Assessment Results'],
  ['/history', 'Scan History'], ['/compare', 'Compare Scans'], ['/findings', 'Findings'], ['/security-checks', 'Security Checks'],
  ['/ai-diagnosis', 'AI Diagnosis'], ['/reports', 'Reports'], ['/settings', 'Settings']
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const nav = useNavigate();
  const [collapsed, setCollapsed] = useState(() => window.innerWidth < 1100);
  const [drawer, setDrawer] = useState(false);
  const [menu, setMenu] = useState(false);
  useEffect(() => { setDrawer(false); setMenu(false); window.scrollTo(0, 0); }, [pathname]);
  const title = TITLES.find(([p]) => pathname.startsWith(p))?.[1] ?? '';
  const initial = (user?.name ?? '?')[0].toUpperCase();

  return (
    <div className="app">
      <div className={`scrim ${drawer ? 'show' : ''}`} onClick={() => setDrawer(false)} />
      <aside className={`side ${collapsed ? 'collapsed' : ''} ${drawer ? 'open' : ''}`} aria-label="Primary">
        <Brand to="/dashboard" />
        {NAV.map(([group, items]) => (
          <div key={group}>
            <div className="sgroup">{group}</div>
            {items.map(([to, label, Icon]) => (
              <NavLink key={to} to={to} className="slink" title={label}><Icon size={18} /><span className="lbl">{label}</span></NavLink>
            ))}
          </div>
        ))}
        <div className="grow" />
        <button className="slink desktoponly" style={{ background: 'none', border: 0 }} onClick={() => setCollapsed(!collapsed)}>
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}<span className="lbl">Collapse</span>
        </button>
      </aside>
      <div className="main">
        <header className="topbar">
          <button className="iconbtn mobonly" aria-label="Open menu" onClick={() => setDrawer(true)}><Menu size={20} /></button>
          <div className="crumb">AI-IWSAP / <b>{title}</b></div>
          <div style={{ flex: 1 }} />
          <button className="iconbtn" aria-label="Notifications" onClick={() => nav('/history')} title="Notifications"><Bell size={18} /></button>
          <div style={{ position: 'relative' }}>
            <button className="avatar" aria-label="Profile menu" onClick={() => setMenu(!menu)}>{initial}</button>
            {menu && (
              <div className="menu">
                <div style={{ padding: '8px 10px' }}><b style={{ textTransform: 'capitalize' }}>{user?.name}</b><div className="small muted">{user?.email}</div></div>
                <Link to="/settings"><UserIcon size={15} /> Profile &amp; Settings</Link>
                <Link to="/"><LayoutDashboard size={15} /> Public website</Link>
                <button onClick={() => { logout(); nav('/'); }}><LogOut size={15} /> Log out</button>
              </div>
            )}
          </div>
        </header>
        <div className="content"><Outlet /></div>
      </div>
    </div>
  );
}
