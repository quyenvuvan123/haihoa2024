const http = require('http');
const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');

const ROOT = path.join(__dirname, '..');
const PORT = 8088;
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp'
};

function readBody(req, limit = 15 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', c => {
      size += c.length;
      if (size > limit) { reject(new Error('Payload too large')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

http.createServer(async (req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);

  // Local Admin API: save data/content.json
  if (req.method === 'POST' && urlPath === '/api/save-content') {
    try {
      const raw = await readBody(req);
      const parsed = JSON.parse(raw);
      parsed.updatedAt = new Date().toISOString();
      fs.writeFileSync(path.join(ROOT, 'data', 'content.json'), JSON.stringify(parsed, null, 2), 'utf8');
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ ok: true }));
    } catch (err) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ ok: false, error: err.message }));
    }
  }

  // Local Admin API: upload image to images/
  if (req.method === 'POST' && urlPath === '/api/upload-image') {
    try {
      const { filename, dataUrl } = JSON.parse(await readBody(req));
      const m = String(dataUrl || '').match(/^data:image\/(jpeg|jpg|png|webp);base64,(.+)$/i);
      if (!m) throw new Error('Định dạng ảnh không hợp lệ');
      const ext = m[1].toLowerCase() === 'jpeg' ? 'jpg' : m[1].toLowerCase();
      const base = String(filename || 'img').replace(/\.[^.]+$/, '').replace(/[^a-z0-9_-]/gi, '_').slice(0, 40) || 'img';
      const finalName = `${base}_${Date.now()}.${ext}`;
      const relPath = `images/${finalName}`;
      fs.writeFileSync(path.join(ROOT, 'images', finalName), Buffer.from(m[2], 'base64'));
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ ok: true, path: relPath }));
    } catch (err) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ ok: false, error: err.message }));
    }
  }

  // Local Admin API: 1-click Git commit & push to GitHub
  if (req.method === 'POST' && urlPath === '/api/git-push') {
    const run = (cmd, args) => new Promise((resolve, reject) => {
      execFile(cmd, args, { cwd: ROOT, windowsHide: true }, (err, stdout, stderr) => {
        if (err) reject(new Error((stderr || stdout || err.message).trim()));
        else resolve((stdout || stderr || '').trim());
      });
    });
    try {
      await run('node', ['tools/build-static.js']);
      await run('git', ['add', 'index.html', 'style.css', 'script.js', 'content.js', 'favicon.svg', 'data', 'admin', 'images', 'tools', '.gitignore']);
      try {
        await run('git', ['commit', '-m', 'Admin: cập nhật nội dung & hình ảnh website']);
      } catch (e) {
        if (!/nothing to commit/i.test(e.message)) throw e;
      }
      const out = await run('git', ['push', 'origin', 'main']);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ ok: true, output: out || 'Pushed to origin/main' }));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ ok: false, error: err.message }));
    }
  }

  // Static files
  let filePath = path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath);
  if (!filePath.startsWith(ROOT)) { res.writeHead(403); return res.end('Forbidden'); }
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, 'index.html');
  }
  fs.readFile(filePath, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': 'no-store'
    });
    res.end(data);
  });
}).listen(PORT, '127.0.0.1', () => {
  console.log(`HHG preview server running at http://localhost:${PORT}`);
});
