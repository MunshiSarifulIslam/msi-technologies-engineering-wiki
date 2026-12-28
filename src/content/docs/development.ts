import { CANONICAL_BASE_URL } from '../categories';
import { DocArticle } from '../types';

export const DEVELOPMENT_ARTICLES: DocArticle[] = [
  {
    id: 'MSI-DEV-001',
    slug: 'repository-standards',
    categorySlug: 'development-guidelines',
    path: '/docs/development-guidelines/repository-standards',
    canonicalUrl: `${CANONICAL_BASE_URL}/docs/development-guidelines/repository-standards`,
    title: 'Engineering Development & Repository Standards',
    summary:
      'Trunk-based branching conventions, Conventional Commits specification, required repository metadata, and automated formatting/lint baselines.',
    ownerTeam: 'Developer Productivity',
    author: 'Rachel Kowalski',
    lastUpdated: '2026-11-26',
    readTimeMinutes: 6,
    status: 'Current',
    reviewCycleDays: 90,
    keywords: [
      'git',
      'trunk-based',
      'conventional commits',
      'repository',
      'typescript',
      'linting',
      'codeowners',
    ],
    sections: [
      {
        id: 'trunk-based-workflow',
        heading: 'Trunk-Based Branching & Commit Conventions',
        blocks: [
          {
            type: 'paragraph',
            text: 'All engineering repositories at MSI Technologies follow trunk-based development off the protected main branch. Long-lived feature branches (> 3 business days) are discouraged; incomplete functionality should be merged behind runtime feature flags managed in our configuration service.',
          },
          {
            type: 'code',
            language: 'text',
            filename: 'commit-message-format.txt',
            code: `<type>(<scope>): <imperative summary <= 72 chars>

Types: feat | fix | refactor | perf | docs | test | chore | security
Example:
  feat(meridian-bff): enforce distributed mutex on concurrent token refresh
  fix(stratos-gateway): preserve X-MSI-Request-Id on 429 problem responses`,
          },
        ],
      },
      {
        id: 'mandatory-repo-files',
        heading: 'Mandatory Repository Baseline Files',
        blocks: [
          {
            type: 'table',
            headers: ['File Path', 'Required For', 'Purpose'],
            rows: [
              ['CODEOWNERS', 'All repositories', 'Maps directory ownership to GitHub teams for automated reviewer assignment.'],
              ['service-manifest.yaml', 'Deployable services', 'Declares service tier, owner team, data classification, and PagerDuty escalation.'],
              ['docs/RUNBOOK.md', 'Tier-1 & Tier-2 services', 'Links dashboards, rollback steps, and dependency failure modes.'],
              ['.github/dependabot.yml', 'All repositories', 'Automated weekly security and minor dependency updates.'],
            ],
          },
        ],
      },
    ],
    relatedIds: ['MSI-DEV-002', 'MSI-DEV-003', 'MSI-GOV-003', 'MSI-SEC-003'],
  },
  {
    id: 'MSI-DEV-002',
    slug: 'code-review-guidelines',
    categorySlug: 'development-guidelines',
    path: '/docs/development-guidelines/code-review-guidelines',
    canonicalUrl: `${CANONICAL_BASE_URL}/docs/development-guidelines/code-review-guidelines`,
    title: 'Code Review & Pull Request Guidelines',
    summary:
      'Review turnaround expectations, pull request sizing limits, conventional review prefixes, and mandatory correctness and security checklists.',
    ownerTeam: 'Developer Productivity',
    author: 'Rachel Kowalski',
    lastUpdated: '2026-12-01',
    readTimeMinutes: 6,
    status: 'Current',
    reviewCycleDays: 90,
    quickLinkLabel: 'Code Review & PR Checklist',
    keywords: [
      'code review',
      'pull request',
      'pr',
      'checklist',
      'approval',
      'sla',
      'blocking',
      'nit',
    ],
    sections: [
      {
        id: 'pr-expectations',
        heading: 'Pull Request Scope & Review Turnaround SLAs',
        blocks: [
          {
            type: 'paragraph',
            text: 'Effective code reviews catch architectural drift, edge-case bugs, and security regressions without stalling team throughput. Authors should target focused pull requests under 400 net changed lines (excluding generated lockfiles and test fixtures), and reviewers commit to a first response within 1 business day.',
          },
          {
            type: 'table',
            headers: ['Comment Prefix', 'Blocks Merge?', 'Intent & Expected Action'],
            rows: [
              ['blocking:', 'Yes', 'Correctness bug, security vulnerability, data loss risk, or violated contract.'],
              ['question:', 'Conditional', 'Clarification needed to verify intent or invariants before approval.'],
              ['suggestion:', 'No', 'Alternative design or readability improvement; author decides.'],
              ['nit:', 'No', 'Minor stylistic preference; never holds up approval.'],
            ],
          },
        ],
      },
      {
        id: 'review-checklist',
        heading: 'Mandatory Reviewer Verification Checklist',
        blocks: [
          {
            type: 'list',
            items: [
              {
                lead: 'Authentication & authorization:',
                text: 'Confirm every new route enforces Meridian scope checks and object-level workspace authorization rather than relying on client-supplied IDs.',
              },
              {
                lead: 'Backward compatibility:',
                text: 'Verify API responses, Protobuf fields, and database migrations remain compatible with rolling N-1 instances.',
              },
              {
                lead: 'Observability & failure paths:',
                text: 'Ensure external calls have bounded timeouts, errors return RFC 9457 details without leaking stack traces, and sensitive fields are redacted.',
              },
              {
                lead: 'Deterministic tests:',
                text: 'Check that new business logic includes unit or contract tests that execute deterministically without live network dependencies.',
              },
            ],
          },
        ],
      },
    ],
    relatedIds: ['MSI-DEV-001', 'MSI-DEV-003', 'MSI-SEC-001', 'MSI-SEC-003'],
  },
  {
    id: 'MSI-DEV-003',
    slug: 'testing-release-readiness',
    categorySlug: 'development-guidelines',
    path: '/docs/development-guidelines/testing-release-readiness',
    canonicalUrl: `${CANONICAL_BASE_URL}/docs/development-guidelines/testing-release-readiness`,
    title: 'Testing Strategy & Release Readiness',
    summary:
      'Automated test pyramid expectations, schema contract verification, progressive canary rollout stages, and automated rollback thresholds in Vanguard CI/CD.',
    ownerTeam: 'Developer Productivity',
    author: 'Tomás Rivera',
    lastUpdated: '2026-11-17',
    readTimeMinutes: 6,
    status: 'Current',
    reviewCycleDays: 90,
    keywords: [
      'testing',
      'unit tests',
      'contract tests',
      'canary',
      'rollback',
      'vanguard',
      'release',
      'ci/cd',
    ],
    sections: [
      {
        id: 'test-pyramid',
        heading: 'Test Pyramid & CI Execution Budgets',
        blocks: [
          {
            type: 'table',
            headers: ['Test Layer', 'Target Runtime', 'Execution Trigger', 'Coverage Scope'],
            rows: [
              ['Unit & Logic Tests', '< 90 seconds', 'Every commit & PR', 'Pure domain logic, validators, parsers, state reducers'],
              ['API & Protobuf Contracts', '< 3 minutes', 'Every PR', 'Backward compatibility against Stratos & Cortex schemas'],
              ['Integration (Ephemeral DB)', '< 6 minutes', 'Merge queue', 'Repository queries, outbox triggers, Redis locking'],
              ['Synthetic End-to-End', '< 10 minutes', 'Post-staging deploy', 'Critical login, workspace creation, and deployment flows'],
            ],
          },
        ],
      },
      {
        id: 'canary-rollouts',
        heading: 'Progressive Canary Stages & Auto-Rollback',
        blocks: [
          {
            type: 'paragraph',
            text: 'Tier-1 and Tier-2 production deployments advance through three automated canary gates (10% traffic for 15 minutes, 50% for 20 minutes, then 100%). Vanguard automatically halts and rolls back a release if canary 5xx error rates exceed baseline by > 0.5% or p99 latency degrades by > 25%.',
          },
          {
            type: 'callout',
            variant: 'info',
            title: 'Zero-manual-SSH production policy',
            body: 'All production rollbacks execute through the /v2/deployments rollback endpoint or Vanguard UI to preserve immutable audit trails in Cortex Ledger.',
          },
        ],
      },
    ],
    relatedIds: ['MSI-DEV-001', 'MSI-DEV-002', 'MSI-API-002', 'MSI-GOV-002'],
  },
];
