import { DocCategory } from './types';

export const CANONICAL_BASE_URL = 'https://wiki.msitech.example';

export const DOC_CATEGORIES: DocCategory[] = [
  {
    id: 'MSI-CAT-AUTH',
    slug: 'authentication-identity',
    title: 'Authentication & Identity',
    shortTitle: 'Authentication & Identity',
    description:
      'Meridian Identity SSO flows, OAuth 2.1 with PKCE, JWT access and rotating refresh token lifecycles, and browser session security.',
    ownerTeam: 'Identity Platform Engineering',
    path: '/docs/authentication-identity',
    canonicalUrl: `${CANONICAL_BASE_URL}/docs/authentication-identity`,
    icon: 'shield-check',
    order: 1,
  },
  {
    id: 'MSI-CAT-API',
    slug: 'api-documentation',
    title: 'API Documentation',
    shortTitle: 'API Documentation',
    description:
      'Stratos API Gateway standards, versioned REST endpoint contracts, parameter specifications, error envelopes, and signed webhook delivery.',
    ownerTeam: 'Platform API Experience',
    path: '/docs/api-documentation',
    canonicalUrl: `${CANONICAL_BASE_URL}/docs/api-documentation`,
    icon: 'code-2',
    order: 2,
  },
  {
    id: 'MSI-CAT-ARCH',
    slug: 'application-architecture',
    title: 'Application Architecture',
    shortTitle: 'Application Architecture',
    description:
      'Reference service topology, BFF routing, Helios Mesh mTLS communication, asynchronous Cortex event streams, and regional failover design.',
    ownerTeam: 'Principal Architecture Group',
    path: '/docs/application-architecture',
    canonicalUrl: `${CANONICAL_BASE_URL}/docs/application-architecture`,
    icon: 'network',
    order: 3,
  },
  {
    id: 'MSI-CAT-SEC',
    slug: 'engineering-security-standards',
    title: 'Engineering Security Standards',
    shortTitle: 'Engineering Security Standards',
    description:
      'Data classification tiers, PII redaction, KMS envelope encryption, Vault secret leasing, and automated application security verification.',
    ownerTeam: 'Security Engineering & AppSec',
    path: '/docs/engineering-security-standards',
    canonicalUrl: `${CANONICAL_BASE_URL}/docs/engineering-security-standards`,
    icon: 'lock',
    order: 4,
  },
  {
    id: 'MSI-CAT-DEV',
    slug: 'development-guidelines',
    title: 'Development Guidelines',
    shortTitle: 'Development Guidelines',
    description:
      'Repository conventions, trunk-based branching, pull request review expectations, automated test pyramids, and canary release gates.',
    ownerTeam: 'Developer Productivity',
    path: '/docs/development-guidelines',
    canonicalUrl: `${CANONICAL_BASE_URL}/docs/development-guidelines`,
    icon: 'git-pull-request',
    order: 5,
  },
  {
    id: 'MSI-CAT-GOV',
    slug: 'governance-policies',
    title: 'Governance & Policies',
    shortTitle: 'Governance & Policies',
    description:
      'Architecture Decision Records (ADRs), production change approval tiers, incident response SLAs, and documentation freshness policies.',
    ownerTeam: 'Engineering Operations & Governance',
    path: '/docs/governance-policies',
    canonicalUrl: `${CANONICAL_BASE_URL}/docs/governance-policies`,
    icon: 'scale',
    order: 6,
  },
];
