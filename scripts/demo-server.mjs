import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,basename} from 'node:path';
const m={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json'};
const root=resolve('dist');
const fixtures=JSON.parse(await readFile('examples/dashboard.synthetic.json','utf8'));
http.createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store');
  const path=new URL(req.url,'http://localhost').pathname;
  if(path==='/api/health'){res.setHeader('Content-Type','application/json');return res.end(JSON.stringify(fixtures));}
  if(path.startsWith('/api/')){res.writeHead(503,{'Content-Type':'application/json'});return res.end(JSON.stringify({error:'demo-local-sem-integracao'}));}
  const name=path==='/'?'index.html':basename(path);
  try{const bytes=await readFile(resolve(root,name));res.setHeader('Content-Type',m[extname(name)]||'application/octet-stream');res.end(bytes);}catch{res.writeHead(404);res.end();}
}).listen(8080,'127.0.0.1',()=>console.log('Demo sintética: http://127.0.0.1:8080'));
