import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 4173);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.avif': 'image/avif',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.pdf': 'application/pdf',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
};

function safeResolve(urlPath) {
  let clean = '/';
  try {
    clean = decodeURIComponent(urlPath);
  } catch {
    clean = urlPath;
  }
  const rel = clean.replace(/^\/+/, '');
  const full = path.resolve(ROOT, rel);
  if (!full.startsWith(ROOT)) return null;
  return full;
}

function findFile(urlPath) {
  if (urlPath === '/api/catalog' || urlPath === '/api/catalog/') {
    const p = path.join(ROOT, 'api', 'catalog.json');
    return fs.existsSync(p) ? p : null;
  }
  const base = safeResolve(urlPath);
  if (!base) return null;

  if (fs.existsSync(base) && fs.statSync(base).isFile()) {
    return base;
  }
  const idx = path.join(base, 'index.html');
  if (fs.existsSync(idx) && fs.statSync(idx).isFile()) {
    return idx;
  }
  const htmlFile = base + '.html';
  if (fs.existsSync(htmlFile) && fs.statSync(htmlFile).isFile()) {
    return htmlFile;
  }
  return null;
}

const server = http.createServer((req, res) => {
  const u = new URL(req.url || '/', `http://localhost:${PORT}`);
  const pathname = u.pathname;

  if (pathname === '/api/submissions' && req.method === 'POST') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ ok: true, id: 'LOCAL-BACKUP', message: 'Đã ghi nhận ở chế độ chạy backup offline.' }));
    return;
  }

  const filePath = findFile(pathname);
  if (!filePath) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('404 Not Found: ' + pathname);
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME[ext] || 'application/octet-stream';
  const stat = fs.statSync(filePath);

  // Support Range requests for MP4/WebM video streaming
  if (req.headers.range && (ext === '.mp4' || ext === '.webm')) {
    const match = /bytes=(\d+)-(\d*)/.exec(req.headers.range);
    if (match) {
      const start = parseInt(match[1], 10);
      const end = match[2] ? parseInt(match[2], 10) : stat.size - 1;
      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${stat.size}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': end - start + 1,
        'Content-Type': contentType,
      });
      fs.createReadStream(filePath, { start, end }).pipe(res);
      return;
    }
  }

  res.writeHead(200, {
    'Content-Type': contentType,
    'Content-Length': stat.size,
    'Cache-Control': 'no-cache',
  });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Vintech Backup Server dang chay tai: http://localhost:${PORT}/`);
  console.log('Nhan Ctrl + C de tat server.');
});
