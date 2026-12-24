import { createRemoteJWKSet, jwtVerify } from 'jose';

// With Static Assets the internal router does not forward ctx.access.
// Cache only the issuer's public verification keys, never the request identity.
const keySets = new Map();
export async function identify(request, env) {
  const token = request.headers.get('Cf-Access-Jwt-Assertion');
  const issuer = env.ACCESS_ISSUER, audience = env.ACCESS_AUD;
  if (!token || !issuer || !audience || new URL(request.url).hostname !== 'studyhub.thangvo.workers.dev') return null;
  if (!keySets.has(issuer)) keySets.set(issuer, createRemoteJWKSet(new URL('/cdn-cgi/access/certs', issuer)));
  try {
    const { payload } = await jwtVerify(token, keySets.get(issuer), {
      algorithms: ['RS256'], issuer, audience, requiredClaims: ['exp', 'sub', 'email']
    });
    if (payload.type !== 'app' || typeof payload.email !== 'string' || !payload.email.trim()
      || typeof payload.sub !== 'string' || !payload.sub.trim()) return null;
    return { owner: payload.sub, email: payload.email.trim().toLowerCase() };
  } catch { return null; }
}
