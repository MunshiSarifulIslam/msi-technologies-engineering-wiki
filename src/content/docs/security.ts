import { CANONICAL_BASE_URL } from '../categories';
import { DocArticle } from '../types';

export const SECURITY_ARTICLES: DocArticle[] = [
  {
    id: 'MSI-SEC-001',
    slug: 'sensitive-data-handling',
    categorySlug: 'engineering-security-standards',
    path: '/docs/engineering-security-standards/sensitive-data-handling',
    canonicalUrl: `${CANONICAL_BASE_URL}/docs/engineering-security-standards/sensitive-data-handling`,
    title: 'Sensitive Data Classification & Handling',
    summary:
      'Mandatory four-tier data classification policy, structured log redaction rules, KMS envelope encryption for Restricted records, and retention controls.',
    ownerTeam: 'Security Engineering & AppSec',
    author: 'Priya Ramanathan',
    lastUpdated: '2026-12-03',
    readTimeMinutes: 7,
    status: 'Current',
    reviewCycleDays: 90,
    popularRank: 6,
    quickLinkLabel: 'Sensitive Data & PII Policy',
    keywords: [
      'security',
      'pii',
      'data classification',
      'redaction',
      'logging',
      'encryption',
      'restricted',
      'kms',
      'retention',
    ],
    sections: [
      {
        id: 'classification-tiers',
        heading: 'Four-Tier Data Classification Matrix',
        blocks: [
          {
            type: 'paragraph',
            text: 'All schemas, storage buckets, and API payloads at MSI Technologies must declare a data classification tier in their service manifest. Security controls scale automatically with tier sensitivity.',
          },
          {
            type: 'table',
            caption: 'MSI Technologies data classification and mandatory engineering controls',
            headers: ['Tier', 'Examples', 'Encryption Required', 'Logging Policy', 'Access Model'],
            rows: [
              ['Public', 'Published API schemas, marketing docs', 'TLS 1.3 in transit', 'Unrestricted', 'Open read'],
              ['Internal', 'Architecture RFCs, engineering runbooks, sprint metrics', 'TLS 1.3 + storage AES-256', 'Standard structured logs', 'SSO authenticated employees'],
              ['Confidential', 'Customer workspace configs, employee emails, audit logs', 'TLS 1.3 + KMS volume encryption', 'PII fields masked/hashed', 'RBAC least-privilege'],
              ['Restricted', 'Auth tokens, private keys, SSNs, payment tokens, secrets', 'Field-level AEAD envelope encryption', 'Strictly prohibited in logs/traces', 'Just-in-time break-glass + audit'],
            ],
          },
        ],
      },
      {
        id: 'log-redaction',
        heading: 'Structured Logging & Automated Redaction',
        blocks: [
          {
            type: 'callout',
            variant: 'security',
            title: 'Zero raw credentials or PII in telemetry',
            body: 'Authorization headers, cookies, refresh tokens, webhook secrets, email addresses, and raw request bodies must never be emitted to stdout, OpenTelemetry span attributes, or error trackers.',
          },
          {
            type: 'code',
            language: 'typescript',
            filename: 'src/observability/redactLogger.ts',
            code: `const REDACTED_KEYS = new Set([
  'authorization',
  'cookie',
  'set-cookie',
  'refresh_token',
  'access_token',
  'client_secret',
  'x-msi-signature',
]);

export function sanitizeLogFields(record: Record<string, unknown>): Record<string, unknown> {
  const sanitized: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(record)) {
    if (REDACTED_KEYS.has(key.toLowerCase())) {
      sanitized[key] = '[REDACTED]';
    } else {
      sanitized[key] = value;
    }
  }
  return sanitized;
}`,
          },
        ],
      },
    ],
    relatedIds: ['MSI-SEC-002', 'MSI-SEC-003', 'MSI-AUTH-003', 'MSI-GOV-002'],
  },
  {
    id: 'MSI-SEC-002',
    slug: 'cryptography-secrets-management',
    categorySlug: 'engineering-security-standards',
    path: '/docs/engineering-security-standards/cryptography-secrets-management',
    canonicalUrl: `${CANONICAL_BASE_URL}/docs/engineering-security-standards/cryptography-secrets-management`,
    title: 'Cryptography, Secrets & Certificate Management',
    summary:
      'Approved cryptographic primitives, dynamic Vault secret leasing, automated certificate rotation, and zero-static-secret CI guardrails.',
    ownerTeam: 'Security Engineering & AppSec',
    author: 'Nolan Okafor',
    lastUpdated: '2026-11-22',
    readTimeMinutes: 6,
    status: 'Current',
    reviewCycleDays: 90,
    keywords: [
      'cryptography',
      'aes-256-gcm',
      'tls 1.3',
      'vault',
      'secrets',
      'rotation',
      'certificates',
      'argon2id',
    ],
    sections: [
      {
        id: 'approved-primitives',
        heading: 'Approved Cryptographic Algorithms',
        blocks: [
          {
            type: 'table',
            headers: ['Domain', 'Approved Standard', 'Deprecated / Prohibited', 'Key Rotation Window'],
            rows: [
              ['Transport Security', 'TLS 1.3 (minimum TLS 1.2 legacy edge only)', 'TLS 1.0, TLS 1.1, RC4, CBC ciphers', '24 hours (SPIFFE) / 90 days (edge)'],
              ['Symmetric Encryption', 'AES-256-GCM or ChaCha20-Poly1305', 'AES-ECB, 3DES, unauthenticated CBC', '90 days automated DEK rotation'],
              ['Digital Signatures', 'ES256 (P-256) or Ed25519', 'RSA-1024, SHA-1, HS256 shared JWT keys', '30 days (Meridian JWKS)'],
              ['Password Hashing', 'Argon2id (m=64MiB, t=3, p=1)', 'MD5, SHA-256, plain bcrypt < 12 rounds', 'Rehash on next login if upgraded'],
            ],
          },
        ],
      },
      {
        id: 'vault-leases',
        heading: 'Dynamic Secret Injection via MSI Vault',
        blocks: [
          {
            type: 'paragraph',
            text: 'Workloads authenticate to MSI Vault using their Kubernetes service account JWT and receive ephemeral database credentials with a 4-hour TTL. Static database passwords and committed .env files are blocked at git pre-receive hooks and Vanguard CI secret scanning.',
          },
          {
            type: 'list',
            items: [
              {
                lead: 'Immediate revocation on leak:',
                text: 'If Vanguard CI detects an exposed credential in any branch or pull request, the secret is treated as compromised immediately and rotated within 15 minutes regardless of repository visibility.',
              },
              {
                lead: 'Separate KMS keys per environment:',
                text: 'Production, staging, and sandbox environments maintain physically isolated KMS key rings so staging workloads can never decrypt production ciphertexts.',
              },
            ],
          },
        ],
      },
    ],
    relatedIds: ['MSI-SEC-001', 'MSI-SEC-003', 'MSI-AUTH-002', 'MSI-ARCH-002'],
  },
  {
    id: 'MSI-SEC-003',
    slug: 'appsec-threat-modeling',
    categorySlug: 'engineering-security-standards',
    path: '/docs/engineering-security-standards/appsec-threat-modeling',
    canonicalUrl: `${CANONICAL_BASE_URL}/docs/engineering-security-standards/appsec-threat-modeling`,
    title: 'Application Security Verification & Threat Modeling',
    summary:
      'STRIDE threat modeling triggers, automated SAST/SCA gates in Vanguard CI, and vulnerability remediation SLAs by CVSS severity.',
    ownerTeam: 'Security Engineering & AppSec',
    author: 'Nolan Okafor',
    lastUpdated: '2026-11-08',
    readTimeMinutes: 5,
    status: 'Review Scheduled',
    reviewCycleDays: 90,
    keywords: [
      'appsec',
      'threat model',
      'stride',
      'sast',
      'sca',
      'cvss',
      'vulnerability',
      'sla',
      'vanguard ci',
    ],
    sections: [
      {
        id: 'remediation-slas',
        heading: 'Vulnerability Remediation SLAs',
        blocks: [
          {
            type: 'paragraph',
            text: 'Vanguard CI executes static analysis (SAST), software composition analysis (SCA), and container image scanning on every pull request and nightly production image build. Findings are triaged against reachable exploitability and enforced by the remediation SLAs below.',
          },
          {
            type: 'table',
            headers: ['Severity', 'CVSS v3.1 Range', 'CI Merge Gate', 'Production Remediation SLA'],
            rows: [
              ['Critical', '9.0 – 10.0', 'Hard merge block', '24 hours'],
              ['High', '7.0 – 8.9', 'Hard merge block', '7 calendar days'],
              ['Medium', '4.0 – 6.9', 'Warning + tracked ticket', '30 calendar days'],
              ['Low', '0.1 – 3.9', 'Informational', '90 calendar days'],
            ],
          },
        ],
      },
      {
        id: 'threat-model-triggers',
        heading: 'When a STRIDE Threat Model Is Mandatory',
        blocks: [
          {
            type: 'list',
            items: [
              {
                lead: 'New external ingress or auth flow:',
                text: 'Any endpoint exposed through Stratos API Gateway or modifying Meridian Identity scopes requires AppSec sign-off prior to production rollout.',
              },
              {
                lead: 'Restricted data introduction:',
                text: 'Adding Confidential or Restricted fields to an existing service triggers a lightweight 45-minute STRIDE review during RFC approval (see MSI-GOV-001).',
              },
            ],
          },
        ],
      },
    ],
    relatedIds: ['MSI-SEC-001', 'MSI-SEC-002', 'MSI-DEV-002', 'MSI-GOV-001'],
  },
];
