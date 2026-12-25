import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { extname } from 'node:path';

const mime = {
  '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8', '.webmanifest':'application/manifest+json',
  '.svg':'image/svg+xml', '.png':'image/png',
};
const assets = {};
for (const file of (await readdir('dist', { withFileTypes: true })).sort((a,b) => a.name.localeCompare(b.name))) {
  const type = mime[extname(file.name)];
  if (!file.isFile() || !type) continue;
  assets['/'+file.name] = [type, (await readFile('dist/'+file.name)).toString('base64')];
}
const auth = (await readFile('worker/auth.mjs','utf8')).replace('export async function authenticatedRequest','async function authenticatedRequest');
const visits = (await readFile('worker/visits.mjs','utf8')).replace('export async function visitRoute','async function visitRoute');
const drive = (await readFile('worker/drive-sync.mjs','utf8')).replace('export async function driveRoute','async function driveRoute');
const setup = await readFile('worker/drive-apps-script.gs','utf8');
const worker = (await readFile('worker/index.mjs','utf8'))
   .replace("import { authenticatedRequest } from './auth.mjs';", '')
  .replace("import { visitRoute } from './visits.mjs';", '')
  .replace("import { driveRoute } from './drive-sync.mjs';", '')
  .replace('export function siteWorker', 'function siteWorker');
await mkdir('dist/server',{ recursive: true });
await writeFile('dist/server/index.js', auth + '\n' + visits + '\n' + drive + '\n' + worker + '\nexport default siteWorker(' + JSON.stringify(assets) + ', ' + JSON.stringify(setup) + ');\n');
