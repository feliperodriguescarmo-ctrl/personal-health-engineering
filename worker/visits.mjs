const VISITS_PATH = '/api/visits';
const VISIT_ID = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;
const RETENTION_MS = 30 * 24 * 60 * 60 * 1000;

function json(value, status = 200) {
  return Response.json(value, {
    status,
    headers: { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' },
  });
}

export async function visitRoute(request, env) {
  const url = new URL(request.url);
  if (url.pathname !== VISITS_PATH) return null;

  const email = request.headers.get('oai-authenticated-user-email')?.trim().toLowerCase();
  const owner = env.VISITS_OWNER_EMAIL?.trim().toLowerCase();
  if (!owner || !env.DB) return json({ error: 'unavailable' }, 503);
  const isOwner = email === owner;
  const now = Date.now();
  const cutoff = now - RETENTION_MS;

  if (request.method === 'GET') {
    if (!isOwner) return json({ error: email ? 'forbidden' : 'sign-in' }, email ? 403 : 401);
    const row = await env.DB.prepare(
      'SELECT count(*) AS total, max(visited_at) AS last FROM visits WHERE visited_at >= ?',
    ).bind(cutoff).first();
    return json({ total: row.total, last: row.last, days: 30 });
  }

  if (request.method !== 'POST') return json({ error: 'method' }, 405);
  if (request.headers.get('Origin') !== url.origin) return json({ error: 'origin' }, 403);
  if (!request.headers.get('Content-Type')?.startsWith('text/plain')) return json({ error: 'format' }, 415);
  const length = Number(request.headers.get('Content-Length'));
  if (length > 64) return json({ error: 'size' }, 413);
  if (!request.body) return json({ error: 'format' }, 400);
  const reader = request.body.getReader();
  const bytes = new Uint8Array(64);
  let offset = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (offset + value.length > bytes.length) {
      await reader.cancel();
      return json({ error: 'size' }, 413);
    }
    bytes.set(value, offset);
    offset += value.length;
  }
  const visitId = new TextDecoder().decode(bytes.subarray(0, offset));
  if (!VISIT_ID.test(visitId)) return json({ error: 'format' }, 400);

  if (isOwner) {
    await env.DB.prepare('DELETE FROM visits WHERE visit_id = ?').bind(visitId).run();
    return json({ counted: false });
  }

  await env.DB.batch([
    env.DB.prepare('INSERT OR IGNORE INTO visits (visit_id, visited_at) VALUES (?, ?)').bind(visitId, now),
    env.DB.prepare('DELETE FROM visits WHERE visited_at < ?').bind(cutoff),
  ]);
  return json({ counted: true });
}
