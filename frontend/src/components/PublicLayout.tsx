import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Menu, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Brand = ({ to = '/' }: { to?: string }) => (
  <Link to={to} className="brand"><ShieldCheck size={24} /><span className="lbl">AI-IWSAP</span></Link>
);

const LINKS = [['/', 'Home'], ['/how-it-works', 'How It Works'], ['/security-checks', 'Security Checks'], ['/ai-diagnosis', 'AI Diagnosis'], ['/about', 'About']];

export default function PublicLayout() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  return (
    <>
      <header className={`pubnav ${open ? 'open' : ''}`}>
        <div className="wrap in">
          <Brand />
          <nav className="navlinks" onClick={() => setOpen(false)}>
            {LINKS.map(([to, l]) => <NavLink key={to} to={to} end={to === '/'}>{l}</NavLink>)}
          </nav>
          <div className="navright" onClick={() => setOpen(false)}>
            {user ? <Link className="btn btn-primary" to="/dashboard">Go to Dashboard</Link> : <>
              <Link className="btn btn-ghost" to="/login">Login</Link>
              <Link className="btn btn-primary" to="/register">Get Started</Link>
            </>}
          </div>
          <button className="burger" aria-label="Menu" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        </div>
      </header>
      <main><Outlet /></main>
      <footer className="footer"><div className="wrap row between">
        <span>© 2026 AI-IWSAP — AI-powered Intelligent Web Security Assessment Platform</span>
        <span>Only assess systems you are authorized to test.</span>
      </div></footer>
    </>
  );
}
