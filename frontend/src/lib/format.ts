import type { Severity } from '../types';

export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
export const fmtDay = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
export const SEV_LABEL: Record<Severity, string> = { critical: 'Critical', high: 'High', medium: 'Medium', low: 'Low', info: 'Informational' };
export const scoreColor = (s: number) => (s >= 85 ? 'var(--good)' : s >= 70 ? 'var(--medium)' : s >= 50 ? 'var(--high)' : 'var(--critical)');
export const total = (c: Record<Severity, number>) => Object.values(c).reduce((a, b) => a + b, 0);
