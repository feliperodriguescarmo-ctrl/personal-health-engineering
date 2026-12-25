// Optional independent Cloudflare Access authentication. Never trusts a caller-supplied identity header by default.
export async function authenticatedRequest(request, env) {
  const headers = new Headers(request.headers);
  const supplied = headers.get('oai-authenticated-user-email');
  headers.delete('oai-authenticated-user-email');
  if (env.AUTH_MODE === 'trusted-sites-gateway') {
    // Enable only when an inaccessible origin is protected by Sites' trusted identity gateway.
    if (supplied) headers.set('oai-authenticated-user-email', supplied);
    return new Request(request,{headers});
  }
  if (env.AUTH_MODE !== 'cloudflare-access') return new Request(request,{headers});
  try {
    const issuer = env.ACCESS_ISSUER, audience = env.ACCESS_AUDIENCE;
    if (!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(issuer||'') || !audience) throw Error('config');
    const token = request.headers.get('Cf-Access-Jwt-Assertion');
    if (!token || token.length>20000) throw Error('token');
    const parts=token.split('.'); if(parts.length!==3) throw Error('format');
    const bytes = s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(s.length/4)*4,'=')),c=>c.charCodeAt(0));
    const decode = s=>JSON.parse(new TextDecoder().decode(bytes(s)));
    const head=decode(parts[0]), claims=decode(parts[1]), now=Date.now()/1000;
    if (head.alg!=='RS256'||!head.kid||claims.iss!==issuer||!Array.isArray(claims.aud)||!claims.aud.includes(audience)||!Number.isFinite(claims.exp)||claims.exp<=now||!Number.isFinite(claims.iat)||claims.iat>now+30||(claims.nbf!=null&&(!Number.isFinite(claims.nbf)||claims.nbf>now+30))||typeof claims.email!=='string'||!claims.email.includes('@')) throw Error('claims');
    const response=await fetch(issuer+'/cdn-cgi/access/certs',{signal:AbortSignal.timeout(8000)});
    if(!response.ok)throw Error('keys');
    const {keys}=await response.json();
    const jwk=keys.find(k=>k.kid===head.kid&&k.kty==='RSA');
    if(!jwk)throw Error('kid');
    const key=await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
    const valid=await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,bytes(parts[2]),new TextEncoder().encode(parts[0]+'.'+parts[1]));
    if(valid)headers.set('oai-authenticated-user-email',claims.email);
  } catch {/* Fail closed. */}
  return new Request(request,{headers});
}
