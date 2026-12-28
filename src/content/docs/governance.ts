import { CANONICAL_BASE_URL } from '../categories';
import { DocArticle } from '../types';

export const GOVERNANCE_ARTICLES: DocArticle[] = [
  {
    id: 'MSI-GOV-001',
    slug: 'adr-rfc-process',
    categorySlug: 'governance-policies',
    path: '/docs/governance-policies/adr-rfc-process',
    canonicalUrl: `${CANONICAL_BASE_URL}/docs/governance-policies/adr-rfc-process`,
    title: 'Architecture Decision Records (ADR) & RFC Process',
    summary:
      'Governance framework for authoring, reviewing, and ratifying cross-team technical decisions via the MSI Architecture Review Board.',
    ownerTeam: 'Engineering Operations & Governance',
    author: 'Miriam Al-Mansoor',
    lastUpdated: '2026-11-21',
    readTimeMinutes: 5,
    status: 'Current',
    reviewCycleDays: 180,
    keywords: [
      'adr',
      'rfc',
      'architecture review board',
      'arb',
      'governance',
      'decision record',
      'approval',
    ],
    sections: [
      {
        id: 'when-rfc-required',
        heading: 'When an RFC & ADR Are Required',
        blocks: [
          {
            type: 'paragraph',
            text: 'Teams have full autonomy over internal module design within a single service boundary. A formal Request for Comments (RFC) and resulting Architecture Decision Record (ADR) are required whenever a change introduces a new datastore technology, modifies public or cross-org API contracts, changes authentication mechanics, or creates a new Tier-1 service.',
          },
          {
            type: 'table',
            headers: ['Lifecycle Stage', 'Duration Target', 'Required Participants', 'Artifact Outcome'],
            rows: [
              ['1. Draft', '2–5 business days', 'Author + Squad Staff Engineer', 'Problem statement, options matrix, non-goals'],
              ['2. Open Comment', '5 business days', 'Affected domain teams + AppSec', 'Resolved design trade-offs and risk register'],
              ['3. ARB Ratification', 'Weekly Thursday review', 'Architecture Review Board quorum (3+)', 'Immutable ADR-NNNN published to Wiki'],
              ['4. Superseded', 'As architecture evolves', 'Author of replacement ADR', 'Cross-linked to newer ADR without deleting history'],
            ],
          },
        ],
      },
    ],
    relatedIds: ['MSI-GOV-002', 'MSI-GOV-003', 'MSI-ARCH-001', 'MSI-SEC-003'],
  },
  {
    id: 'MSI-GOV-002',
    slug: 'change-management-incidents',
    categorySlug: 'governance-policies',
    path: '/docs/governance-policies/change-management-incidents',
    canonicalUrl: `${CANONICAL_BASE_URL}/docs/governance-policies/change-management-incidents`,
    title: 'Production Change Management & Incident Policy',
    summary:
      'Change risk classifications, deployment freeze windows, Sev-1 through Sev-4 incident response SLAs, and blameless postmortem requirements.',
    ownerTeam: 'Engineering Operations & Governance',
    author: 'Miriam Al-Mansoor',
    lastUpdated: '2026-11-29',
    readTimeMinutes: 6,
    status: 'Current',
    reviewCycleDays: 90,
    quickLinkLabel: 'Incident SLAs & Change Policy',
    keywords: [
      'incident',
      'sev1',
      'change management',
      'postmortem',
      'sla',
      'on-call',
      'production',
      'freeze',
    ],
    sections: [
      {
        id: 'change-tiers',
        heading: 'Production Change Classifications',
        blocks: [
          {
            type: 'list',
            items: [
              {
                lead: 'Standard Change (Pre-approved):',
                text: 'Routine stateless application releases passing all Vanguard CI gates and progressive canary checks. Automatically logged with a CHG record.',
              },
              {
                lead: 'Normal Change (Peer + Lead approval):',
                text: 'Database schema drops, Stratos global rate-limit changes, or IAM scope modifications. Requires explicit peer and service-owner approval 24 hours ahead.',
              },
              {
                lead: 'Emergency Change (Incident Commander):',
                text: 'Active Sev-1/Sev-2 mitigation patches or security hotfixes. Requires verbal or Slack approval from the Incident Commander with retroactive review within 48 hours.',
              },
            ],
          },
        ],
      },
      {
        id: 'incident-severity-slas',
        heading: 'Incident Severity Matrix & Postmortem SLAs',
        blocks: [
          {
            type: 'table',
            headers: ['Severity', 'Customer / Internal Impact', 'Acknowledge SLA', 'Status Update Cadence', 'Postmortem Due'],
            rows: [
              ['Sev-1', 'Complete outage of Tier-1 service or active security breach', '5 minutes', 'Every 30 minutes', 'Within 48 hours'],
              ['Sev-2', 'Major feature degradation affecting > 10% of users', '15 minutes', 'Every 60 minutes', 'Within 72 hours'],
              ['Sev-3', 'Isolated bug with documented workaround', '4 business hours', 'Daily until resolved', 'Optional'],
              ['Sev-4', 'Cosmetic issue or minor internal tooling friction', '2 business days', 'Next sprint triage', 'Not required'],
            ],
          },
        ],
      },
    ],
    relatedIds: ['MSI-GOV-001', 'MSI-GOV-003', 'MSI-DEV-003', 'MSI-API-002'],
  },
  {
    id: 'MSI-GOV-003',
    slug: 'documentation-lifecycle-policy',
    categorySlug: 'governance-policies',
    path: '/docs/governance-policies/documentation-lifecycle-policy',
    canonicalUrl: `${CANONICAL_BASE_URL}/docs/governance-policies/documentation-lifecycle-policy`,
    title: 'Documentation Ownership & Knowledge Lifecycle Policy',
    summary:
      'Standards for stable page identifiers, canonical source URLs, 90-day freshness reviews, and structured knowledge schemas consumed by internal developer tools including KAI.',
    ownerTeam: 'Engineering Operations & Governance',
    author: 'Miriam Al-Mansoor',
    lastUpdated: '2026-12-05',
    readTimeMinutes: 5,
    status: 'Current',
    reviewCycleDays: 90,
    keywords: [
      'documentation',
      'wiki',
      'page id',
      'canonical url',
      'freshness',
      'kai',
      'structured data',
      'indexing',
      'knowledge management',
    ],
    sections: [
      {
        id: 'stable-identifiers',
        heading: 'Stable Page Identifiers & Canonical URL Policy',
        blocks: [
          {
            type: 'paragraph',
            text: 'Every authoritative engineering page in the MSI Technologies Wiki is assigned an immutable Page ID following the convention MSI-<DOMAIN>-<NNN> (for example, MSI-AUTH-001) alongside a permanent canonical URL under https://wiki.msitech.example/docs/<category>/<slug>.',
          },
          {
            type: 'callout',
            variant: 'info',
            title: 'Structured extraction for KAI and internal search',
            body: 'Because internal knowledge tools such as KAI index wiki pages programmatically for developer assistance and citation verification, authors must never reuse retired Page IDs or break existing slugs without registering a permanent redirect.',
          },
        ],
      },
      {
        id: 'metadata-contract',
        heading: 'Required Page Metadata & Freshness Cadence',
        blocks: [
          {
            type: 'table',
            headers: ['Metadata Field', 'Format', 'Governance Requirement'],
            rows: [
              ['id', 'MSI-<DOMAIN>-<NNN>', 'Immutable unique identifier preserved across title edits.'],
              ['canonicalUrl', 'Absolute HTTPS URL', 'Primary citation link returned in programmatic exports.'],
              ['ownerTeam', 'Registered Engineering Team', 'Accountable for quarterly accuracy verification.'],
              ['lastUpdated', 'ISO 8601 (YYYY-MM-DD)', 'Updated only on substantive technical review or edit.'],
              ['reviewCycleDays', 'Integer (60, 90, or 180)', 'Triggers automated owner reminder when freshness threshold elapses.'],
              ['relatedIds', 'Array of Page IDs', 'Validated in CI to guarantee zero broken cross-references.'],
            ],
          },
        ],
      },
    ],
    relatedIds: ['MSI-GOV-001', 'MSI-GOV-002', 'MSI-DEV-001', 'MSI-AUTH-001'],
  },
];
