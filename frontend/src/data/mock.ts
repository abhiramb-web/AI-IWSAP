// Centralised mock data. Replace via services/api.ts when a backend exists.
import type { Assessment, Finding, ModuleId, Report, RiskLevel, Severity } from '../types';
import { SEVERITIES } from '../types';

type Tpl = Omit<Finding, 'id' | 'assessmentId'>;
const t = (key: string, moduleId: ModuleId, severity: Severity, title: string, description: string,
  evidence: string, impact: string, recommendation: string, technical: string[]): Tpl => ({
  key, moduleId, severity, title, description, evidence, impact, recommendation, technical,
  status: severity === 'info' ? 'informational' : 'open'
});

export const FINDING_TEMPLATES: Record<string, Tpl> = {
  'tls-ssl3': t('tls-ssl3', 'tls', 'critical', 'Legacy SSLv3 protocol enabled', 'The server still accepts SSLv3 connections.', 'Handshake accepted with protocol SSLv3.', 'SSLv3 is obsolete and vulnerable to downgrade-style attacks that can expose encrypted traffic.', 'Disable SSLv3 and TLS 1.0/1.1; allow TLS 1.2 and 1.3 only.', ['Protocol: SSLv3', 'Cipher: AES128-SHA', 'Port: 443']),
  csp: t('csp', 'headers', 'high', 'Content-Security-Policy header missing', 'No CSP header was returned on the main document.', 'Response headers contain no Content-Security-Policy.', 'Without CSP, injected script content has fewer browser-side restrictions, increasing XSS impact.', "Introduce a restrictive CSP (default-src 'self') and expand carefully, starting in report-only mode.", ['Header: Content-Security-Policy: <absent>', 'URL: /']),
  hsts: t('hsts', 'headers', 'medium', 'Strict-Transport-Security not enforced', 'HSTS is missing or uses a very short max-age.', 'Header absent on HTTPS response.', 'Browsers may attempt HTTP first, leaving a window for downgrade or interception.', 'Send Strict-Transport-Security with max-age of at least 15552000 and includeSubDomains where appropriate.', ['Header: Strict-Transport-Security: <absent>']),
  xfo: t('xfo', 'headers', 'low', 'Clickjacking protection not set', 'Neither X-Frame-Options nor frame-ancestors is configured.', 'No framing restriction headers found.', 'The site may be embeddable in hostile pages, enabling UI redress attempts.', "Add frame-ancestors 'self' in CSP or X-Frame-Options: SAMEORIGIN.", ['Header: X-Frame-Options: <absent>']),
  tls10: t('tls10', 'tls', 'high', 'TLS 1.0 supported', 'The server negotiates TLS 1.0, a deprecated protocol.', 'Handshake accepted with protocol TLSv1.0.', 'Deprecated protocol versions weaken transport protection and fail modern compliance baselines.', 'Disable TLS 1.0 and 1.1 in the server or load balancer configuration.', ['Protocol: TLSv1.0', 'Cipher: ECDHE-RSA-AES256-SHA']),
  'cookie-secure': t('cookie-secure', 'cookies', 'medium', 'Session cookie missing Secure flag', 'A session-like cookie is issued without the Secure attribute.', 'Set-Cookie: sid=****; Path=/; HttpOnly', 'The cookie may be sent over unencrypted connections and exposed to network observers.', 'Add the Secure attribute to all session cookies.', ['Cookie: sid', 'Flags: HttpOnly', 'Missing: Secure']),
  'cookie-samesite': t('cookie-samesite', 'cookies', 'low', 'Cookie without SameSite attribute', 'Cookies do not declare a SameSite policy.', 'Set-Cookie: pref=dark; Path=/', 'Reliance on browser defaults can leave cross-site request behaviour inconsistent.', 'Set SameSite=Lax or Strict as appropriate.', ['Cookie: pref', 'Missing: SameSite']),
  'methods-trace': t('methods-trace', 'methods', 'medium', 'TRACE method advertised', 'The OPTIONS response lists TRACE in the Allow header.', 'Allow: GET, POST, HEAD, OPTIONS, TRACE', 'TRACE can aid information leakage and is rarely required in production.', 'Disable TRACE at the web server or gateway.', ['Request: OPTIONS /', 'Allow: GET, POST, HEAD, OPTIONS, TRACE']),
  'dns-spf': t('dns-spf', 'dns', 'medium', 'SPF policy is permissive', 'The SPF record ends with a neutral/permissive qualifier.', 'TXT: v=spf1 include:_spf.example.net ?all', 'Weak SPF makes domain spoofing in email easier.', 'Use -all or ~all after confirming authorised senders, and publish DMARC.', ['Record: TXT', 'Qualifier: ?all']),
  'dns-caa': t('dns-caa', 'dns', 'low', 'No CAA record published', 'No CAA record restricts certificate issuance.', 'Query CAA returned no records.', 'Any CA may issue certificates for the domain.', 'Publish CAA records naming approved certificate authorities.', ['Record: CAA', 'Result: NOERROR / empty']),
  'tech-ver': t('tech-ver', 'tech', 'low', 'Server version disclosed', 'The Server header exposes software and version.', 'Server: nginx/1.18.0', 'Version disclosure helps map the target to known issues.', 'Suppress version tokens and keep the component patched.', ['Header: Server: nginx/1.18.0']),
  robots: t('robots', 'robots', 'info', 'robots.txt lists administrative path', 'robots.txt contains a Disallow entry for /admin/.', 'Disallow: /admin/', 'Public path hints may guide reconnaissance; this is informational.', 'Ensure the path is authenticated; avoid listing sensitive paths.', ['File: /robots.txt', 'Status: 200']),
  sitemap: t('sitemap', 'sitemap', 'info', 'sitemap.xml present and valid', 'A well-formed sitemap was found.', 'Status 200; 42 URLs parsed.', 'No security impact observed; recorded for completeness.', 'Keep the sitemap limited to public routes.', ['File: /sitemap.xml', 'URLs: 42'])
};

const ALL: ModuleId[] = ['headers', 'tls', 'cookies', 'methods', 'dns', 'tech', 'robots', 'sitemap'];
const KEYS: Record<string, string[]> = {
  a1001: ['csp', 'hsts', 'xfo', 'tls10', 'cookie-secure', 'cookie-samesite', 'methods-trace', 'dns-spf', 'tech-ver', 'robots', 'sitemap'],
  a1002: ['tls-ssl3', 'csp', 'hsts', 'cookie-secure', 'cookie-samesite', 'dns-spf', 'dns-caa', 'tech-ver', 'robots'],
  a1003: ['xfo', 'dns-caa', 'robots', 'sitemap'],
  a1004: ['csp', 'hsts', 'xfo', 'tls10', 'cookie-secure', 'cookie-samesite', 'methods-trace', 'dns-spf', 'dns-caa', 'tech-ver', 'robots']
};

export const FINDINGS: Finding[] = Object.entries(KEYS).flatMap(([aid, keys]) =>
  keys.map((k) => ({ ...FINDING_TEMPLATES[k], id: `${aid}-${k}`, assessmentId: aid }))
);

export const riskOf = (score: number): RiskLevel => (score >= 85 ? 'Low' : score >= 70 ? 'Medium' : score >= 50 ? 'High' : 'Critical');

const base = [
  { id: 'a1001', target: 'https://example.com', date: '2026-09-28T14:32:00', score: 72 },
  { id: 'a1002', target: 'https://shop.acme-demo.org', date: '2026-09-21T10:05:00', score: 48 },
  { id: 'a1003', target: 'https://portal.example.net', date: '2026-09-15T16:48:00', score: 88 },
  { id: 'a1004', target: 'https://example.com', date: '2026-08-30T09:20:00', score: 61 }
];

export const ASSESSMENTS: Assessment[] = base.map((b) => {
  const counts = Object.fromEntries(SEVERITIES.map((s) => [s, FINDINGS.filter((f) => f.assessmentId === b.id && f.severity === s).length])) as Record<Severity, number>;
  return { ...b, risk: riskOf(b.score), status: 'completed' as const, counts, moduleIds: ALL };
});

export const REPORTS: Report[] = ASSESSMENTS.map((a, i) => ({
  id: `r${1001 + i}`, assessmentId: a.id, target: a.target, date: a.date, score: a.score,
  findingCount: Object.values(a.counts).reduce((x, y) => x + y, 0), status: 'ready' as const
}));
