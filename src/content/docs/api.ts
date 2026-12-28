import { CANONICAL_BASE_URL } from '../categories';
import { DocArticle } from '../types';

export const API_ARTICLES: DocArticle[] = [
  {
    id: 'MSI-API-001',
    slug: 'rest-conventions-gateway',
    categorySlug: 'api-documentation',
    path: '/docs/api-documentation/rest-conventions-gateway',
    canonicalUrl: `${CANONICAL_BASE_URL}/docs/api-documentation/rest-conventions-gateway`,
    title: 'REST API Conventions & Gateway Standards',
    summary:
      'Design standards enforced by Stratos API Gateway including URI versioning, cursor pagination, RFC 9457 error envelopes, idempotency, and rate limiting.',
    ownerTeam: 'Platform API Experience',
    author: 'Devon Gallagher',
    lastUpdated: '2026-11-30',
    readTimeMinutes: 7,
    status: 'Current',
    reviewCycleDays: 90,
    popularRank: 3,
    quickLinkLabel: 'Stratos API Standards',
    keywords: [
      'api',
      'rest',
      'stratos gateway',
      'pagination',
      'idempotency',
      'rate limiting',
      'rfc 9457',
      'versioning',
      'headers',
    ],
    sections: [
      {
        id: 'gateway-basics',
        heading: 'Base URLs, Versioning & Content Negotiation',
        blocks: [
          {
            type: 'paragraph',
            text: 'All external and internal HTTP APIs at MSI Technologies are fronted by Stratos API Gateway at https://api.msitech.example. Major versions are encoded in the URL path (/v2/...). Additive fields and optional query parameters are shipped without incrementing the major version; breaking changes require a new major version with a minimum 12-month deprecation window.',
          },
          {
            type: 'table',
            headers: ['Header', 'Direction', 'Requirement', 'Description'],
            rows: [
              ['Authorization', 'Request', 'Required', 'Bearer <ES256 JWT> issued by Meridian Identity.'],
              ['X-MSI-Request-Id', 'Request / Response', 'Recommended', 'UUIDv7 correlation ID echoed in responses and logs.'],
              ['Idempotency-Key', 'Request (POST)', 'Required for mutations', 'Client-generated UUID ensuring safe retry within 24 hours.'],
              ['X-RateLimit-Remaining', 'Response', 'Always present', 'Remaining token-bucket quota for the current 60s window.'],
              ['Deprecation', 'Response', 'When applicable', 'RFC 8594 timestamp indicating planned endpoint sunset.'],
            ],
          },
        ],
      },
      {
        id: 'pagination',
        heading: 'Cursor-Based Pagination Contract',
        blocks: [
          {
            type: 'paragraph',
            text: 'Collection endpoints must implement opaque keyset cursor pagination rather than numeric offset pagination to prevent skipped records and database scan degradation under concurrent writes.',
          },
          {
            type: 'code',
            language: 'json',
            filename: 'paginated-collection-response.json',
            code: `{
  "data": [
    {
      "id": "prj_01J8Z3N9M4K2",
      "name": "Stratos Edge Router",
      "environment": "production",
      "updated_at": "2026-11-29T16:42:10Z"
    }
  ],
  "pagination": {
    "limit": 25,
    "has_more": true,
    "next_cursor": "eyJ0cyI6MTc5NjA2NjUzMCwiaWQiOiJwcmpfMDFKOFozTjlNNEsyIn0"
  }
}`,
          },
        ],
      },
      {
        id: 'error-envelope',
        heading: 'Standardized Error Responses (RFC 9457)',
        blocks: [
          {
            type: 'paragraph',
            text: 'Every 4xx and 5xx error returned through Stratos API Gateway uses application/problem+json with a stable machine-readable type URI, correlation request_id, and field-level validation array when applicable.',
          },
          {
            type: 'code',
            language: 'json',
            filename: 'problem-details-422.json',
            code: `{
  "type": "https://wiki.msitech.example/errors/validation-failed",
  "title": "Request validation failed",
  "status": 422,
  "detail": "One or more request body fields failed schema validation.",
  "instance": "/v2/workspaces/ws_core/projects",
  "request_id": "req_01J9B8R2K4W7M1",
  "errors": [
    {
      "field": "retention_days",
      "code": "range_exceeded",
      "message": "Must be between 7 and 365 days."
    }
  ]
}`,
          },
        ],
      },
    ],
    relatedIds: ['MSI-API-002', 'MSI-API-003', 'MSI-AUTH-002', 'MSI-ARCH-002'],
  },
  {
    id: 'MSI-API-002',
    slug: 'core-endpoints-reference',
    categorySlug: 'api-documentation',
    path: '/docs/api-documentation/core-endpoints-reference',
    canonicalUrl: `${CANONICAL_BASE_URL}/docs/api-documentation/core-endpoints-reference`,
    title: 'Core Platform Endpoints Reference',
    summary:
      'Endpoint reference for MSI Technologies v2 platform services covering active session inspection, workspace projects, deployments, and audit logs.',
    ownerTeam: 'Platform API Experience',
    author: 'Devon Gallagher',
    lastUpdated: '2026-12-04',
    readTimeMinutes: 9,
    status: 'Current',
    reviewCycleDays: 60,
    popularRank: 4,
    quickLinkLabel: 'Core v2 API Reference',
    keywords: [
      'endpoints',
      'parameters',
      'response',
      'deployments',
      'workspaces',
      'sessions',
      'audit events',
      'curl',
      'json',
    ],
    sections: [
      {
        id: 'get-session-context',
        heading: 'Inspect Current Session Context',
        blocks: [
          {
            type: 'endpoint',
            method: 'GET',
            path: '/v2/sessions/current',
            authScope: 'openid profile',
            summary: 'Returns authenticated principal identity, active organization memberships, and effective RBAC permissions.',
          },
          {
            type: 'code',
            language: 'json',
            filename: 'GET-v2-sessions-current.response.json',
            code: `{
  "session_id": "ses_01J9C1D4F7H2K5",
  "principal": {
    "id": "usr_01J8W9K3M7P2Q5R8T1V4X6Z9",
    "email": "elena.vargas@msitech.example",
    "display_name": "Elena Vargas",
    "department": "Platform Architecture"
  },
  "mfa_verified_at": "2026-12-04T08:15:22Z",
  "scopes": ["workspace:read", "deployments:write", "audit:read"],
  "expires_at": "2026-12-04T16:15:22Z"
}`,
          },
        ],
      },
      {
        id: 'list-workspace-projects',
        heading: 'List Workspace Projects',
        blocks: [
          {
            type: 'endpoint',
            method: 'GET',
            path: '/v2/workspaces/{workspaceId}/projects',
            authScope: 'workspace:read',
            summary: 'Lists registered engineering services and deployment targets within a workspace.',
          },
          {
            type: 'table',
            caption: 'Path and query parameters',
            headers: ['Parameter', 'Location', 'Type', 'Required', 'Description'],
            rows: [
              ['workspaceId', 'path', 'string', 'Yes', 'Workspace identifier prefixed with ws_ (e.g. ws_core_platform).'],
              ['tier', 'query', 'enum', 'No', 'Filter by service criticality: tier1, tier2, or tier3.'],
              ['limit', 'query', 'integer', 'No', 'Records per page (default 25, max 100).'],
              ['cursor', 'query', 'string', 'No', 'Opaque pagination token returned from previous response.'],
            ],
          },
          {
            type: 'code',
            language: 'bash',
            filename: 'list-projects-request.sh',
            code: `curl -sS "https://api.msitech.example/v2/workspaces/ws_core_platform/projects?tier=tier1&limit=10" \\
  -H "Authorization: Bearer $MSI_ACCESS_TOKEN" \\
  -H "Accept: application/json"`,
          },
        ],
      },
      {
        id: 'create-deployment',
        heading: 'Trigger a Service Deployment',
        blocks: [
          {
            type: 'endpoint',
            method: 'POST',
            path: '/v2/deployments',
            authScope: 'deployments:write',
            summary: 'Initiates a progressive canary deployment through Vanguard CI/CD with mandatory artifact digest verification.',
          },
          {
            type: 'table',
            caption: 'Request body parameters (application/json)',
            headers: ['Field', 'Type', 'Required', 'Constraints & Description'],
            rows: [
              ['project_id', 'string', 'Yes', 'Target project ID (prj_...).'],
              ['artifact_digest', 'string', 'Yes', 'Immutable SHA-256 container digest signed by Vanguard Attestor.'],
              ['environment', 'enum', 'Yes', 'staging | production. Production requires approved change ticket.'],
              ['rollout_strategy', 'enum', 'No', 'canary_10_50_100 (default) or blue_green.'],
              ['change_ticket_id', 'string', 'Conditional', 'Required for Tier-1 production releases (CHG-YYYY-NNNN).'],
            ],
          },
          {
            type: 'code',
            language: 'json',
            filename: 'POST-v2-deployments.request-response.json',
            code: `// Request Body
{
  "project_id": "prj_01J8Z3N9M4K2",
  "artifact_digest": "sha256:9b74c9897bac770ffc029102a200c5de7d3a9f221b40e8d61",
  "environment": "production",
  "rollout_strategy": "canary_10_50_100",
  "change_ticket_id": "CHG-2026-4812"
}

// 202 Accepted Response
{
  "deployment_id": "dep_01J9D5M8P2R6V9",
  "status": "canary_10",
  "created_at": "2026-12-04T14:22:08Z",
  "rollback_threshold": {
    "max_error_rate_pct": 0.5,
    "p99_latency_ms": 450
  },
  "links": {
    "status": "/v2/deployments/dep_01J9D5M8P2R6V9"
  }
}`,
          },
        ],
      },
      {
        id: 'query-audit-events',
        heading: 'Query Security & Operational Audit Events',
        blocks: [
          {
            type: 'endpoint',
            method: 'GET',
            path: '/v2/audit-events',
            authScope: 'audit:read',
            summary: 'Streams immutable audit records from Cortex Ledger filtered by actor, resource, or RFC 3339 time window.',
          },
          {
            type: 'table',
            headers: ['Status Code', 'Meaning', 'Retryable'],
            numericColumns: [0],
            rows: [
              ['200', 'Audit slice returned cleanly.', 'N/A'],
              ['401', 'Expired or malformed access token.', 'After token refresh'],
              ['403', 'Caller lacks audit:read scope or workspace RBAC role.', 'No'],
              ['429', 'Rate limit of 120 requests/min exceeded; honor Retry-After.', 'Yes (exponential backoff)'],
            ],
          },
        ],
      },
    ],
    relatedIds: ['MSI-API-001', 'MSI-API-003', 'MSI-AUTH-001', 'MSI-GOV-002'],
  },
  {
    id: 'MSI-API-003',
    slug: 'webhooks-event-contracts',
    categorySlug: 'api-documentation',
    path: '/docs/api-documentation/webhooks-event-contracts',
    canonicalUrl: `${CANONICAL_BASE_URL}/docs/api-documentation/webhooks-event-contracts`,
    title: 'Webhooks & Event Delivery Contracts',
    summary:
      'Specification for outbound MSI Technologies webhook signing (HMAC-SHA256), timestamp replay protection, retry schedules, and dead-letter replay.',
    ownerTeam: 'Platform API Experience',
    author: 'Kenji Takahashi',
    lastUpdated: '2026-11-14',
    readTimeMinutes: 6,
    status: 'Current',
    reviewCycleDays: 90,
    keywords: [
      'webhooks',
      'hmac',
      'signature',
      'events',
      'retry',
      'dead letter',
      'replay protection',
      'cortex',
    ],
    sections: [
      {
        id: 'signature-verification',
        heading: 'HMAC-SHA256 Signature Verification',
        blocks: [
          {
            type: 'paragraph',
            text: 'Every outbound webhook delivered by Stratos Event Dispatcher includes X-MSI-Timestamp (Unix epoch seconds) and X-MSI-Signature (v1=<hex_hmac>). Receivers must compute HMAC-SHA256 over "{timestamp}.{raw_body}" using the endpoint signing secret and reject deliveries older than 300 seconds.',
          },
          {
            type: 'code',
            language: 'typescript',
            filename: 'verifyWebhookSignature.ts',
            code: `import crypto from 'node:crypto';

export function verifyMsiWebhook(
  rawBody: string,
  timestampHeader: string,
  signatureHeader: string,
  secret: string
): boolean {
  const ts = Number(timestampHeader);
  const now = Math.floor(Date.now() / 1000);
  if (!Number.isFinite(ts) || Math.abs(now - ts) > 300) {
    return false;
  }

  const expected = \`v1=\${crypto
    .createHmac('sha256', secret)
    .update(\`\${ts}.\${rawBody}\`)
    .digest('hex')}\`;

  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(signatureHeader, 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}`,
          },
        ],
      },
      {
        id: 'delivery-retries',
        heading: 'Delivery SLAs & Exponential Backoff Schedule',
        blocks: [
          {
            type: 'table',
            headers: ['Attempt', 'Delay After Failure', 'Timeout', 'Outcome on Exhaustion'],
            numericColumns: [0],
            rows: [
              ['1', 'Immediate', '5 seconds', 'Queued for retry 2'],
              ['2', '30 seconds', '5 seconds', 'Queued for retry 3'],
              ['3', '5 minutes', '5 seconds', 'Queued for retry 4'],
              ['4', '30 minutes', '5 seconds', 'Queued for retry 5'],
              ['5', '4 hours', '5 seconds', 'Moved to endpoint dead-letter queue (retained 14 days)'],
            ],
          },
        ],
      },
    ],
    relatedIds: ['MSI-API-001', 'MSI-API-002', 'MSI-ARCH-002', 'MSI-SEC-002'],
  },
];
