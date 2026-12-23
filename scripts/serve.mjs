import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';

const file = new URL('../index.html', import.meta.url);
const port = Number(process.env.PORT ?? 8080);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw Error('Invalid PORT');

createServer(async (req, res) => {
  const path = req.url.split('?')[0];
  if (!['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(405, {Allow:'GET, HEAD'}).end();
    return;
  }
  if (path !== '/' && path !== '/index.html') {
    res.writeHead(404).end('Not found');
    return;
  }
  try {
    const body = await readFile(file);
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Length': body.length,
      'Cache-Control': 'no-store'
    });
    res.end(req.method === 'HEAD' ? undefined : body);
  } catch {
    res.writeHead(500).end('Build index.html with npm run build.');
  }
}).listen(port, '127.0.0.1', () => console.log('Tachy: http://127.0.0.1:' + port));
