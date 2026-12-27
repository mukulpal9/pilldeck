'use strict';

const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { URL } = require('url');
const { WebSocketServer } = require('ws');
const QRCode = require('qrcode');

const { ConfigStore } = require('./config-store');
const { WinBridge } = require('./win-bridge');
const { ObsClient } = require('./obs-client');
const { getLocalAddresses, getPrimaryAddress, isLoopbackAddress } = require('./network');

const PORT = Number.parseInt(process.env.PORT, 10) || 3840;
const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const TRANSFER_DIR = path.join(os.homedir(), 'Downloads', 'Pilldeck');
const MAX_UPLOAD_BYTES = 150 * 1024 * 1024; // 150 MB

function ensureTransferDir() {
  if (!fs.existsSync(TRANSFER_DIR)) {
    fs.mkdirSync(TRANSFER_DIR, { recursive: true });
  }
}

function sanitizeTransferName(raw) {
  let base = path.basename(String(raw || 'file'));
  try { base = decodeURIComponent(base); } catch {}
  base = base.replace(/[<>:"/\\|?*\x00-\x1F]/g, '_').replace(/\s+/g, ' ').trim();
  if (!base || base === '.' || base === '..') return 'transfer-file';
  return base.slice(0, 140);
}

function getUniqueTransferPath(fileName) {
  ensureTransferDir();
  const safe = sanitizeTransferName(fileName);
  const ext = path.extname(safe);
  const stem = path.basename(safe, ext) || 'file';
  let candidate = safe;
  let n = 1;
  while (fs.existsSync(path.join(TRANSFER_DIR, candidate))) {
    candidate = `${stem} (${n})${ext}`;
    n++;
  }
  return { name: candidate, fullPath: path.join(TRANSFER_DIR, candidate) };
}

function listTransferFiles() {
  ensureTransferDir();
  const entries = fs.readdirSync(TRANSFER_DIR, { withFileTypes: true });
  const files = [];
  for (const ent of entries) {
    if (!ent.isFile()) continue;
    try {
      const st = fs.statSync(path.join(TRANSFER_DIR, ent.name));
      files.push({
        name: ent.name,
        size: st.size,
        modifiedAt: st.mtime.toISOString(),
      });
    } catch {}
  }
  files.sort((a, b) => new Date(b.modifiedAt) - new Date(a.modifiedAt));
  return files;
}

function resolveTransferFile(rawName) {
  ensureTransferDir();
  const safe = sanitizeTransferName(rawName);
  const baseDir = path.resolve(TRANSFER_DIR);
  const full = path.resolve(path.join(baseDir, safe));
  if (!full.startsWith(baseDir + path.sep)) return null;
  return { name: safe, fullPath: full };
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
};

const store = new ConfigStore();
const bridge = new WinBridge();
const obs = new ObsClient();
obs.configure(store.get().settings.obs);

async function runAnyAction(action) {
  if (action && action.type === 'obs') {
    return obs.executeAction(action);
  }
  return bridge.executeAction(action);
}

function parseCookies(cookieHeader) {
  const result = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    result[key] = decodeURIComponent(val);
  }
  return result;
}

function constantTimeEquals(a, b) {
  const ba = Buffer.from(String(a || ''));
  const bb = Buffer.from(String(b || ''));
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

// Simple in-memory rate limiter for PIN verification (max 5 failed attempts per IP per 60s)
const pinAttempts = new Map();
const PIN_WINDOW_MS = 60 * 1000;
const PIN_MAX_FAILS = 5;

function getClientIp(req) {
  return String(req.socket.remoteAddress || '').replace(/^::ffff:/, '') || 'unknown';
}

function isPinRateLimited(ip) {
  const rec = pinAttempts.get(ip);
  if (!rec) return false;
  if (Date.now() > rec.resetAt) {
    pinAttempts.delete(ip);
    return false;
  }
  return rec.count >= PIN_MAX_FAILS;
}

function recordPinFailure(ip) {
  const now = Date.now();
  const rec = pinAttempts.get(ip);
  if (!rec || now > rec.resetAt) {
    pinAttempts.set(ip, { count: 1, resetAt: now + PIN_WINDOW_MS });
  } else {
    rec.count += 1;
  }
}

function clearPinFailures(ip) {
  pinAttempts.delete(ip);
}

// CSRF / Origin check: allow same-host origins and non-browser clients (no Origin header)
function isAllowedOrigin(req) {
  const secFetchSite = String(req.headers['sec-fetch-site'] || '').toLowerCase();
  if (secFetchSite && secFetchSite !== 'same-origin' && secFetchSite !== 'none') {
    return false;
  }
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    const oUrl = new URL(origin);
    const reqHost = String(req.headers.host || '').toLowerCase();
    return oUrl.host.toLowerCase() === reqHost;
  } catch {
    return false;
  }
}

function isStudioAllowed(req) {
  return isLoopbackAddress(req.socket.remoteAddress) && isAllowedOrigin(req);
}

function isAuthenticated(req, parsedUrl) {
  const cfg = store.get();
  if (!cfg.settings.requirePin) return true;
  if (isLoopbackAddress(req.socket.remoteAddress)) return true;

  const pin = cfg.settings.pin;
  const headerPin = req.headers['x-deck-pin'];
  if (headerPin && constantTimeEquals(headerPin, pin)) return true;

  if (parsedUrl) {
    const queryPin = parsedUrl.searchParams.get('pin');
    if (queryPin && constantTimeEquals(queryPin, pin)) return true;
  }

  const cookies = parseCookies(req.headers.cookie);
  if (cookies.pd_pin && constantTimeEquals(cookies.pd_pin, pin)) return true;

  return false;
}

function sendJson(res, status, data, extraHeaders = {}) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders,
  });
  res.end(body);
}

function readJsonBody(req, limitBytes = 2 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > limitBytes) {
        reject(new Error('Request body too large.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON payload.'));
      }
    });
    req.on('error', reject);
  });
}

function serveStaticFile(res, filePath) {
  const baseDir = path.resolve(PUBLIC_DIR);
  const resolved = path.resolve(filePath);
  if (resolved !== baseDir && !resolved.startsWith(baseDir + path.sep)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.stat(resolved, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const ext = path.extname(resolved).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': ['.html', '.css', '.js'].includes(ext) ? 'no-cache' : 'public, max-age=300',
    });
    fs.createReadStream(resolved).pipe(res);
  });
}

function getDeckUrl(hostOverride) {
  const cfg = store.get();
  const addresses = getLocalAddresses();
  const validHosts = addresses.map((a) => a.address);
  let host = hostOverride || cfg.settings.preferredHost;
  if (!host || (validHosts.length > 0 && !validHosts.includes(host))) {
    host = getPrimaryAddress();
  }
  const base = `http://${host}:${PORT}`;
  const deckUrl = cfg.settings.requirePin
    ? `${base}/?pin=${encodeURIComponent(cfg.settings.pin)}`
    : `${base}/`;
  return { host, base, deckUrl, addresses };
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = parsedUrl.pathname;

  try {
    // Allow QR code ?pin=XXXX visit to immediately set cookie for smooth PWA launch
    if (req.method === 'GET' && (pathname === '/' || pathname === '/deck' || pathname === '/deck/')) {
      const qPin = parsedUrl.searchParams.get('pin');
      const cfg = store.get();
      if (qPin && constantTimeEquals(qPin, cfg.settings.pin)) {
        res.setHeader('Set-Cookie', `pd_pin=${encodeURIComponent(qPin)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000`);
      }
      return serveStaticFile(res, path.join(PUBLIC_DIR, 'deck', 'index.html'));
    }

    if (req.method === 'GET' && (pathname === '/studio' || pathname === '/studio/')) {
      if (!isLoopbackAddress(req.socket.remoteAddress)) {
        res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Pilldeck Studio is only accessible locally on the PC (http://localhost:' + PORT + '/studio).');
        return;
      }
      return serveStaticFile(res, path.join(PUBLIC_DIR, 'studio', 'index.html'));
    }

    // Block cross-origin state-changing API requests (CSRF protection)
    if (pathname.startsWith('/api/') && ['POST', 'PUT', 'DELETE', 'PATCH'].includes(req.method)) {
      if (!isAllowedOrigin(req)) {
        return sendJson(res, 403, { ok: false, error: 'Cross-origin request blocked.' });
      }
    }

    // API endpoints
    if (pathname === '/api/health' && req.method === 'GET') {
      return sendJson(res, 200, { ok: true, name: 'Pilldeck', ready: bridge.ready });
    }

    if (pathname === '/api/auth/verify' && req.method === 'POST') {
      const ip = getClientIp(req);
      if (isPinRateLimited(ip)) {
        return sendJson(res, 429, { ok: false, error: 'Too many incorrect PIN attempts. Wait 1 minute and try again.' }, { 'Retry-After': '60' });
      }
      const body = await readJsonBody(req);
      const cfg = store.get();
      if (!cfg.settings.requirePin || constantTimeEquals(body.pin, cfg.settings.pin)) {
        clearPinFailures(ip);
        const cookieVal = cfg.settings.requirePin ? encodeURIComponent(cfg.settings.pin) : '';
        return sendJson(
          res,
          200,
          { ok: true },
          cookieVal ? { 'Set-Cookie': `pd_pin=${cookieVal}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000` } : {}
        );
      }
      recordPinFailure(ip);
      return sendJson(res, 401, { ok: false, error: 'Incorrect PIN.' });
    }

    if (pathname === '/api/deck' && req.method === 'GET') {
      if (!isAuthenticated(req, parsedUrl)) {
        return sendJson(res, 401, { ok: false, requiresPin: true, deckName: store.get().settings.deckName });
      }
      return sendJson(res, 200, {
        ok: true,
        config: store.getPublicDeckConfig(),
        audio: bridge.lastAudio,
        brightness: bridge.lastBrightness,
        obs: obs.getPublicState(),
      });
    }

    if (pathname === '/api/studio/config' && req.method === 'GET') {
      if (!isStudioAllowed(req)) {
        return sendJson(res, 403, { ok: false, error: 'Studio API is localhost-only.' });
      }
      return sendJson(res, 200, {
        ok: true,
        config: store.get(),
        audio: bridge.lastAudio,
        brightness: bridge.lastBrightness,
        obs: obs.getPublicState(),
        connectedClients: getClientCounts(),
        devices: getConnectedDevices(),
      });
    }

    if (pathname === '/api/obs/status' && req.method === 'GET') {
      if (!isAuthenticated(req, parsedUrl)) {
        return sendJson(res, 401, { ok: false, requiresPin: true });
      }
      const state = obs.identified ? await obs.refreshState() : obs.getPublicState();
      return sendJson(res, 200, { ok: true, obs: state });
    }

    if (pathname === '/api/studio/devices' && req.method === 'GET') {
      if (!isStudioAllowed(req)) {
        return sendJson(res, 403, { ok: false, error: 'Studio API is localhost-only.' });
      }
      return sendJson(res, 200, {
        ok: true,
        counts: getClientCounts(),
        devices: getConnectedDevices(),
      });
    }

    if (pathname === '/api/studio/config' && req.method === 'PUT') {
      if (!isStudioAllowed(req)) {
        return sendJson(res, 403, { ok: false, error: 'Studio API is localhost-only.' });
      }
      const body = await readJsonBody(req);
      const saved = store.save(body);
      obs.configure(saved.settings.obs);
      broadcast({ type: 'config_updated', config: store.getPublicDeckConfig() });
      return sendJson(res, 200, { ok: true, config: saved, obs: obs.getPublicState() });
    }

    if (pathname === '/api/studio/regenerate-pin' && req.method === 'POST') {
      if (!isStudioAllowed(req)) {
        return sendJson(res, 403, { ok: false, error: 'Studio API is localhost-only.' });
      }
      const saved = store.regeneratePin();
      broadcast({ type: 'config_updated', config: store.getPublicDeckConfig() });
      return sendJson(res, 200, { ok: true, pin: saved.settings.pin, config: saved });
    }

    if (pathname === '/api/studio/connect-info' && req.method === 'GET') {
      if (!isStudioAllowed(req)) {
        return sendJson(res, 403, { ok: false, error: 'Studio API is localhost-only.' });
      }
      const hostParam = parsedUrl.searchParams.get('host');
      const info = getDeckUrl(hostParam);
      const qrDataUrl = await QRCode.toDataURL(info.deckUrl, {
        width: 280,
        margin: 2,
        color: {
          dark: '#0c0d10',
          light: '#ffffff',
        },
      });
      const cfg = store.get();
      return sendJson(res, 200, {
        ok: true,
        port: PORT,
        host: info.host,
        baseUrl: info.base,
        deckUrl: info.deckUrl,
        addresses: info.addresses,
        requirePin: cfg.settings.requirePin,
        pin: cfg.settings.pin,
        qrDataUrl,
        firewallCommand: `New-NetFirewallRule -DisplayName "Pilldeck (Port ${PORT})" -Direction Inbound -Protocol TCP -LocalPort ${PORT} -Action Allow`,
      });
    }

    if (pathname === '/api/files' && req.method === 'GET') {
      if (!isAuthenticated(req, parsedUrl)) {
        return sendJson(res, 401, { ok: false, requiresPin: true });
      }
      return sendJson(res, 200, { ok: true, folder: TRANSFER_DIR, files: listTransferFiles() });
    }

    if (pathname === '/api/files/upload' && req.method === 'POST') {
      if (!isAuthenticated(req, parsedUrl)) {
        return sendJson(res, 401, { ok: false, requiresPin: true });
      }
      const rawName = req.headers['x-file-name'] || parsedUrl.searchParams.get('name') || 'file';
      const { name, fullPath } = getUniqueTransferPath(rawName);
      const declaredLen = Number(req.headers['content-length'] || 0);
      if (declaredLen > MAX_UPLOAD_BYTES) {
        return sendJson(res, 413, { ok: false, error: 'File too large (max 150 MB).' });
      }

      await new Promise((resolve, reject) => {
        let received = 0;
        let failed = false;
        const out = fs.createWriteStream(fullPath);

        const abort = (err) => {
          if (failed) return;
          failed = true;
          out.destroy();
          fs.unlink(fullPath, () => {});
          reject(err);
        };

        req.on('data', (chunk) => {
          received += chunk.length;
          if (received > MAX_UPLOAD_BYTES) {
            req.destroy();
            abort(new Error('File too large (max 150 MB).'));
          }
        });
        req.on('error', abort);
        out.on('error', abort);
        out.on('finish', () => { if (!failed) resolve(); });
        req.pipe(out);
      });

      const files = listTransferFiles();
      broadcast({ type: 'files_updated', files });
      return sendJson(res, 200, { ok: true, name, folder: TRANSFER_DIR, files });
    }

    if (pathname === '/api/files/download' && req.method === 'GET') {
      if (!isAuthenticated(req, parsedUrl)) {
        return sendJson(res, 401, { ok: false, requiresPin: true });
      }
      const target = resolveTransferFile(parsedUrl.searchParams.get('name'));
      if (!target || !fs.existsSync(target.fullPath)) {
        return sendJson(res, 404, { ok: false, error: 'File not found.' });
      }
      const st = fs.statSync(target.fullPath);
      res.writeHead(200, {
        'Content-Type': 'application/octet-stream',
        'Content-Length': String(st.size),
        'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(target.name)}`,
        'Cache-Control': 'no-store',
      });
      fs.createReadStream(target.fullPath).pipe(res);
      return;
    }

    if (pathname === '/api/files' && req.method === 'DELETE') {
      if (!isAuthenticated(req, parsedUrl)) {
        return sendJson(res, 401, { ok: false, requiresPin: true });
      }
      const target = resolveTransferFile(parsedUrl.searchParams.get('name'));
      if (!target || !fs.existsSync(target.fullPath)) {
        return sendJson(res, 404, { ok: false, error: 'File not found.' });
      }
      fs.unlinkSync(target.fullPath);
      const files = listTransferFiles();
      broadcast({ type: 'files_updated', files });
      return sendJson(res, 200, { ok: true, files });
    }

    if (pathname === '/api/studio/files/open-folder' && req.method === 'POST') {
      if (!isStudioAllowed(req)) {
        return sendJson(res, 403, { ok: false, error: 'Studio API is localhost-only.' });
      }
      ensureTransferDir();
      await bridge.runLaunch(TRANSFER_DIR, 'folder');
      return sendJson(res, 200, { ok: true, folder: TRANSFER_DIR });
    }

    if (pathname === '/api/audio/outputs' && req.method === 'GET') {
      if (!isAuthenticated(req, parsedUrl)) {
        return sendJson(res, 401, { ok: false, requiresPin: true });
      }
      const data = await bridge.getAudioOutputs();
      return sendJson(res, 200, { ok: true, ...data });
    }

    if (pathname === '/api/audio/output' && req.method === 'POST') {
      if (!isAuthenticated(req, parsedUrl)) {
        return sendJson(res, 401, { ok: false, requiresPin: true });
      }
      const body = await readJsonBody(req);
      let audio;
      if (body.mode === 'set') audio = await bridge.setAudioOutput(body.deviceId, body.deviceName);
      else audio = await bridge.cycleAudioOutput(body.deviceA, body.deviceB);
      broadcast({ type: 'audio', audio });
      return sendJson(res, 200, { ok: true, audio });
    }

    if (pathname === '/api/audio' && req.method === 'GET') {
      if (!isAuthenticated(req, parsedUrl)) {
        return sendJson(res, 401, { ok: false, requiresPin: true });
      }
      const audio = await bridge.getAudio();
      return sendJson(res, 200, { ok: true, audio });
    }

    if (pathname === '/api/volume' && req.method === 'POST') {
      if (!isAuthenticated(req, parsedUrl)) {
        return sendJson(res, 401, { ok: false, requiresPin: true });
      }
      const body = await readJsonBody(req);
      let audio;
      if (body.toggleMute) audio = await bridge.toggleMute();
      else if (typeof body.muted === 'boolean') audio = await bridge.setMute(body.muted);
      else audio = await bridge.setVolume(body.value);
      broadcast({ type: 'audio', audio });
      return sendJson(res, 200, { ok: true, audio });
    }

    if (pathname === '/api/brightness' && req.method === 'GET') {
      if (!isAuthenticated(req, parsedUrl)) {
        return sendJson(res, 401, { ok: false, requiresPin: true });
      }
      const brightness = await bridge.getBrightness();
      return sendJson(res, 200, { ok: true, brightness });
    }

    if (pathname === '/api/brightness' && req.method === 'POST') {
      if (!isAuthenticated(req, parsedUrl)) {
        return sendJson(res, 401, { ok: false, requiresPin: true });
      }
      const body = await readJsonBody(req);
      const brightness = await bridge.setBrightness(body.value);
      broadcast({ type: 'brightness', brightness });
      return sendJson(res, 200, { ok: true, brightness });
    }

    if (pathname === '/api/action/button' && req.method === 'POST') {
      if (!isAuthenticated(req, parsedUrl)) {
        return sendJson(res, 401, { ok: false, requiresPin: true });
      }
      const body = await readJsonBody(req);
      const found = store.findButtonById(body.buttonId);
      if (!found) {
        return sendJson(res, 404, { ok: false, error: 'Button not found.' });
      }
      const result = await runAnyAction(found.button.action);
      if (typeof result.volume === 'number') {
        broadcast({ type: 'audio', audio: bridge.lastAudio });
      }
      return sendJson(res, 200, { ok: true, buttonId: found.button.id, audio: bridge.lastAudio, obs: obs.getPublicState() });
    }

    if (pathname === '/api/studio/test-action' && req.method === 'POST') {
      if (!isStudioAllowed(req)) {
        return sendJson(res, 403, { ok: false, error: 'Studio API is localhost-only.' });
      }
      const body = await readJsonBody(req);
      const result = await runAnyAction(body.action);
      if (typeof result.volume === 'number') {
        broadcast({ type: 'audio', audio: bridge.lastAudio });
      }
      return sendJson(res, 200, { ok: true, audio: bridge.lastAudio, obs: obs.getPublicState() });
    }

    // Static assets
    if (req.method === 'GET') {
      const cleanPath = path.normalize(pathname).replace(/^(\.\.[\/\\])+/, '');
      const target = path.join(PUBLIC_DIR, cleanPath);
      return serveStaticFile(res, target);
    }

    sendJson(res, 404, { ok: false, error: 'Not found' });
  } catch (err) {
    console.error('[server error]', err.message);
    sendJson(res, 500, { ok: false, error: err.message || 'Server error' });
  }
});

// WebSocket server for real-time audio sync, instant presses, and live editor updates
const wss = new WebSocketServer({ server, path: '/ws' });
const clients = new Set();

function getClientCounts() {
  let decks = 0;
  let studios = 0;
  for (const c of clients) {
    if (c.readyState !== 1) continue;
    if (c.role === 'studio') studios++;
    else decks++;
  }
  return { decks, studios, total: decks + studios };
}

function broadcast(payload) {
  const raw = JSON.stringify(payload);
  for (const c of clients) {
    if (c.readyState === 1) {
      c.send(raw);
    }
  }
}

function parseDeviceInfo(ua, remoteAddress) {
  const rawUa = String(ua || '');
  const ip = String(remoteAddress || 'Unknown').replace(/^::ffff:/, '');

  let device = 'Unknown Device';
  const androidModel = rawUa.match(/Android[^;]*;\s*([^;)]+?)(?:\s+Build\/|\))/i);
  if (/iPhone/i.test(rawUa)) device = 'iPhone';
  else if (/iPad/i.test(rawUa)) device = 'iPad';
  else if (/Pixel\s*\w*/i.test(rawUa)) device = (rawUa.match(/Pixel(?:\s+\d+\s*(?:Pro|XL|a)?)?/i) || ['Google Pixel'])[0];
  else if (androidModel && androidModel[1] && androidModel[1].trim() !== 'K') device = androidModel[1].trim();
  else if (/Android/i.test(rawUa)) device = 'Android Phone';
  else if (/Windows NT/i.test(rawUa)) device = 'Windows PC';
  else if (/Macintosh/i.test(rawUa)) device = 'Mac';
  else if (/Linux/i.test(rawUa)) device = 'Linux PC';

  let browser = 'Browser';
  if (/Edg\//i.test(rawUa)) browser = 'Edge';
  else if (/OPR\//i.test(rawUa)) browser = 'Opera';
  else if (/SamsungBrowser/i.test(rawUa)) browser = 'Samsung Internet';
  else if (/CriOS|Chrome\//i.test(rawUa)) browser = 'Chrome';
  else if (/FxiOS|Firefox\//i.test(rawUa)) browser = 'Firefox';
  else if (/Safari\//i.test(rawUa)) browser = 'Safari';

  return {
    name: `${device} (${browser})`,
    device,
    browser,
    ip: ip === '::1' ? '127.0.0.1' : ip,
  };
}

function getConnectedDevices() {
  const list = [];
  for (const c of clients) {
    if (c.readyState !== 1) continue;
    list.push({
      id: c.deviceId,
      name: c.deviceName,
      device: c.deviceKind,
      browser: c.browser,
      ip: c.ip,
      role: c.role,
      connectedAt: c.connectedAt,
    });
  }
  return list;
}

function broadcastClients() {
  broadcast({ type: 'clients', counts: getClientCounts(), devices: getConnectedDevices() });
}

wss.on('connection', (ws, req) => {
  const parsedUrl = new URL(req.url || '/ws', `http://${req.headers.host || 'localhost'}`);
  if (!isAllowedOrigin(req)) {
    ws.close(4003, 'Cross-origin rejected');
    return;
  }
  const requestedRole = parsedUrl.searchParams.get('role') === 'studio' ? 'studio' : 'deck';
  if (requestedRole === 'studio' && !isLoopbackAddress(req.socket.remoteAddress)) {
    ws.close(4003, 'Studio WS is localhost-only');
    return;
  }
  if (!isAuthenticated(req, parsedUrl)) {
    ws.send(JSON.stringify({ type: 'auth_required' }));
    ws.close(4001, 'PIN required');
    return;
  }

  const parsedInfo = parseDeviceInfo(req.headers['user-agent'], req.socket.remoteAddress);
  ws.deviceId = crypto.randomUUID();
  ws.role = requestedRole;
  ws.deviceName = parsedUrl.searchParams.get('name')?.trim().slice(0, 48) || parsedInfo.name;
  ws.deviceKind = parsedInfo.device;
  ws.browser = parsedInfo.browser;
  ws.ip = parsedInfo.ip;
  ws.connectedAt = new Date().toISOString();
  ws.isAlive = true;
  clients.add(ws);

  ws.send(JSON.stringify({
    type: 'welcome',
    config: store.getPublicDeckConfig(),
    audio: bridge.lastAudio,
    brightness: bridge.lastBrightness,
    obs: obs.getPublicState(),
    counts: getClientCounts(),
    devices: getConnectedDevices(),
  }));
  broadcastClients();

  ws.on('pong', () => {
    ws.isAlive = true;
  });

  ws.on('message', async (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw.toString('utf8'));
    } catch {
      return;
    }

    try {
      if (msg.type === 'press') {
        const found = store.findButtonById(msg.buttonId);
        if (!found) {
          ws.send(JSON.stringify({ type: 'press_result', reqId: msg.reqId, ok: false, error: 'Button not found' }));
          return;
        }
        await runAnyAction(found.button.action);
        ws.send(JSON.stringify({ type: 'press_result', reqId: msg.reqId, ok: true, buttonId: found.button.id, audio: bridge.lastAudio, obs: obs.getPublicState() }));
      } else if (msg.type === 'volume_set') {
        const audio = await bridge.setVolume(msg.value);
        broadcast({ type: 'audio', audio });
      } else if (msg.type === 'volume_toggle_mute') {
        const audio = await bridge.toggleMute();
        broadcast({ type: 'audio', audio });
      } else if (msg.type === 'brightness_set') {
        const brightness = await bridge.setBrightness(msg.value);
        broadcast({ type: 'brightness', brightness });
      } else if (msg.type === 'hello' && typeof msg.name === 'string' && msg.name.trim()) {
        ws.deviceName = msg.name.trim().slice(0, 48);
        broadcastClients();
      } else if (msg.type === 'ping') {
        ws.send(JSON.stringify({ type: 'pong' }));
      }
    } catch (err) {
      ws.send(JSON.stringify({ type: 'press_result', reqId: msg.reqId, ok: false, error: err.message }));
    }
  });

  ws.on('close', () => {
    clients.delete(ws);
    broadcastClients();
  });
});

// Sync audio & brightness state from PC periodically
let audioPollBusy = false;
const audioPoller = setInterval(async () => {
  if (!bridge.ready || clients.size === 0 || audioPollBusy) return;
  audioPollBusy = true;
  try {
    const prev = bridge.lastAudio;
    const next = await bridge.getAudio();
    if (next.volume !== prev.volume || next.muted !== prev.muted || next.outputId !== prev.outputId) {
      broadcast({ type: 'audio', audio: next });
    }
    const prevB = bridge.lastBrightness;
    const nextB = await bridge.getBrightness();
    if (nextB.brightness !== prevB.brightness || nextB.supported !== prevB.supported) {
      broadcast({ type: 'brightness', brightness: nextB });
    }
  } catch {
    // Ignore transient polling failures
  } finally {
    audioPollBusy = false;
  }
}, 2800);

// Heartbeat to drop dead mobile connections
const heartbeat = setInterval(() => {
  for (const ws of clients) {
    if (!ws.isAlive) {
      clients.delete(ws);
      ws.terminate();
      continue;
    }
    ws.isAlive = false;
    ws.ping();
  }
}, 25000);

bridge.on('audio', (audio) => {
  broadcast({ type: 'audio', audio });
});

bridge.on('brightness', (brightness) => {
  broadcast({ type: 'brightness', brightness });
});

obs.on('state', (obsState) => {
  broadcast({ type: 'obs', obs: obsState });
});

bridge.on('ready', ({ audio, brightness }) => {
  broadcast({ type: 'audio', audio });
  broadcast({ type: 'brightness', brightness });
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`[server] Port ${PORT} is already in use. Close the existing PocketDeck instance or set PORT=3841.`);
    process.exit(1);
  }
  console.error('[server error]', err.message);
});

server.listen(PORT, '0.0.0.0', () => {
  const info = getDeckUrl();
  const cfg = store.get();
  console.log('');
  console.log('  ╔══════════════════════════════════════════════════════╗');
  console.log('  ║                Pilldeck Server Running               ║');
  console.log('  ╚══════════════════════════════════════════════════════╝');
  console.log(`  PC Studio (Editor):  http://localhost:${PORT}/studio`);
  console.log(`  Phone Deck (Wi-Fi):  ${info.base}/`);
  if (cfg.settings.requirePin) {
    console.log(`  Pairing PIN:         ${cfg.settings.pin}  (included automatically in QR code)`);
  }
  console.log('');
});

function cleanup() {
  clearInterval(audioPoller);
  clearInterval(heartbeat);
  obs.shutdown();
  bridge.shutdown();
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 1000);
}

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
