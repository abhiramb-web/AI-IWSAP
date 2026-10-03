import { Cookie, Cpu, FileText, Globe, Lock, Map as MapIcon, Network, ShieldCheck } from 'lucide-react';
import type { ModuleId } from '../types';

const ICONS = { headers: ShieldCheck, tls: Lock, cookies: Cookie, methods: Network, dns: Globe, tech: Cpu, robots: FileText, sitemap: MapIcon };
export const ModuleIcon = ({ id, size = 18 }: { id: ModuleId; size?: number }) => {
  const I = ICONS[id];
  return <I size={size} />;
};
