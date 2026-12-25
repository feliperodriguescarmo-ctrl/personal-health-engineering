import { authenticatedRequest } from './auth.mjs';
import { visitRoute } from './visits.mjs';
import { driveRoute } from './drive-sync.mjs';

export function siteWorker(assets, driveSetupScript = '') {
  return {
    async fetch(request, env) {
      const url = new URL(request.url);
      if (url.pathname.startsWith('/api/')) request = await authenticatedRequest(request,env);
      if (url.pathname === '/api/drive' || url.pathname === '/api/drive/setup' || url.pathname === '/api/health') {
        return driveRoute(request, env, driveSetupScript);
      }
      if (url.pathname === '/api/visits') {
        try {
          return await visitRoute(request, env);
        } catch {
          return Response.json({ error: 'unavailable' }, { status: 503, headers: { 'Cache-Control': 'private, no-store' } });
        }
      }
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return new Response('Método não permitido.', { status: 405 });
      }
      const pathname = url.pathname === '/' ? '/index.html' : url.pathname;
      const asset = Object.hasOwn(assets, pathname) ? assets[pathname] : null;
      if (!asset) return new Response('Página não encontrada.', { status: 404 });
      const [contentType, base64] = asset;
      const headers = {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=0, must-revalidate',
        'X-Content-Type-Options': 'nosniff',
      };
      return new Response(request.method === 'HEAD' ? null : Uint8Array.from(atob(base64), char => char.charCodeAt(0)), { headers });
    },
  };
}
