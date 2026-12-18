// Local replica of GitHub Pages' repository-prefix, native module hosting.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, resolve, sep, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const prefix = '/langchain-langgraph-field-guide/';
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.md': 'text/plain' };
const server = createServer(async (request, response) => {
  try {
    const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    if (!path.startsWith(prefix)) { response.writeHead(404).end(); return; }
    const relative = path.slice(prefix.length) || 'index.html';
    const file = resolve(root, relative);
    if (!file.startsWith(root + sep) || !/^(index\.html|src\/[^/]+\.(js|css)|public\/[^/]+)$/.test(relative)) {
      response.writeHead(404).end(); return;
    }
    const body = await readFile(file);
    response.writeHead(200, { 'Content-Type': `${types[extname(file)] || 'application/octet-stream'}; charset=utf-8` });
    response.end(body);
  } catch {
    response.writeHead(404).end();
  }
});
server.listen(4175, '127.0.0.1', () => console.log(`Native Pages preview: http://127.0.0.1:4175${prefix}`));
