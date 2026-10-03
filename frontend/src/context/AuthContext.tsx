import { createContext, useContext, useState, type ReactNode } from 'react';
import type { User } from '../types';

const KEY = 'aiiwsap.user';
interface Ctx { user: User | null; login: (email: string, name?: string) => void; logout: () => void }
const AuthCtx = createContext<Ctx>({ user: null, login: () => {}, logout: () => {} });

// Frontend-only mock authentication; replace with real session handling later.
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; }
  });
  const login = (email: string, name?: string) => {
    const u = { email, name: name || email.split('@')[0].replace(/[._]/g, ' ') };
    localStorage.setItem(KEY, JSON.stringify(u));
    setUser(u);
  };
  const logout = () => { localStorage.removeItem(KEY); setUser(null); };
  return <AuthCtx.Provider value={{ user, login, logout }}>{children}</AuthCtx.Provider>;
}
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthCtx);
