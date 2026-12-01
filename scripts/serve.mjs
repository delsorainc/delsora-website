import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { siteFiles } from './site-files.mjs';
const project = fileURLToPath(new URL('../', import.meta.url));
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8' };
export function createPreviewServer() {
  return http.createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Cache-Control', 'no-store');
    // Preview only: GitHub Pages does not let this project set response headers.
    res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'");
    if (!['GET', 'HEAD'].includes(req.method)) { res.writeHead(405, { Allow: 'GET, HEAD' }); res.end(); return; }
    try {
      const url = new URL(req.url, 'http://localhost');
      const pathname = decodeURIComponent(url.pathname);
      if (pathname === '/fr') { res.writeHead(308, { Location: `/fr/${url.search}` }); res.end(); return; }
      let file = pathname.replace(/^\//, '');
      if (file === '' || file.endsWith('/')) file += 'index.html';
      const found = siteFiles.includes(file);
      if (!found) file = '404.html';
      const body = await readFile(path.join(project, file));
      res.writeHead(found ? 200 : 404, { 'Content-Type': mime[path.extname(file)] || 'text/plain; charset=utf-8' });
      res.end(req.method === 'HEAD' ? undefined : body);
    } catch { res.writeHead(400); res.end('Bad request'); }
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const port = Number(process.argv[2] || 4173);
  if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error('Choose a port from 1024 to 65535.');
  const server = createPreviewServer();
  server.on('error', error => { console.error(error.message); process.exitCode = 1; });
  server.listen(port, '127.0.0.1', () => console.log(`DELSORA preview: http://127.0.0.1:${port}/\nFrench: http://127.0.0.1:${port}/fr/\nPress Ctrl+C to stop. Only public website files are served.`));
}
