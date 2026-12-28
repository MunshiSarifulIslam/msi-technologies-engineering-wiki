import { CANONICAL_BASE_URL } from '../categories';
import { DocArticle } from '../types';

export const ARCHITECTURE_ARTICLES: DocArticle[] = [
  {
    id: 'MSI-ARCH-001',
    slug: 'system-topology',
    categorySlug: 'application-architecture',
    path: '/docs/application-architecture/system-topology',
    canonicalUrl: `${CANONICAL_BASE_URL}/docs/application-architecture/system-topology`,
    title: 'System Architecture & Service Topology',
    summary:
      'Reference multi-tier architecture of MSI Technologies cloud services spanning Edge Gateway, BFFs, Helios Service Mesh, Cortex Event Bus, and regional data stores.',
    ownerTeam: 'Principal Architecture Group',
    author: 'Elena Vargas',
    lastUpdated: '2026-12-01',
    readTimeMinutes: 8,
    status: 'Current',
    reviewCycleDays: 90,
    popularRank: 5,
    quickLinkLabel: 'Platform Service Topology',
    keywords: [
      'architecture',
      'topology',
      'stratos',
      'helios mesh',
      'bff',
      'microservices',
      'cortex',
      'edge',
      'kubernetes',
    ],
    sections: [
      {
        id: 'layered-architecture',
        heading: 'Layered Platform Architecture',
        blocks: [
          {
            type: 'paragraph',
            text: 'MSI Technologies operates a domain-oriented microservice platform organized into four strict trust boundaries: the Edge Ingress Layer (Stratos API Gateway), Client Aggregation Layer (web and mobile BFFs), Domain Service Layer inside Helios Service Mesh, and Isolated Persistence Tier.',
          },
          {
            type: 'diagram',
            diagramId: 'system-topology',
            caption:
              'Figure 3: MSI Technologies production topology across ingress, BFF, Helios mTLS domain mesh, Cortex Event Bus, and data stores.',
          },
          {
            type: 'table',
            caption: 'Architectural layer responsibilities and ownership boundaries',
            headers: ['Layer', 'Primary Components', 'Trust Boundary', 'Owning Organization'],
            rows: [
              ['Edge & Ingress', 'Stratos API Gateway, WAF, Edge Rate Limiter', 'Public TLS 1.3 termination', 'Core Networking & Edge'],
              ['Client Aggregation', 'Portal BFF, Mobile BFF, Auth Session Proxy', 'Session cookie to JWT exchange', 'Product Platform Teams'],
              ['Domain Mesh', 'Workspace, Deployment, Billing, Audit services', 'Strict mTLS via Helios SPIFFE CA', 'Domain Engineering Squads'],
              ['Event Backbone', 'Cortex Kafka Cluster, Schema Registry, DLQ', 'Topic-level ACL + Avro/Protobuf', 'Data Infrastructure'],
              ['Persistence Tier', 'Regional PostgreSQL, Redis Cluster, Object Store', 'Private subnet, KMS-encrypted', 'Database Reliability (DBRE)'],
            ],
          },
        ],
      },
      {
        id: 'ownership-rules',
        heading: 'Service Boundary & Database Isolation Rules',
        blocks: [
          {
            type: 'list',
            items: [
              {
                lead: 'Zero cross-service database queries:',
                text: 'Each domain service owns its relational schema and credentials exclusively. Other services must read or mutate state only through versioned gRPC/REST contracts or subscribed Cortex domain events.',
              },
              {
                lead: 'Stateless compute pods:',
                text: 'All application workloads deploy as immutable containers on regional Kubernetes clusters with horizontal pod autoscaling; ephemeral local disk must never store durable state.',
              },
              {
                lead: 'Dependency tier isolation:',
                text: 'Tier-1 critical path services (Meridian Identity, Stratos Gateway, Audit Ledger) may never hold a synchronous runtime dependency on Tier-2 or Tier-3 services.',
              },
            ],
          },
        ],
      },
    ],
    relatedIds: ['MSI-ARCH-002', 'MSI-ARCH-003', 'MSI-AUTH-001', 'MSI-GOV-001'],
  },
  {
    id: 'MSI-ARCH-002',
    slug: 'service-communication',
    categorySlug: 'application-architecture',
    path: '/docs/application-architecture/service-communication',
    canonicalUrl: `${CANONICAL_BASE_URL}/docs/application-architecture/service-communication`,
    title: 'Inter-Service Communication & Resilience',
    summary:
      'Standards for synchronous gRPC over Helios mTLS, asynchronous Cortex domain events, deadline propagation, circuit breaking, and OpenTelemetry tracing.',
    ownerTeam: 'Principal Architecture Group',
    author: 'Elena Vargas',
    lastUpdated: '2026-11-24',
    readTimeMinutes: 7,
    status: 'Current',
    reviewCycleDays: 90,
    keywords: [
      'grpc',
      'mtls',
      'spiffe',
      'kafka',
      'cortex',
      'circuit breaker',
      'timeout',
      'opentelemetry',
      'traceparent',
    ],
    sections: [
      {
        id: 'sync-vs-async',
        heading: 'Choosing Synchronous gRPC vs. Asynchronous Events',
        blocks: [
          {
            type: 'paragraph',
            text: 'Internal request-response queries use Protocol Buffers over gRPC with strict mTLS identity enforcement through Helios Mesh. Cross-domain side effects (such as billing metering, search indexing, and audit fan-out) must publish immutable events to Cortex Event Bus via the transactional outbox pattern.',
          },
          {
            type: 'diagram',
            diagramId: 'service-mesh',
            caption:
              'Figure 4: East-west service communication via Helios mTLS sidecars alongside transactional outbox publishing to Cortex Event Bus.',
          },
          {
            type: 'table',
            headers: ['Pattern', 'Transport', 'Max Timeout / SLA', 'Typical Use Cases'],
            rows: [
              ['Sync Query / Command', 'gRPC over HTTP/2 + mTLS', '300ms p99 (1,500ms hard deadline)', 'AuthZ policy check, workspace lookup, immediate validation'],
              ['Async Domain Event', 'Cortex Kafka + Protobuf', 'At-least-once (< 2s p99 delivery)', 'Deployment audit trails, webhook dispatch, index updates'],
              ['Long-Running Workflow', 'Temporal / Durable Queue', 'Minutes to hours with checkpoints', 'Multi-region backfill, compliance archive generation'],
            ],
          },
        ],
      },
      {
        id: 'resilience-controls',
        heading: 'Deadlines, Retries & Circuit Breaking',
        blocks: [
          {
            type: 'callout',
            variant: 'warning',
            title: 'Never retry non-idempotent writes without an Idempotency-Key',
            body: 'Automatic mesh retries are enabled exclusively for idempotent gRPC methods (GET/LIST/HEAD or explicitly annotated idempotent commands) with capped jittered backoff and a retry budget of 20% of active requests.',
          },
          {
            type: 'code',
            language: 'yaml',
            filename: 'helios-traffic-policy.yaml',
            code: `apiVersion: mesh.msitech.example/v1alpha2
kind: TrafficPolicy
metadata:
  name: deployments-service-policy
  namespace: platform-core
spec:
  targetService: deployments.platform-core.svc.cluster.local
  mtls:
    mode: STRICT
    allowedPrincipals:
      - spiffe://msitech.example/ns/edge/sa/stratos-gateway
      - spiffe://msitech.example/ns/bff/sa/portal-bff
  timeouts:
    request: 1200ms
    idle: 60s
  outlierDetection:
    consecutive5xxErrors: 5
    interval: 10s
    baseEjectionTime: 30s
    maxEjectionPercent: 25`,
          },
        ],
      },
      {
        id: 'distributed-tracing',
        heading: 'Context & Trace Propagation',
        blocks: [
          {
            type: 'paragraph',
            text: 'All services propagate W3C traceparent and tracestate headers across HTTP, gRPC metadata, and Kafka message headers. Structured JSON logs must attach trace_id, span_id, and x_msi_request_id automatically through the shared observability SDK.',
          },
        ],
      },
    ],
    relatedIds: ['MSI-ARCH-001', 'MSI-ARCH-003', 'MSI-API-001', 'MSI-SEC-002'],
  },
  {
    id: 'MSI-ARCH-003',
    slug: 'data-persistence-strategy',
    categorySlug: 'application-architecture',
    path: '/docs/application-architecture/data-persistence-strategy',
    canonicalUrl: `${CANONICAL_BASE_URL}/docs/application-architecture/data-persistence-strategy`,
    title: 'Data Persistence & Multi-Region Strategy',
    summary:
      'Relational schema guidelines, transactional outbox delivery, Redis caching conventions, and regional active-passive disaster recovery targets.',
    ownerTeam: 'Principal Architecture Group',
    author: 'Samira Haddad',
    lastUpdated: '2026-11-11',
    readTimeMinutes: 6,
    status: 'Current',
    reviewCycleDays: 90,
    keywords: [
      'database',
      'postgresql',
      'redis',
      'outbox',
      'multi-region',
      'failover',
      'rpo',
      'rto',
      'caching',
    ],
    sections: [
      {
        id: 'recovery-objectives',
        heading: 'Service Tier Recovery Objectives (RPO / RTO)',
        blocks: [
          {
            type: 'paragraph',
            text: 'Production databases run managed PostgreSQL 16 clusters across three availability zones in the primary region (us-east-prod) with asynchronous cross-region WAL streaming to our warm standby region (us-west-dr).',
          },
          {
            type: 'table',
            headers: ['Service Tier', 'RPO Target', 'RTO Target', 'Backup Retention', 'Failover Drill Cadence'],
            rows: [
              ['Tier-1 (Identity, Gateway, Ledger)', '< 60 seconds', '< 15 minutes', '35 days PITR + 7-year archive', 'Quarterly automated drill'],
              ['Tier-2 (Workspaces, CI/CD)', '< 5 minutes', '< 60 minutes', '35 days PITR', 'Semi-annual drill'],
              ['Tier-3 (Internal Analytics)', '< 4 hours', '< 8 hours', '14 days daily snapshots', 'Annual verification'],
            ],
          },
        ],
      },
      {
        id: 'transactional-outbox',
        heading: 'Transactional Outbox & Cache Invalidation',
        blocks: [
          {
            type: 'list',
            items: [
              {
                lead: 'Atomic state + event writes:',
                text: 'Domain mutations write both the entity row and an outbox_events row in the same PostgreSQL transaction. A Debezium CDC relay publishes committed rows to Cortex Kafka with zero dual-write drift.',
              },
              {
                lead: 'Explicit cache TTLs:',
                text: 'Every Redis key must specify a bounded TTL (<= 15 minutes for authorization metadata, <= 60 minutes for catalog lookups) and a namespace prefix matching the owning service.',
              },
              {
                lead: 'Expand-and-contract migrations:',
                text: 'Schema migrations must remain backward-compatible with the currently running N-1 release so rolling deployments and automated rollbacks never fail on missing columns.',
              },
            ],
          },
        ],
      },
    ],
    relatedIds: ['MSI-ARCH-001', 'MSI-ARCH-002', 'MSI-SEC-001', 'MSI-DEV-003'],
  },
];
