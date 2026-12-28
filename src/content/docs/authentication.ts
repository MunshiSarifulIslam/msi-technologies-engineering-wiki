import { CANONICAL_BASE_URL } from '../categories';
import { DocArticle } from '../types';

export const AUTHENTICATION_ARTICLES: DocArticle[] = [
  {
    id: 'MSI-AUTH-001',
    slug: 'login-authentication-flow',
    categorySlug: 'authentication-identity',
    path: '/docs/authentication-identity/login-authentication-flow',
    canonicalUrl: `${CANONICAL_BASE_URL}/docs/authentication-identity/login-authentication-flow`,
    title: 'Application Login & Authentication Flow',
    summary:
      'End-to-end OAuth 2.1 and OpenID Connect authorization code flow with PKCE via Meridian Identity for web and internal platform clients.',
    ownerTeam: 'Identity Platform Engineering',
    author: 'Hannah Lindholm',
    lastUpdated: '2026-11-28',
    readTimeMinutes: 7,
    status: 'Current',
    reviewCycleDays: 90,
    popularRank: 1,
    quickLinkLabel: 'OAuth 2.1 Login & PKCE Flow',
    keywords: [
      'login',
      'authentication',
      'oauth 2.1',
      'oidc',
      'pkce',
      'meridian identity',
      'sso',
      'mfa',
      'authorization code',
      'bff',
    ],
    sections: [
      {
        id: 'overview',
        heading: 'Authentication Architecture Overview',
        blocks: [
          {
            type: 'paragraph',
            text: 'All first-party web and desktop applications at MSI Technologies delegate user authentication to Meridian Identity (id.internal.msitech.example), our centralized OpenID Connect provider. Direct password handling inside product applications is prohibited; interactive login always uses the OAuth 2.1 Authorization Code grant with Proof Key for Code Exchange (PKCE, S256).',
          },
          {
            type: 'callout',
            variant: 'security',
            title: 'Mandatory BFF mediation for browser applications',
            body: 'Browser SPAs must initiate and complete code exchange through their dedicated Backend-for-Frontend (BFF) gateway rather than exchanging authorization codes directly in client JavaScript. See MSI-AUTH-003 for cookie and storage controls.',
          },
          {
            type: 'diagram',
            diagramId: 'auth-flow',
            caption:
              'Figure 1: Interactive login sequence across Browser Client, Application BFF, Meridian Identity, and Stratos API Gateway.',
          },
        ],
      },
      {
        id: 'step-by-step-flow',
        heading: 'Step-by-Step Authorization Sequence',
        blocks: [
          {
            type: 'list',
            ordered: true,
            items: [
              {
                lead: 'Session check at BFF:',
                text: 'When a user visits a protected route, the BFF inspects the __Host-msi_session cookie. If absent or expired, it generates a cryptographically random state (256-bit), nonce, and PKCE code_verifier.',
              },
              {
                lead: 'Redirect to Meridian Identity:',
                text: 'The BFF stores the state and code_verifier in an encrypted server-side Redis handshake entry (TTL 300 seconds) and responds with HTTP 302 to /oauth2/authorize carrying the S256 code_challenge.',
              },
              {
                lead: 'Primary & MFA verification:',
                text: 'Meridian Identity evaluates corporate SSO federation (FIDO2 WebAuthn passkeys or hardware security keys). High-privilege scopes require step-up phishing-resistant MFA within the last 12 hours.',
              },
              {
                lead: 'Authorization code callback:',
                text: 'Meridian Identity redirects the browser back to /auth/callback with an opaque single-use authorization code (valid for 60 seconds) and the original state parameter.',
              },
              {
                lead: 'Server-side token exchange:',
                text: 'The BFF validates state against Redis, authenticates to Meridian Identity using mTLS plus the stored code_verifier, and receives an ID Token, Access Token, and Refresh Token.',
              },
              {
                lead: 'Session establishment:',
                text: 'The BFF validates the ID Token signature, issuer, audience, and nonce, encrypts the token bundle into the session store, and issues a fresh __Host-msi_session cookie.',
              },
            ],
          },
        ],
      },
      {
        id: 'protocol-parameters',
        heading: 'Authorization Endpoint Parameters',
        blocks: [
          {
            type: 'table',
            caption: 'Required query parameters for GET https://id.internal.msitech.example/oauth2/authorize',
            headers: ['Parameter', 'Required', 'Allowed Value / Format', 'Purpose'],
            rows: [
              ['response_type', 'Yes', 'code', 'Enforces Authorization Code flow; implicit token grants are disabled.'],
              ['client_id', 'Yes', 'Registered UUID (e.g. msi-portal-web)', 'Identifies the calling BFF or native application.'],
              ['redirect_uri', 'Yes', 'Exact pre-registered HTTPS URI', 'Prevents open-redirect token leakage; wildcards are disallowed.'],
              ['scope', 'Yes', 'openid profile email workspace:read', 'Requests minimal least-privilege claims and API scopes.'],
              ['code_challenge', 'Yes', 'BASE64URL(SHA256(code_verifier))', 'Binds code exchange to the originating BFF handshake.'],
              ['code_challenge_method', 'Yes', 'S256', 'Plaintext PKCE challenges are rejected with invalid_request.'],
              ['state', 'Yes', '32-byte URL-safe random string', 'Protects callback endpoint against login CSRF.'],
              ['nonce', 'Yes', '32-byte URL-safe random string', 'Mitigates ID Token replay attacks during validation.'],
            ],
          },
        ],
      },
      {
        id: 'bff-exchange-example',
        heading: 'Reference BFF Token Exchange Implementation',
        blocks: [
          {
            type: 'paragraph',
            text: 'The example below illustrates how an MSI Technologies TypeScript BFF completes the server-to-server authorization code exchange against Meridian Identity using PKCE verification and mTLS transport.',
          },
          {
            type: 'code',
            language: 'typescript',
            filename: 'src/auth/meridianExchange.ts',
            code: `export interface TokenBundle {
  access_token: string;
  refresh_token: string;
  id_token: string;
  token_type: 'Bearer';
  expires_in: number;
}

export async function exchangeAuthorizationCode(params: {
  code: string;
  codeVerifier: string;
  redirectUri: string;
}): Promise<TokenBundle> {
  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    client_id: process.env.MERIDIAN_CLIENT_ID!,
    code: params.code,
    redirect_uri: params.redirectUri,
    code_verifier: params.codeVerifier,
  });

  const response = await fetch('https://id.internal.msitech.example/oauth2/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'X-MSI-Client-Assertion-Type': 'mtls-spiffe',
    },
    body,
  });

  if (!response.ok) {
    const problem = await response.json();
    throw new Error(\`Meridian token exchange failed: \${problem.error}\`);
  }

  return (await response.json()) as TokenBundle;
}`,
          },
        ],
      },
      {
        id: 'error-handling',
        heading: 'Standard Login Error Codes & Recovery',
        blocks: [
          {
            type: 'table',
            headers: ['Error Code', 'HTTP', 'Root Cause', 'Recommended Client Action'],
            numericColumns: [1],
            rows: [
              ['mfa_required', '403', 'Requested scope requires phishing-resistant MFA step-up.', 'Redirect with acr_values=urn:msitech:acr:fido2.'],
              ['invalid_grant', '400', 'Authorization code expired (> 60s) or already redeemed.', 'Clear handshake state and restart login once.'],
              ['account_suspended', '403', 'Directory account disabled by IAM lifecycle automation.', 'Render standardized access-denied support screen.'],
              ['clock_skew_exceeded', '401', 'BFF assertion timestamp drifted beyond 30 seconds.', 'Verify NTP sync on workload nodes; alert SRE.'],
            ],
          },
        ],
      },
    ],
    relatedIds: ['MSI-AUTH-002', 'MSI-AUTH-003', 'MSI-API-002', 'MSI-ARCH-001'],
  },
  {
    id: 'MSI-AUTH-002',
    slug: 'token-lifecycle',
    categorySlug: 'authentication-identity',
    path: '/docs/authentication-identity/token-lifecycle',
    canonicalUrl: `${CANONICAL_BASE_URL}/docs/authentication-identity/token-lifecycle`,
    title: 'Access Token & Refresh Token Lifecycle',
    summary:
      'Specification for short-lived ES256 JWT access tokens, rotating opaque refresh tokens, reuse detection, and immediate session revocation.',
    ownerTeam: 'Identity Platform Engineering',
    author: 'Marcus Chen',
    lastUpdated: '2026-12-02',
    readTimeMinutes: 8,
    status: 'Current',
    reviewCycleDays: 90,
    popularRank: 2,
    quickLinkLabel: 'Token Lifetimes & Rotation',
    keywords: [
      'access token',
      'refresh token',
      'jwt',
      'es256',
      'rotation',
      'revocation',
      'reuse detection',
      'ttl',
      'claims',
      'jwks',
    ],
    sections: [
      {
        id: 'token-lifetimes',
        heading: 'Standard Token Lifetimes & Cryptography',
        blocks: [
          {
            type: 'paragraph',
            text: 'MSI Technologies enforces short-lived stateless JWT access tokens paired with rotating, stateful opaque refresh tokens. Short access lifetimes bound the blast radius of token exposure while rotating refresh tokens allow continuous interactive sessions without compromising revocation velocity.',
          },
          {
            type: 'table',
            caption: 'Production token lifetime and signing standards across Meridian Identity',
            headers: ['Token Type', 'Format', 'Signing / Entropy', 'Idle / Max TTL', 'Revocable'],
            rows: [
              ['Access Token', 'JWT (RFC 9068)', 'ES256 (ECDSA P-256)', '15 min (hard cap)', 'Via short TTL + JTI denylist'],
              ['Refresh Token', 'Opaque Base62', '256-bit CSPRNG + SHA-256 hash at rest', '7 days idle / 14 days absolute', 'Immediate server-side'],
              ['ID Token', 'OIDC JWT', 'ES256 (ECDSA P-256)', '10 min', 'Single-use validation'],
              ['Service M2M Token', 'JWT (SPIFFE SVID)', 'ES256 via Helios CA', '5 min', 'Automatic rotation'],
            ],
          },
          {
            type: 'diagram',
            diagramId: 'token-lifecycle',
            caption:
              'Figure 2: Access token renewal with single-use refresh token rotation and automatic token-family revocation upon replay.',
          },
        ],
      },
      {
        id: 'jwt-claims',
        heading: 'Required Access Token Claims',
        blocks: [
          {
            type: 'paragraph',
            text: 'Downstream microservices behind Stratos API Gateway validate access tokens locally using cached JWKS public keys published at /.well-known/jwks.json. Services must reject any JWT missing required claims or signed with an algorithm other than ES256.',
          },
          {
            type: 'code',
            language: 'json',
            filename: 'access-token-payload.example.json',
            code: `{
  "iss": "https://id.internal.msitech.example",
  "sub": "usr_01J8W9K3M7P2Q5R8T1V4X6Z9",
  "aud": ["https://api.msitech.example/v2"],
  "exp": 1796728500,
  "iat": 1796727600,
  "jti": "tok_9f42b7c1e0a34d88",
  "org_id": "org_msi_core",
  "dept": "platform-engineering",
  "amr": ["pwd", "hwk"],
  "scope": "workspace:read deployments:write audit:read"
}`,
          },
        ],
      },
      {
        id: 'rotation-reuse-detection',
        heading: 'Refresh Token Rotation & Reuse Detection',
        blocks: [
          {
            type: 'paragraph',
            text: 'Every call to POST /oauth2/token with grant_type=refresh_token invalidates the presented refresh token and mints a new refresh token linked to the same token family ID (fid). Meridian Identity persists a 14-day audit trail of spent token hashes per family.',
          },
          {
            type: 'callout',
            variant: 'warning',
            title: 'Automatic family revocation on replay',
            body: 'If an already-spent refresh token is presented outside a 10-second concurrent-request grace window, Meridian Identity assumes token theft, immediately revokes every active refresh token in that family, records a high-severity security event to Cortex Ledger, and forces full re-authentication.',
          },
          {
            type: 'code',
            language: 'bash',
            filename: 'refresh-token-exchange.sh',
            code: `curl -X POST https://id.internal.msitech.example/oauth2/token \\
  --cert /var/run/spiffe/bff-cert.pem \\
  --key /var/run/spiffe/bff-key.pem \\
  -H "Content-Type: application/x-www-form-urlencoded" \\
  -d "grant_type=refresh_token" \\
  -d "client_id=msi-portal-web" \\
  -d "refresh_token=rt_live_7k9m2p5x8q1v4n6b..."`,
          },
        ],
      },
      {
        id: 'proactive-renewal',
        heading: 'Proactive BFF Renewal & Logout Revocation',
        blocks: [
          {
            type: 'list',
            items: [
              {
                lead: 'Pre-expiry refresh window:',
                text: 'BFF gateways initiate refresh automatically when the remaining access token TTL drops below 120 seconds, using a per-session distributed mutex in Redis to prevent concurrent tab refresh storms.',
              },
              {
                lead: 'Explicit logout:',
                text: 'POST /auth/logout calls Meridian Identity /oauth2/revoke for the active refresh token, adds the current access token JTI to the Stratos edge denylist until exp, and clears the __Host-msi_session cookie.',
              },
              {
                lead: 'Key rotation:',
                text: 'Meridian Identity rotates ES256 signing keys every 30 days using overlapping kid values. Downstream services cache JWKS for up to 15 minutes and trigger an immediate refresh on unknown kid lookup.',
              },
            ],
          },
        ],
      },
    ],
    relatedIds: ['MSI-AUTH-001', 'MSI-AUTH-003', 'MSI-SEC-002', 'MSI-API-001'],
  },
  {
    id: 'MSI-AUTH-003',
    slug: 'token-storage-security',
    categorySlug: 'authentication-identity',
    path: '/docs/authentication-identity/token-storage-security',
    canonicalUrl: `${CANONICAL_BASE_URL}/docs/authentication-identity/token-storage-security`,
    title: 'Token Storage & Client Security',
    summary:
      'Hardened rules for session cookies, BFF encrypted token vaults, prohibition of browser web storage for credentials, and CSRF/XSS mitigation.',
    ownerTeam: 'Identity Platform Engineering',
    author: 'Priya Ramanathan',
    lastUpdated: '2026-11-19',
    readTimeMinutes: 6,
    status: 'Current',
    reviewCycleDays: 90,
    keywords: [
      'token storage',
      'httponly',
      'samesite',
      'localstorage',
      'csrf',
      'xss',
      'csp',
      'cookies',
      'session security',
    ],
    sections: [
      {
        id: 'storage-policy',
        heading: 'Approved vs. Prohibited Token Storage Patterns',
        blocks: [
          {
            type: 'paragraph',
            text: 'Cross-Site Scripting (XSS) remains the primary threat to browser-resident bearer tokens. Accordingly, MSI Technologies prohibits persisting access tokens, refresh tokens, or ID tokens in localStorage, sessionStorage, or IndexedDB in any production web application.',
          },
          {
            type: 'table',
            caption: 'Credential storage compliance matrix across client platforms',
            headers: ['Platform', 'Approved Storage Mechanism', 'Prohibited Patterns', 'Enforcement'],
            rows: [
              ['Web SPA (Standard)', 'Server-side Redis via BFF + __Host- cookie', 'localStorage, sessionStorage, JS-readable cookies', 'Vanguard CI SAST rule'],
              ['CLI / Developer Tools', 'OS Keychain (macOS Keychain, Secret Service, DPAPI)', 'Plaintext ~/.msirc or environment files in Git', 'CLI SDK default'],
              ['Native Mobile', 'iOS Keychain (AfterFirstUnlock) / Android Keystore', 'SharedPreferences, NSUserDefaults, SQLite', 'Mobile AppSec gate'],
              ['Backend Services', 'In-memory SPIFFE SVID rotated by Helios agent', 'Static long-lived API tokens in container env', 'Admission controller'],
            ],
          },
        ],
      },
      {
        id: 'cookie-attributes',
        heading: 'Mandatory Session Cookie Attributes',
        blocks: [
          {
            type: 'paragraph',
            text: 'Every BFF session cookie must use the __Host- cookie prefix so browsers enforce HTTPS-only delivery, exact host binding (no Domain attribute), and root path scoping.',
          },
          {
            type: 'code',
            language: 'http',
            filename: 'session-cookie-header.http',
            code: `Set-Cookie: __Host-msi_session=sid_01J9A4C7E2G5K8M1; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=604800`,
          },
          {
            type: 'callout',
            variant: 'info',
            title: 'Why SameSite=Lax with explicit CSRF defense',
            body: 'SameSite=Lax permits top-level GET navigations from corporate bookmarks and SSO portals while blocking cross-site POST requests. State-mutating API calls additionally verify a custom X-MSI-CSRF-Token header and strict Origin allowlist.',
          },
        ],
      },
      {
        id: 'csrf-and-csp',
        heading: 'Defense-in-Depth: CSRF & Content Security Policy',
        blocks: [
          {
            type: 'list',
            items: [
              {
                lead: 'Strict Origin verification:',
                text: 'All state-changing BFF routes (POST, PUT, PATCH, DELETE) reject requests where the Origin header does not exactly match the configured application origin.',
              },
              {
                lead: 'Nonce-based CSP:',
                text: 'Web frontends ship with script-src \'self\' \'nonce-{random}\' \'strict-dynamic\'; object-src \'none\'; frame-ancestors \'none\' to eliminate inline script injection.',
              },
              {
                lead: 'Token encryption at rest:',
                text: 'BFF Redis session payloads are encrypted with AES-256-GCM using a KMS-managed data encryption key rotated quarterly (see MSI-SEC-002).',
              },
            ],
          },
        ],
      },
    ],
    relatedIds: ['MSI-AUTH-001', 'MSI-AUTH-002', 'MSI-SEC-001', 'MSI-SEC-002'],
  },
];
