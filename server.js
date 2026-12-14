import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const port = Number(process.env.PORT || 3000);
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png' };

const server = createServer(async (req, res) => {
  try {
    const requestPath = decodeURIComponent((req.url || '/').split('?')[0]);
    const safePath = normalize(requestPath).replace(/^\.\.(\/|\\|$)/, '');
    const relativePath = safePath.replace(/^[/\\]+/, '');
    let filePath = join(root, relativePath === '' ? 'index.html' : relativePath);
    if (relativePath === 'manus-routes.json') filePath = join(root, 'public', 'manus-routes.json');
    try { await stat(filePath); } catch { filePath = join(root, 'index.html'); }
    const body = await readFile(filePath);
    res.writeHead(200, { 'Content-Type': types[extname(filePath)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(body);
  } catch {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Server error');
  }
});

server.listen(port, '0.0.0.0', () => console.log(`DataPulse preview listening on ${port}`));
