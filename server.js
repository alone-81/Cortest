/* COR3 Python 训练协议 · 学习存档服务器（零依赖）
 * 用法：node server.js        （默认端口 8787，可用 PORT 环境变量改）
 *
 * 接口：
 *   GET  /api/progress?u=<学员名>   读取学习进度
 *   POST /api/progress              保存 {name, state}
 *   GET  /api/exam?u=<学员名>       读取测试卷成绩
 *   POST /api/exam                  测试卷交卷上报 {name, paper, ...result}
 *   其余路径按静态文件托管（index.html / *.html / *.js / *.css ...）
 */
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, 'data');
const PORT = parseInt(process.env.PORT || '8787', 10);
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.gif': 'image/gif', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8', '.md': 'text/plain; charset=utf-8'
};

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

function safeName(name) {
  // 学员名 → 安全文件名：只保留中英文数字下划线连字符，限长
  const s = String(name || '').trim().replace(/[^\w\u4e00-\u9fa5-]/g, '_').slice(0, 64);
  return s || 'anonymous';
}
function userFile(name) {
  return path.join(DATA_DIR, safeName(name) + '.json');
}
function readUser(name) {
  try {
    return JSON.parse(fs.readFileSync(userFile(name), 'utf8'));
  } catch (e) {
    return null;
  }
}
function writeUser(name, data) {
  fs.writeFileSync(userFile(name), JSON.stringify(data, null, 1), 'utf8');
}
function sendJSON(res, code, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(body);
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let buf = '';
    req.on('data', c => {
      buf += c;
      if (buf.length > 2e6) { reject(new Error('body too large')); req.destroy(); }
    });
    req.on('end', () => resolve(buf));
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://localhost');
  const p = decodeURIComponent(u.pathname);

  try {
    /* ---- API ---- */
    if (p === '/api/progress' && req.method === 'GET') {
      const name = u.searchParams.get('u') || '';
      const rec = readUser(name);
      if (!rec) return sendJSON(res, 200, { found: false });
      return sendJSON(res, 200, { found: true, state: rec.state || null, updatedAt: rec.updatedAt || 0 });
    }
    if (p === '/api/progress' && req.method === 'POST') {
      const raw = await readBody(req);
      let body;
      try { body = JSON.parse(raw); } catch (e) { return sendJSON(res, 400, { ok: false, error: 'bad json' }); }
      if (!body || !body.name) return sendJSON(res, 400, { ok: false, error: 'name required' });
      const rec = readUser(body.name) || { name: safeName(body.name) };
      rec.state = body.state;
      rec.updatedAt = Date.now();
      writeUser(body.name, rec);
      return sendJSON(res, 200, { ok: true, updatedAt: rec.updatedAt });
    }
    if (p === '/api/exam' && req.method === 'POST') {
      // 测试卷交卷上报（试卷页面直接调用；也允许无服务器时静默失败）
      const raw = await readBody(req);
      let body;
      try { body = JSON.parse(raw); } catch (e) { return sendJSON(res, 400, { ok: false, error: 'bad json' }); }
      if (!body || !body.name || !body.paper) return sendJSON(res, 400, { ok: false, error: 'name & paper required' });
      const rec = readUser(body.name) || { name: safeName(body.name), state: null };
      rec.exams = rec.exams || {};
      rec.exams[body.paper] = body;
      // 同步进 state.examRes（若已有 state），方便一次拉取全部进度
      if (rec.state) {
        rec.state.examRes = rec.state.examRes || {};
        rec.state.examRes[body.paper] = body;
        rec.state.examNotified = rec.state.examNotified || {};
      }
      rec.updatedAt = Date.now();
      writeUser(body.name, rec);
      return sendJSON(res, 200, { ok: true });
    }
    if (p === '/api/exam' && req.method === 'GET') {
      const name = u.searchParams.get('u') || '';
      const rec = readUser(name);
      return sendJSON(res, 200, { found: !!rec, exams: (rec && rec.exams) || {} });
    }

    /* ---- 静态文件 ---- */
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      return sendJSON(res, 405, { ok: false, error: 'method not allowed' });
    }
    // 防目录穿越：在 URL 归一化之前检查原始请求行
    const rawPath = String(req.url || '');
    if (rawPath.includes('..') || /%2e/i.test(rawPath)) {
      res.writeHead(403); res.end('forbidden'); return;
    }
    let rel = p === '/' ? '/cor3-python-quiz.html' : p;
    // 二次防护：解码后仍有 .. 段一律拒绝
    if (/(^|[\\/])\.\.([\\/]|$)/.test(rel)) {
      res.writeHead(403); res.end('forbidden'); return;
    }
    const file = path.normalize(path.join(ROOT, rel));
    if (!file.startsWith(ROOT)) {
      res.writeHead(403); res.end('forbidden'); return;
    }
    fs.stat(file, (err, st) => {
      if (err || !st.isFile()) { res.writeHead(404); res.end('not found'); return; }
      const ext = path.extname(file).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Cache-Control': 'no-cache'
      });
      if (req.method === 'HEAD') { res.end(); return; }
      fs.createReadStream(file).pipe(res);
    });
  } catch (e) {
    sendJSON(res, 500, { ok: false, error: String(e && e.message || e) });
  }
});

server.listen(PORT, () => {
  console.log('COR3 学习存档服务器已启动: http://localhost:' + PORT);
  console.log('静态目录: ' + ROOT);
  console.log('学员数据: ' + DATA_DIR);
});
