import { DiagramId } from '../content/types';

interface ArchitectureDiagramProps {
  diagramId: DiagramId;
  caption: string;
}

export function ArchitectureDiagram({ diagramId, caption }: ArchitectureDiagramProps) {
  return (
    <figure className="my-6 rounded-lg border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
      <div className="overflow-x-auto">
        {diagramId === 'auth-flow' && <AuthFlowSvg />}
        {diagramId === 'token-lifecycle' && <TokenLifecycleSvg />}
        {diagramId === 'system-topology' && <SystemTopologySvg />}
        {diagramId === 'service-mesh' && <ServiceMeshSvg />}
      </div>
      <figcaption className="mt-3 border-t border-slate-200/80 pt-2.5 text-xs text-slate-600">
        {caption}
      </figcaption>
    </figure>
  );
}

function AuthFlowSvg() {
  return (
    <svg
      viewBox="0 0 740 245"
      className="h-auto w-full min-w-[560px]"
      role="img"
      aria-label="OAuth 2.1 Authorization Code with PKCE sequence diagram"
    >
      <defs>
        <marker id="arrow-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#1D4ED8" />
        </marker>
        <marker id="arrow-slate" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569" />
        </marker>
      </defs>

      {[
        { x: 20, label: 'Browser SPA' },
        { x: 205, label: 'Application BFF' },
        { x: 390, label: 'Meridian Identity' },
        { x: 575, label: 'Stratos Gateway' },
      ].map((actor) => (
        <g key={actor.label}>
          <rect x={actor.x} y="12" width="145" height="36" rx="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
          <text x={actor.x + 72.5} y="34" textAnchor="middle" fill="#0F172A" fontSize="12" fontWeight="600">
            {actor.label}
          </text>
          <line x1={actor.x + 72.5} y1="48" x2={actor.x + 72.5} y2="232" stroke="#CBD5E1" strokeDasharray="4 4" />
        </g>
      ))}

      <line x1="93" y1="78" x2="274" y2="78" stroke="#1D4ED8" strokeWidth="1.5" markerEnd="url(#arrow-blue)" />
      <text x="184" y="71" textAnchor="middle" fill="#1E293B" fontSize="11">1. GET /app (no cookie)</text>

      <line x1="278" y1="108" x2="459" y2="108" stroke="#1D4ED8" strokeWidth="1.5" markerEnd="url(#arrow-blue)" />
      <text x="369" y="101" textAnchor="middle" fill="#1E293B" fontSize="11">2. 302 /authorize + PKCE S256</text>

      <line x1="462" y1="140" x2="281" y2="140" stroke="#475569" strokeWidth="1.5" markerEnd="url(#arrow-slate)" />
      <text x="372" y="133" textAnchor="middle" fill="#334155" fontSize="11">3. Callback ?code + state (after FIDO2 MFA)</text>

      <line x1="278" y1="172" x2="459" y2="172" stroke="#1D4ED8" strokeWidth="1.5" markerEnd="url(#arrow-blue)" />
      <text x="369" y="165" textAnchor="middle" fill="#1E293B" fontSize="11">4. POST /oauth2/token (mTLS + code_verifier)</text>

      <line x1="278" y1="206" x2="96" y2="206" stroke="#475569" strokeWidth="1.5" markerEnd="url(#arrow-slate)" />
      <text x="186" y="199" textAnchor="middle" fill="#334155" fontSize="11">5. Set __Host-msi_session</text>

      <line x1="278" y1="224" x2="644" y2="224" stroke="#1D4ED8" strokeWidth="1.5" markerEnd="url(#arrow-blue)" />
      <text x="462" y="217" textAnchor="middle" fill="#1D4ED8" fontSize="11" fontWeight="500">6. Proxied API calls with Bearer ES256 JWT</text>
    </svg>
  );
}

function TokenLifecycleSvg() {
  return (
    <svg
      viewBox="0 0 740 180"
      className="h-auto w-full min-w-[560px]"
      role="img"
      aria-label="Access token and rotating refresh token lifecycle diagram"
    >
      <defs>
        <marker id="tl-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#1D4ED8" />
        </marker>
        <marker id="tl-warn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#B45309" />
        </marker>
      </defs>

      <rect x="16" y="26" width="155" height="64" rx="6" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="1.4" />
      <text x="93" y="51" textAnchor="middle" fill="#0F172A" fontSize="12" fontWeight="600">Initial Grant (t=0m)</text>
      <text x="93" y="70" textAnchor="middle" fill="#475569" fontSize="11">AT1 (15m) + RT1 (Family F1)</text>

      <line x1="171" y1="58" x2="225" y2="58" stroke="#1D4ED8" strokeWidth="1.5" markerEnd="url(#tl-arrow)" />

      <rect x="228" y="26" width="185" height="64" rx="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
      <text x="320" y="51" textAnchor="middle" fill="#0F172A" fontSize="12" fontWeight="600">Proactive Refresh (t=13m)</text>
      <text x="320" y="70" textAnchor="middle" fill="#475569" fontSize="11">RT1 spent -&gt; AT2 + RT2 issued</text>

      <line x1="413" y1="58" x2="467" y2="58" stroke="#1D4ED8" strokeWidth="1.5" markerEnd="url(#tl-arrow)" />

      <rect x="470" y="26" width="250" height="64" rx="6" fill="#EFF6FF" stroke="#93C5FD" strokeWidth="1.2" />
      <text x="595" y="51" textAnchor="middle" fill="#1E3A8A" fontSize="12" fontWeight="600">Continuous Session (Up to 14d)</text>
      <text x="595" y="70" textAnchor="middle" fill="#1E40AF" fontSize="11">Sliding 7d idle / 14d absolute cap</text>

      <path d="M 320 90 L 320 132 L 467 132" fill="none" stroke="#B45309" strokeWidth="1.5" strokeDasharray="4 3" markerEnd="url(#tl-warn)" />
      <text x="235" y="128" textAnchor="middle" fill="#92400E" fontSize="11" fontWeight="500">Spent RT1 replayed?</text>

      <rect x="470" y="108" width="250" height="52" rx="6" fill="#FFFBEB" stroke="#FCD34D" strokeWidth="1.2" />
      <text x="595" y="131" textAnchor="middle" fill="#92400E" fontSize="12" fontWeight="600">Revoke Entire Family F1</text>
      <text x="595" y="148" textAnchor="middle" fill="#78350F" fontSize="11">Invalidate RT2 + alert Cortex Ledger</text>
    </svg>
  );
}

function SystemTopologySvg() {
  return (
    <svg
      viewBox="0 0 740 230"
      className="h-auto w-full min-w-[560px]"
      role="img"
      aria-label="MSI Technologies four-tier system architecture topology diagram"
    >
      <defs>
        <marker id="topo-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#334155" />
        </marker>
      </defs>

      <rect x="14" y="18" width="130" height="190" rx="6" fill="#FFFFFF" stroke="#CBD5E1" />
      <text x="79" y="42" textAnchor="middle" fill="#64748B" fontSize="10" fontWeight="600">EDGE INGRESS</text>
      <rect x="28" y="60" width="102" height="54" rx="5" fill="#EFF6FF" stroke="#93C5FD" />
      <text x="79" y="83" textAnchor="middle" fill="#1E3A8A" fontSize="11" fontWeight="600">Stratos Gateway</text>
      <text x="79" y="100" textAnchor="middle" fill="#3B82F6" fontSize="10">TLS 1.3 · WAF</text>
      <rect x="28" y="132" width="102" height="54" rx="5" fill="#F8FAFC" stroke="#CBD5E1" />
      <text x="79" y="155" textAnchor="middle" fill="#0F172A" fontSize="11" fontWeight="600">Meridian IdP</text>
      <text x="79" y="172" textAnchor="middle" fill="#64748B" fontSize="10">OIDC · JWKS</text>

      <line x1="144" y1="88" x2="178" y2="88" stroke="#334155" strokeWidth="1.4" markerEnd="url(#topo-arrow)" />

      <rect x="182" y="18" width="128" height="190" rx="6" fill="#FFFFFF" stroke="#CBD5E1" />
      <text x="246" y="42" textAnchor="middle" fill="#64748B" fontSize="10" fontWeight="600">AGGREGATION</text>
      <rect x="196" y="60" width="100" height="54" rx="5" fill="#F8FAFC" stroke="#CBD5E1" />
      <text x="246" y="83" textAnchor="middle" fill="#0F172A" fontSize="11" fontWeight="600">Portal BFF</text>
      <text x="246" y="100" textAnchor="middle" fill="#64748B" fontSize="10">Session Vault</text>
      <rect x="196" y="132" width="100" height="54" rx="5" fill="#F8FAFC" stroke="#CBD5E1" />
      <text x="246" y="155" textAnchor="middle" fill="#0F172A" fontSize="11" fontWeight="600">Mobile BFF</text>
      <text x="246" y="172" textAnchor="middle" fill="#64748B" fontSize="10">Graph Adapter</text>

      <line x1="310" y1="88" x2="344" y2="88" stroke="#334155" strokeWidth="1.4" markerEnd="url(#topo-arrow)" />

      <rect x="348" y="18" width="194" height="190" rx="6" fill="#EFF6FF" stroke="#93C5FD" />
      <text x="445" y="42" textAnchor="middle" fill="#1D4ED8" fontSize="10" fontWeight="600">HELIOS SERVICE MESH (mTLS)</text>
      <rect x="364" y="58" width="162" height="36" rx="5" fill="#FFFFFF" stroke="#BFDBFE" />
      <text x="445" y="80" textAnchor="middle" fill="#0F172A" fontSize="11" fontWeight="600">Workspace Service (gRPC)</text>
      <rect x="364" y="104" width="162" height="36" rx="5" fill="#FFFFFF" stroke="#BFDBFE" />
      <text x="445" y="126" textAnchor="middle" fill="#0F172A" fontSize="11" fontWeight="600">Deployments Service (gRPC)</text>
      <rect x="364" y="150" width="162" height="36" rx="5" fill="#FFFFFF" stroke="#BFDBFE" />
      <text x="445" y="172" textAnchor="middle" fill="#0F172A" fontSize="11" fontWeight="600">Audit &amp; Policy Engine</text>

      <line x1="542" y1="88" x2="574" y2="88" stroke="#334155" strokeWidth="1.4" markerEnd="url(#topo-arrow)" />
      <line x1="542" y1="158" x2="574" y2="158" stroke="#334155" strokeWidth="1.4" markerEnd="url(#topo-arrow)" />

      <rect x="578" y="18" width="148" height="190" rx="6" fill="#FFFFFF" stroke="#CBD5E1" />
      <text x="652" y="42" textAnchor="middle" fill="#64748B" fontSize="10" fontWeight="600">EVENTS &amp; DATA</text>
      <rect x="592" y="60" width="120" height="54" rx="5" fill="#F8FAFC" stroke="#CBD5E1" />
      <text x="652" y="83" textAnchor="middle" fill="#0F172A" fontSize="11" fontWeight="600">PostgreSQL 16</text>
      <text x="652" y="100" textAnchor="middle" fill="#64748B" fontSize="10">Isolated per service</text>
      <rect x="592" y="132" width="120" height="54" rx="5" fill="#F8FAFC" stroke="#CBD5E1" />
      <text x="652" y="155" textAnchor="middle" fill="#0F172A" fontSize="11" fontWeight="600">Cortex Kafka</text>
      <text x="652" y="172" textAnchor="middle" fill="#64748B" fontSize="10">Outbox + Audit Bus</text>
    </svg>
  );
}

function ServiceMeshSvg() {
  return (
    <svg
      viewBox="0 0 740 165"
      className="h-auto w-full min-w-[560px]"
      role="img"
      aria-label="Helios mTLS east-west communication and transactional outbox diagram"
    >
      <defs>
        <marker id="sm-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#1D4ED8" />
        </marker>
      </defs>

      <rect x="18" y="24" width="190" height="114" rx="6" fill="#FFFFFF" stroke="#CBD5E1" />
      <text x="113" y="47" textAnchor="middle" fill="#0F172A" fontSize="12" fontWeight="600">Deployments Pod</text>
      <rect x="34" y="60" width="158" height="28" rx="4" fill="#F8FAFC" stroke="#E2E8F0" />
      <text x="113" y="78" textAnchor="middle" fill="#334155" fontSize="11">App Container (gRPC)</text>
      <rect x="34" y="96" width="158" height="28" rx="4" fill="#EFF6FF" stroke="#93C5FD" />
      <text x="113" y="114" textAnchor="middle" fill="#1D4ED8" fontSize="10" fontWeight="600">Helios Sidecar (SPIFFE mTLS)</text>

      <line x1="208" y1="110" x2="296" y2="110" stroke="#1D4ED8" strokeWidth="1.6" markerEnd="url(#sm-arrow)" />
      <text x="252" y="99" textAnchor="middle" fill="#1D4ED8" fontSize="10" fontWeight="600">mTLS + traceparent</text>

      <rect x="300" y="24" width="190" height="114" rx="6" fill="#FFFFFF" stroke="#CBD5E1" />
      <text x="395" y="47" textAnchor="middle" fill="#0F172A" fontSize="12" fontWeight="600">Policy Engine Pod</text>
      <rect x="316" y="60" width="158" height="28" rx="4" fill="#F8FAFC" stroke="#E2E8F0" />
      <text x="395" y="78" textAnchor="middle" fill="#334155" fontSize="11">RBAC + Quota Check</text>
      <rect x="316" y="96" width="158" height="28" rx="4" fill="#EFF6FF" stroke="#93C5FD" />
      <text x="395" y="114" textAnchor="middle" fill="#1D4ED8" fontSize="10" fontWeight="600">Helios Sidecar (Strict)</text>

      <line x1="490" y1="74" x2="554" y2="74" stroke="#1D4ED8" strokeWidth="1.6" markerEnd="url(#sm-arrow)" />
      <text x="522" y="64" textAnchor="middle" fill="#475569" fontSize="10">CDC Outbox</text>

      <rect x="558" y="34" width="162" height="94" rx="6" fill="#F8FAFC" stroke="#CBD5E1" />
      <text x="639" y="67" textAnchor="middle" fill="#0F172A" fontSize="12" fontWeight="600">Cortex Event Bus</text>
      <text x="639" y="88" textAnchor="middle" fill="#475569" fontSize="10">Topic: deployments.v2</text>
      <text x="639" y="106" textAnchor="middle" fill="#64748B" fontSize="10">Protobuf Schema Verified</text>
    </svg>
  );
}
