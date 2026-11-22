import { createServer } from 'node:http';
import { readdir, stat } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import login from './api/login.js';
import sync from './api/sync.js';
import ping from './api/ping.js';

const root = fileURLToPath(new URL('./public/', import.meta.url));
const types = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8', '.webmanifest':'application/manifest+json', '.webp':'image/webp',
  '.svg':'image/svg+xml', '.png':'image/png', '.mp3':'audio/mpeg', '.woff2':'font/woff2', '.md':'text/plain; charset=utf-8' };
const assets = new Map();
async function indexAssets(folder = '') {
  for (const entry of await readdir(join(root, folder), {withFileTypes:true})) {
    const relative = join(folder, entry.name);
    if (entry.isDirectory()) await indexAssets(relative);
    else if (entry.isFile()) assets.set('/' + relative, join(root, relative));
  }
}
await indexAssets();
assets.set('/', assets.get('/index.html'));

const mode = process.env.HOLOCARNET_MODE || 'demo';
if (!['demo','connected'].includes(mode)) throw new Error('HOLOCARNET_MODE doit être demo ou connected.');
const school = process.env.PRONOTE_ORIGIN;
if (mode === 'connected' && (!school || !school.startsWith('https://') || new URL(school).origin !== school)) {
  throw new Error('Configure PRONOTE_ORIGIN avec l’origine HTTPS exacte de l’établissement, sans chemin.');
}

function json(res, status, data) {
  res.writeHead(status, {'Content-Type':'application/json; charset=utf-8'});
  res.end(JSON.stringify(data));
}

const routes = new Map([['/api/login',login],['/api/sync',sync],['/api/ping',ping]]);

async function api(req, res, path) {
  res.setHeader('Cache-Control', 'no-store');
  if (path === '/api/ping' && req.method === 'GET' && mode === 'demo') {
    return json(res, 200, {ok:true, app:'carnet', demoOnly:true, codeRequired:false});
  }
  const handler = routes.get(path);
  if (!handler) return json(res, 404, {message:'Rubrique inconnue.'});
  const method = handler === ping ? 'GET' : 'POST';
  if (req.method !== method) {
    res.setHeader('Allow',method);
    return json(res, 405, {message:'Méthode indisponible.'});
  }
  if (method === 'POST') {
    if (mode === 'demo') return json(res, 403, {error:'demo',message:'Cet essai utilise les données de démonstration.'});
    if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) return json(res, 415, {message:'JSON attendu.'});
    const pieces = [];
    let size = 0;
    for await (const piece of req) {
      size += piece.length;
      if (size > 65536) return json(res, 413, {message:'Demande trop volumineuse.'});
      pieces.push(piece);
    }
    try { req.body = JSON.parse(Buffer.concat(pieces).toString('utf8')); }
    catch { return json(res, 400, {message:'Demande illisible.'}); }
    const address = handler === login ? req.body?.qr?.url : req.body?.auth?.url;
    let url;
    try { url = new URL(address); } catch { /* Missing or invalid school address */ }
    if (!url || url.origin !== school || url.username || url.password) return json(res, 400, {message:'Utilise le compte de l’établissement de cet essai.'});
  }
  res.status = code => { res.statusCode = code; return res; };
  res.json = data => json(res, res.statusCode, data);
  return handler(req, res);
}

const server = createServer(async (req, res) => {
  try {
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Referrer-Policy','no-referrer');
    const path = new URL(req.url, 'http://localhost').pathname;
    if (path.startsWith('/api/')) return await api(req,res,path);
    if (!['GET','HEAD'].includes(req.method)) {
      res.setHeader('Allow','GET, HEAD'); res.writeHead(405); return res.end();
    }
    const file = assets.get(path);
    if (!file) { res.writeHead(404); return res.end(); }
    const {size} = await stat(file);
    res.writeHead(200, {'Content-Type':types[extname(file)] || 'application/octet-stream',
      'Content-Length':size,'Cache-Control':'no-cache'});
    if (req.method === 'HEAD') return res.end();
    await pipeline(createReadStream(file),res);
  } catch {
    if (!res.headersSent && !res.destroyed) json(res,500,{message:'Le serveur n’a pas terminé la demande.'});
    else res.destroy();
  }
});
server.listen(Number(process.env.PORT || 8080), '0.0.0.0', () => console.log('Holocarnet listening on ' + server.address().port));
process.on('SIGTERM', () => server.close());
