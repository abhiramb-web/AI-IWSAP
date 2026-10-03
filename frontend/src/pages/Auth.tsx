import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Auth({ mode }: { mode: 'login' | 'register' }) {
  const { user, login } = useAuth();
  const nav = useNavigate();
  const from = (useLocation().state as { from?: string } | null)?.from ?? '/dashboard';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  if (user) return <Navigate to="/dashboard" replace />;
  const reg = mode === 'register';

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErr('Enter a valid email address.');
    if (pw.length < 6) return setErr('Password must be at least 6 characters.');
    if (reg && !name.trim()) return setErr('Enter your name.');
    login(email, reg ? name.trim() : undefined);
    nav(from, { replace: true });
  };

  return (
    <div className="wrap"><form className="card authbox stack" onSubmit={submit}>
      <div><h2>{reg ? 'Create your account' : 'Welcome back'}</h2><p className="muted small">Demo mode: any valid email and a 6+ character password will work. No real authentication yet.</p></div>
      {reg && <div><label className="f" htmlFor="n">Name</label><input id="n" className="input" value={name} onChange={(e) => setName(e.target.value)} /></div>}
      <div><label className="f" htmlFor="e">Email</label><input id="e" className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
      <div><label className="f" htmlFor="p">Password</label><input id="p" className="input" type="password" value={pw} onChange={(e) => setPw(e.target.value)} /></div>
      {err && <div className="err">{err}</div>}
      <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>{reg ? 'Create account' : 'Login'}</button>
      <p className="small muted" style={{ margin: 0 }}>{reg ? <>Already registered? <Link to="/login">Login</Link></> : <>New here? <Link to="/register">Get Started</Link></>}</p>
    </form></div>
  );
}
