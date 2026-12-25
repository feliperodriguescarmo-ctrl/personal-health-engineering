const DRIVE_ENDPOINT = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/;
const DRIVE_MAX_BYTES = 800000;
const DRIVE_ERRORS = new Set(['size','drive-timeout','google-http','google-login','google-format','google-rejected','wrong-script']);

async function sendToAppsScript(url, secret, data) {
  // Sign ASCII JSON to make the signature independent of Apps Script's text encoding.
  const payload = JSON.stringify({ ...data, sentAt: Date.now() }).replace(/[\u007f-\uffff]/g,
    character => '\\u' + character.charCodeAt(0).toString(16).padStart(4,'0'));
  const bytes = new TextEncoder().encode(payload);
  if (bytes.byteLength > DRIVE_MAX_BYTES) throw new Error('size');
  const key = await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  const digest = new Uint8Array(await crypto.subtle.sign('HMAC',key,bytes));
  const signature = [...digest].map(byte=>byte.toString(16).padStart(2,'0')).join('');
  const response = await fetch(url,{
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({payload,signature}),
    signal:AbortSignal.timeout(45000),
  }).catch(error=>{throw new Error(error.name==='TimeoutError'?'drive-timeout':'google-http')});
  if (response.url && new URL(response.url).hostname==='accounts.google.com') throw new Error('google-login');
  if (!response.ok) throw new Error('google-http');
  const result = await response.json().catch(()=>{throw new Error('google-format')});
  if (result?.ok !== true) throw new Error(result && Object.hasOwn(result,'sucesso')?'wrong-script':'google-rejected');
  return result;
}

export async function driveRoute(request,env,scriptTemplate) {
  const url = new URL(request.url);
  const response = (data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}});
  const email = request.headers.get('oai-authenticated-user-email')?.trim().toLowerCase();
  const owner = env.VISITS_OWNER_EMAIL?.trim().toLowerCase();
  if (!env.DRIVE_SYNC_SECRET || !env.DRIVE_SYNC_FOLDER || !owner || !env.DB) return response({error:'unavailable'},503);
  if (email !== owner) return response({error:'auth'},email?403:401);
  try {
    const current = await env.DB.prepare('SELECT endpoint FROM drive_sync_config WHERE id = 1').first();
    if (request.method === 'GET') {
      if (url.pathname === '/api/health') {
        if (!current || !DRIVE_ENDPOINT.test(current.endpoint)) return response({error:'setup'},409);
        const result = await sendToAppsScript(current.endpoint,env.DRIVE_SYNC_SECRET,{action:'dashboard'});
        if (!result.dashboard) return response({error:'google-format'},502);
        return response(result.dashboard);
      }
      if (url.pathname.endsWith('/setup')) {
        return response({script:scriptTemplate.replace('__FOLDER__',env.DRIVE_SYNC_FOLDER).replace('__SECRET__',env.DRIVE_SYNC_SECRET)});
      }
      return response({configured:!!current});
    }
    if (request.method !== 'POST' || request.headers.get('Origin') !== url.origin ||
        !request.headers.get('Content-Type')?.startsWith('application/json')) return response({error:'request'},403);
    const reader=request.body?.getReader();
    if(!reader)return response({error:'request'},400);
    const chunks=[];
    let total=0;
    while(true){
      const {done,value}=await reader.read();
      if(done)break;
      total+=value.byteLength;
      if(total>DRIVE_MAX_BYTES){await reader.cancel();return response({error:'size'},413)}
      chunks.push(value);
    }
    const data=JSON.parse(await new Response(new Blob(chunks)).text());
    if (url.pathname.endsWith('/setup')) {
      if (typeof data.endpoint !== 'string' || !DRIVE_ENDPOINT.test(data.endpoint)) return response({error:'url'},400);
      await sendToAppsScript(data.endpoint,env.DRIVE_SYNC_SECRET,{action:'ping'});
      await env.DB.prepare('INSERT OR REPLACE INTO drive_sync_config (id, endpoint) VALUES (1, ?)').bind(data.endpoint).run();
      return response({configured:true});
    }
    if (!current || !DRIVE_ENDPOINT.test(current.endpoint)) return response({error:'setup'},409);
    if(!Array.isArray(data.days)||data.days.length>40||data.days.some(day=>!day||!/^\d{4}-\d{2}-\d{2}$/.test(day.date)||!Array.isArray(day.sessions)||day.sessions.length>250)) {
      return response({error:'format'},400);
    }
    const action=data.action??'sync';
    if(!['sync','manual','remove'].includes(action))return response({error:'format'},400);
    const result=await sendToAppsScript(current.endpoint,env.DRIVE_SYNC_SECRET,{action,days:data.days});
    return response({days:result.days});
  } catch (error) {
    const code = DRIVE_ERRORS.has(error?.message) ? error.message : 'drive';
    console.warn('drive-sync',code);
    return response({error:code},code==='size'?413:502);
  }
}
