import type { SecurityModule } from '../types';

export const MODULES: SecurityModule[] = [
  {
    id: 'headers', name: 'HTTP Security Headers',
    summary: 'Browser-enforced protections delivered through response headers.',
    purpose: 'Verify that the server instructs browsers to apply protections against common client-side attack classes.',
    checks: ['Content-Security-Policy', 'Strict-Transport-Security', 'X-Frame-Options / frame-ancestors', 'X-Content-Type-Options', 'Referrer-Policy and Permissions-Policy'],
    evidence: ['Raw response headers', 'Header values and directives', 'Missing header list'],
    possibleFindings: ['Missing or weak CSP', 'HSTS absent or short max-age', 'Clickjacking exposure', 'MIME sniffing allowed'],
    relevance: 'Headers are a low-cost defence-in-depth layer that reduces the impact of XSS, clickjacking and downgrade attacks.',
    remediation: 'Define a restrictive baseline policy at the web server or CDN and tighten it iteratively using report-only modes.'
  },
  {
    id: 'tls', name: 'SSL/TLS Configuration',
    summary: 'Transport encryption strength, protocol versions and certificate health.',
    purpose: 'Assess whether traffic between users and the target is protected by modern, correctly configured TLS.',
    checks: ['Supported protocol versions', 'Cipher suite strength', 'Certificate validity and expiry', 'Certificate chain completeness', 'Hostname match'],
    evidence: ['Negotiated protocol and cipher', 'Certificate subject, issuer and dates', 'Chain details'],
    possibleFindings: ['Legacy TLS 1.0/1.1 enabled', 'Weak cipher suites', 'Expiring certificate', 'Incomplete chain'],
    relevance: 'Weak transport security exposes credentials and session data to interception or downgrade attacks.',
    remediation: 'Enable TLS 1.2+ only, prefer forward-secret AEAD ciphers, and automate certificate renewal.'
  },
  {
    id: 'cookies', name: 'Cookie Security',
    summary: 'Attributes that protect session and preference cookies.',
    purpose: 'Check that cookies set by the target use attributes that limit theft and cross-site misuse.',
    checks: ['Secure flag', 'HttpOnly flag', 'SameSite attribute', 'Cookie scope and lifetime', '__Host-/__Secure- prefixes'],
    evidence: ['Set-Cookie header values', 'Attribute matrix per cookie'],
    possibleFindings: ['Session cookie without Secure', 'Missing HttpOnly', 'SameSite not set', 'Overly broad domain scope'],
    relevance: 'Cookies commonly carry session identifiers; weak attributes raise the risk of session hijacking and CSRF.',
    remediation: 'Set Secure, HttpOnly and SameSite=Lax/Strict on session cookies and scope them narrowly.'
  },
  {
    id: 'methods', name: 'HTTP Methods',
    summary: 'Which HTTP methods the server advertises and accepts.',
    purpose: 'Identify unnecessary methods exposed by the server using safe, non-destructive probing (OPTIONS only).',
    checks: ['Allow header from OPTIONS', 'TRACE / TRACK exposure', 'Unexpected PUT/DELETE advertisement'],
    evidence: ['OPTIONS response and Allow header'],
    possibleFindings: ['TRACE enabled', 'Unneeded methods advertised'],
    relevance: 'Unneeded methods enlarge the attack surface and some enable information leakage.',
    remediation: 'Disable unused methods at the web server or gateway and allow only what the application requires.'
  },
  {
    id: 'dns', name: 'DNS',
    summary: 'Public DNS records that influence trust and mail security.',
    purpose: 'Review publicly visible DNS configuration for common hygiene and anti-spoofing controls.',
    checks: ['A/AAAA and CNAME records', 'SPF, DKIM hints and DMARC', 'CAA records', 'DNSSEC presence'],
    evidence: ['Resolved records', 'TXT policy strings'],
    possibleFindings: ['Missing or permissive SPF', 'No DMARC policy', 'No CAA record', 'DNSSEC not enabled'],
    relevance: 'DNS controls help prevent email spoofing and unauthorised certificate issuance.',
    remediation: 'Publish SPF/DMARC with enforcement, add CAA records and evaluate DNSSEC with your registrar.'
  },
  {
    id: 'tech', name: 'Technology Detection',
    summary: 'Publicly disclosed server and framework fingerprints.',
    purpose: 'Identify technologies and versions disclosed through headers and page markup.',
    checks: ['Server and X-Powered-By headers', 'Generator meta tags', 'Framework and CMS fingerprints'],
    evidence: ['Header values', 'Detected technology list with confidence'],
    possibleFindings: ['Version disclosure', 'Outdated component indicators'],
    relevance: 'Version disclosure helps attackers match a target to known vulnerabilities.',
    remediation: 'Remove version banners, keep components patched and track them in an inventory.'
  },
  {
    id: 'robots', name: 'robots.txt',
    summary: 'Crawler directives that may reveal sensitive paths.',
    purpose: 'Review robots.txt for entries that unintentionally advertise sensitive areas.',
    checks: ['File availability', 'Disallow entries', 'Sitemap references'],
    evidence: ['File contents and HTTP status'],
    possibleFindings: ['Sensitive paths listed', 'Admin areas disclosed'],
    relevance: 'robots.txt is public; listing private paths can guide reconnaissance.',
    remediation: 'Protect sensitive areas with authentication, not obscurity, and avoid listing them.'
  },
  {
    id: 'sitemap', name: 'sitemap.xml',
    summary: 'Declared URL inventory and its consistency.',
    purpose: 'Check that the sitemap exists, is well-formed and does not expose unintended URLs.',
    checks: ['File availability', 'XML validity', 'Staging or internal URLs listed'],
    evidence: ['Sitemap status and URL sample'],
    possibleFindings: ['Internal URLs exposed', 'Malformed sitemap'],
    relevance: 'An inaccurate sitemap can expose non-public content and hurt hygiene.',
    remediation: 'Generate the sitemap from approved public routes only and validate it regularly.'
  }
];
