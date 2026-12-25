const {test}=require('node:test'),assert=require('node:assert/strict');
test('identity header from direct caller is stripped; only explicit trusted mode preserves it',async()=>{
 const {authenticatedRequest}=await import('../worker/auth.mjs');
 const req=new Request('https://example.invalid/api/health',{headers:{'oai-authenticated-user-email':'demo@example.invalid'}});
 for(const config of [{},{AUTH_MODE:'cloudflare-access',ACCESS_ISSUER:'https://demo.cloudflareaccess.com',ACCESS_AUDIENCE:'demo'}]){
  const result=await authenticatedRequest(req,config);assert.equal(result.headers.get('oai-authenticated-user-email'),null);
 }
 assert.equal((await authenticatedRequest(req,{AUTH_MODE:'trusted-sites-gateway'})).headers.get('oai-authenticated-user-email'),'demo@example.invalid');
});
