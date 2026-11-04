#!/usr/bin/env node
/**
 * ============================================================================
 * IFOLALA JAYA — SELF-HOSTED NODE.JS CMS SERVER (ZERO EXTERNAL DEPENDENCIES)
 * ============================================================================
 * Fitur Utama & Keamanan (OWASP Best Practices):
 * 1. Password Hashing dengan `crypto.scryptSync` + Random Salt 16-byte + `timingSafeEqual`
 * 2. Session Management via `HttpOnly; SameSite=Strict` Cookie + CSRF Token Validation
 * 3. Brute-Force Login Rate Limiting (Maks. 5 percobaan gagal / 15 menit per IP)
 * 4. Upload Media dengan Validasi Magic Bytes (JPEG, PNG, WebP) & Sanitasi Nama File
 * 5. Atomic File Write (`cms-data.json.tmp` -> `cms-data.json`) + Auto Backup
 * 6. Auto-Sync ke `js/images-config.js` agar fallback statis selalu mutakhir
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = __dirname;

const DATA_DIR = path.join(ROOT_DIR, 'data');
const CMS_DATA_PATH = path.join(DATA_DIR, 'cms-data.json');
const CMS_BACKUP_PATH = path.join(DATA_DIR, 'cms-data.backup.json');
const AUTH_FILE_PATH = path.join(DATA_DIR, 'admin-auth.json');
const STATIC_CONFIG_PATH = path.join(ROOT_DIR, 'js', 'images-config.js');

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '0.0.0.0';
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 Jam
const MAX_UPLOAD_BYTES = 12 * 1024 * 1024; // 12 MB payload JSON base64 (~8.5 MB gambar)

// Pastikan folder data tersedia
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// ============================================================================
// 1. AUTENTIKASI & KEAMANAN (SCRYPT + SESSION + RATE LIMIT + CSRF)
// ============================================================================

const sessions = new Map(); // token -> { username, csrfToken, expiresAt }
const loginAttempts = new Map(); // ip -> { count, resetAt }

function hashPassword(password, saltHex) {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return { salt, hash: derivedKey };
}

function verifyPassword(password, salt, expectedHash) {
  const { hash } = hashPassword(password, salt);
  const a = Buffer.from(hash, 'hex');
  const b = Buffer.from(expectedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function initAdminCredentials() {
  if (!fs.existsSync(AUTH_FILE_PATH)) {
    const initialUser = process.env.ADMIN_USER || 'admin';
    const initialPass = process.env.ADMIN_INITIAL_PASSWORD || 'ifolala2026';
    const { salt, hash } = hashPassword(initialPass);
    const record = {
      username: initialUser,
      salt,
      hash,
      updatedAt: new Date().toISOString()
    };
    fs.writeFileSync(AUTH_FILE_PATH, JSON.stringify(record, null, 2), { mode: 0o600 });
    console.log(`🔐 [Security] Kredensial awal admin dibuat untuk user "${initialUser}".`);
  }
}

function getAdminCredentials() {
  initAdminCredentials();
  return JSON.parse(fs.readFileSync(AUTH_FILE_PATH, 'utf8'));
}

function saveAdminCredentials(username, newPassword) {
  const { salt, hash } = hashPassword(newPassword);
  const record = {
    username: String(username).trim(),
    salt,
    hash,
    updatedAt: new Date().toISOString()
  };
  const tmpPath = `${AUTH_FILE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(record, null, 2), { mode: 0o600 });
  fs.renameSync(tmpPath, AUTH_FILE_PATH);
}

function checkRateLimit(ip) {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(ip, { count: 0, resetAt: now + 15 * 60 * 1000 });
    return { allowed: true };
  }
  if (entry.count >= 5) {
    const waitMinutes = Math.ceil((entry.resetAt - now) / 60000);
    return { allowed: false, waitMinutes };
  }
  return { allowed: true };
}

function recordFailedLogin(ip) {
  const now = Date.now();
  const entry = loginAttempts.get(ip) || { count: 0, resetAt: now + 15 * 60 * 1000 };
  entry.count += 1;
  loginAttempts.set(ip, entry);
}

function clearFailedLogin(ip) {
  loginAttempts.delete(ip);
}

function parseCookies(req) {
  const header = req.headers.cookie || '';
  const out = {};
  header.split(';').forEach(pair => {
    const idx = pair.indexOf('=');
    if (idx > -1) {
      const k = pair.slice(0, idx).trim();
      const v = pair.slice(idx + 1).trim();
      out[k] = decodeURIComponent(v);
    }
  });
  return out;
}

function getActiveSession(req) {
  const cookies = parseCookies(req);
  const token = cookies.ifolala_cms_session;
  if (!token || !sessions.has(token)) return null;
  const session = sessions.get(token);
  if (Date.now() > session.expiresAt) {
    sessions.delete(token);
    return null;
  }
  return { token, ...session };
}

function requireAuth(req, res, requireCsrf = true) {
  const session = getActiveSession(req);
  if (!session) {
    sendJson(res, 401, { error: 'Sesi tidak valid atau telah berakhir. Silakan login kembali.' });
    return null;
  }
  if (requireCsrf) {
    const csrfHeader = req.headers['x-csrf-token'];
    if (!csrfHeader || csrfHeader !== session.csrfToken) {
      sendJson(res, 403, { error: 'Token keamanan CSRF tidak valid.' });
      return null;
    }
  }
  return session;
}

// ============================================================================
// 2. PENYIMPANAN DATA ATOMIC & AUTO-SYNC `js/images-config.js`
// ============================================================================

function readCmsData() {
  const raw = fs.readFileSync(CMS_DATA_PATH, 'utf8');
  return JSON.parse(raw);
}

function writeCmsDataAtomic(newData) {
  newData.lastUpdated = new Date().toISOString().slice(0, 10);

  // 1. Buat salinan backup dari data sebelumnya
  if (fs.existsSync(CMS_DATA_PATH)) {
    fs.copyFileSync(CMS_DATA_PATH, CMS_BACKUP_PATH);
  }

  // 2. Tulis secara atomic melalui file sementara (.tmp)
  const tmpPath = `${CMS_DATA_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(newData, null, 2), 'utf8');
  fs.renameSync(tmpPath, CMS_DATA_PATH);

  // 3. Sinkronkan ke `js/images-config.js` agar fallback statis selalu mutakhir
  syncStaticConfigFile(newData);
}

function syncStaticConfigFile(cmsData) {
  const output = `/**
 * ============================================================================
 * IFOLALA JAYA — PUSAT KONFIGURASI ASET GAMBAR & KONTEN CMS (AUTO-GENERATED)
 * ============================================================================
 * Disinkronkan otomatis oleh Ifolala Jaya CMS Server.
 * Terakhir diperbarui: ${cmsData.lastUpdated || new Date().toISOString().slice(0, 10)}
 */

const IFOLALA_IMAGE_CONFIG = ${JSON.stringify(cmsData, null, 2)};

window.IFOLALA_IMAGES_DEFAULT = IFOLALA_IMAGE_CONFIG;

(function initImageConfigStore() {
  let activeConfig = IFOLALA_IMAGE_CONFIG;
  try {
    const isLocalEnv =
      location.protocol === "file:" ||
      location.hostname === "localhost" ||
      location.hostname === "127.0.0.1" ||
      location.hostname === "::1";

    if (isLocalEnv) {
      const rawOverride = localStorage.getItem("ifolala_image_config_override");
      if (rawOverride) {
        const parsed = JSON.parse(rawOverride);
        if (parsed && parsed.site && parsed.services && Array.isArray(parsed.projects)) {
          activeConfig = {
            ...IFOLALA_IMAGE_CONFIG,
            ...parsed,
            library: parsed.library || IFOLALA_IMAGE_CONFIG.library
          };
        }
      }
    }
  } catch (e) {
    console.warn("Gagal membaca preview konfigurasi lokal:", e);
  }
  window.IFOLALA_IMAGES = activeConfig;
})();
`;
  const tmpJs = `${STATIC_CONFIG_PATH}.tmp`;
  fs.writeFileSync(tmpJs, output, 'utf8');
  fs.renameSync(tmpJs, STATIC_CONFIG_PATH);
}

function scanDiskImagesAndSync() {
  const cmsData = readCmsData();
  const existingLib = Array.isArray(cmsData.library) ? cmsData.library : [];
  const existingMap = new Map(existingLib.map(i => [i.src, i]));

  const scanDirs = ['assets/images', 'images'];
  const validExts = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif']);
  const discovered = [];

  for (const relFolder of scanDirs) {
    const absFolder = path.join(ROOT_DIR, relFolder);
    if (!fs.existsSync(absFolder)) continue;
    const entries = fs.readdirSync(absFolder, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isFile()) continue;
      if (entry.name.includes('..') || /[<>:"|?*]/.test(entry.name)) continue;
      const ext = path.extname(entry.name).toLowerCase();
      if (!validExts.has(ext)) continue;

      const relPath = `${relFolder}/${entry.name}`;
      const stat = fs.statSync(path.join(absFolder, entry.name));
      const sizeKB = Math.round((stat.size / 1024) * 10) / 10;
      discovered.push({ src: relPath, name: entry.name, folder: relFolder, sizeKB });
    }
  }

  const discoveredSet = new Set(discovered.map(d => d.src));
  let updatedLib = [...existingLib];
  let added = 0;

  for (const file of discovered) {
    if (!existingMap.has(file.src)) {
      added++;
      updatedLib.unshift({
        id: `media-${Date.now()}-${added}`,
        src: file.src,
        label: file.name.replace(/\.[^.]+$/, ''),
        folder: file.folder,
        sizeKB: file.sizeKB
      });
    }
  }

  updatedLib = updatedLib.filter(item => discoveredSet.has(item.src));
  cmsData.library = updatedLib;
  writeCmsDataAtomic(cmsData);
  return { total: updatedLib.length, added };
}

// ============================================================================
// 3. VALIDASI MAGIC BYTES GAMBAR (ANTI-MALWARE UPLOAD)
// ============================================================================

function detectImageTypeFromBuffer(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return '.jpg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47 &&
    buf[4] === 0x0d && buf[5] === 0x0a && buf[6] === 0x1a && buf[7] === 0x0a
  ) {
    return '.png';
  }
  // WEBP: "RIFF" .... "WEBP"
  if (
    buf.toString('ascii', 0, 4) === 'RIFF' &&
    buf.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return '.webp';
  }
  return null;
}

function sanitizeFilenameBase(name) {
  const base = path.basename(String(name || 'foto'), path.extname(String(name || '')));
  const clean = base
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return clean || 'foto-proyek';
}

// ============================================================================
// 4. HTTP HELPERS & ROUTING
// ============================================================================

function setSecurityHeaders(res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
}

function sendJson(res, statusCode, data, extraHeaders = {}) {
  setSecurityHeaders(res);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders
  });
  res.end(JSON.stringify(data));
}

function readJsonBody(req, maxBytes = MAX_UPLOAD_BYTES) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on('data', chunk => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('Ukuran request melebihi batas maksimal (12 MB).'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch (e) {
        reject(new Error('Format JSON tidak valid.'));
      }
    });
    req.on('error', reject);
  });
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8'
};

// File dan direktori internal yang TIDAK BOLEH diakses langsung lewat URL statis
const BLOCKED_PREFIXES = ['/data/', '/scripts/', '/.agents/', '/.taste-skill/', '/.git/'];
const BLOCKED_FILES = new Set([
  '/server.mjs',
  '/package.json',
  '/package-lock.json',
  '/.env',
  '/.env.example',
  '/.htaccess',
  '/.gitignore',
  '/vercel.json',
  '/_headers',
  '/prd_ifolala_jaya.md',
  '/skills.md'
]);

async function handleApiRequest(req, res, pathname) {
  const clientIp = req.socket.remoteAddress || 'unknown';

  // 1. GET /api/content (Publik & Admin)
  if (pathname === '/api/content' && req.method === 'GET') {
    const data = readCmsData();
    return sendJson(res, 200, data);
  }

  // 2. GET /api/auth/me
  if (pathname === '/api/auth/me' && req.method === 'GET') {
    const session = getActiveSession(req);
    if (!session) {
      return sendJson(res, 200, { authenticated: false });
    }
    return sendJson(res, 200, {
      authenticated: true,
      username: session.username,
      csrfToken: session.csrfToken
    });
  }

  // 3. POST /api/auth/login
  if (pathname === '/api/auth/login' && req.method === 'POST') {
    const rate = checkRateLimit(clientIp);
    if (!rate.allowed) {
      return sendJson(res, 429, {
        error: `Terlalu banyak percobaan login gagal. Coba lagi dalam ${rate.waitMinutes} menit.`
      });
    }

    try {
      const body = await readJsonBody(req, 64 * 1024);
      const username = String(body.username || '').trim();
      const password = String(body.password || '');
      const creds = getAdminCredentials();

      if (username === creds.username && verifyPassword(password, creds.salt, creds.hash)) {
        clearFailedLogin(clientIp);
        const sessionToken = crypto.randomBytes(32).toString('hex');
        const csrfToken = crypto.randomBytes(24).toString('hex');
        sessions.set(sessionToken, {
          username: creds.username,
          csrfToken,
          expiresAt: Date.now() + SESSION_TTL_MS
        });

        const cookieHeader = `ifolala_cms_session=${sessionToken}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${SESSION_TTL_MS / 1000}`;
        return sendJson(res, 200, {
          ok: true,
          username: creds.username,
          csrfToken
        }, { 'Set-Cookie': cookieHeader });
      } else {
        recordFailedLogin(clientIp);
        return sendJson(res, 401, { error: 'Username atau password salah.' });
      }
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // 4. POST /api/auth/logout
  if (pathname === '/api/auth/logout' && req.method === 'POST') {
    const session = getActiveSession(req);
    if (session) sessions.delete(session.token);
    const clearCookie = 'ifolala_cms_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0';
    return sendJson(res, 200, { ok: true }, { 'Set-Cookie': clearCookie });
  }

  // 5. POST /api/auth/password (Ganti Password Admin)
  if (pathname === '/api/auth/password' && req.method === 'POST') {
    const session = requireAuth(req, res, true);
    if (!session) return;

    try {
      const body = await readJsonBody(req, 64 * 1024);
      const currentPassword = String(body.currentPassword || '');
      const newUsername = String(body.newUsername || session.username).trim();
      const newPassword = String(body.newPassword || '');

      if (newPassword.length < 6) {
        return sendJson(res, 400, { error: 'Password baru minimal harus 6 karakter.' });
      }

      const creds = getAdminCredentials();
      if (!verifyPassword(currentPassword, creds.salt, creds.hash)) {
        return sendJson(res, 401, { error: 'Password saat ini tidak sesuai.' });
      }

      saveAdminCredentials(newUsername, newPassword);
      session.username = newUsername;
      return sendJson(res, 200, { ok: true, username: newUsername });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // 6. PUT /api/content (Simpan Seluruh Data CMS)
  if (pathname === '/api/content' && req.method === 'PUT') {
    const session = requireAuth(req, res, true);
    if (!session) return;

    try {
      const payload = await readJsonBody(req);
      if (!payload || typeof payload !== 'object' || !payload.site || !payload.services || !Array.isArray(payload.projects)) {
        return sendJson(res, 400, { error: 'Struktur data CMS tidak lengkap.' });
      }

      writeCmsDataAtomic(payload);
      return sendJson(res, 200, {
        ok: true,
        lastUpdated: payload.lastUpdated
      });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // 7. POST /api/media/upload (Upload Gambar Baru dengan Validasi Magic Bytes)
  if (pathname === '/api/media/upload' && req.method === 'POST') {
    const session = requireAuth(req, res, true);
    if (!session) return;

    try {
      const body = await readJsonBody(req, MAX_UPLOAD_BYTES);
      const rawBase64 = String(body.dataBase64 || '').replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
      if (!rawBase64) {
        return sendJson(res, 400, { error: 'Data file gambar kosong.' });
      }

      const buffer = Buffer.from(rawBase64, 'base64');
      if (buffer.length > 8.5 * 1024 * 1024) {
        return sendJson(res, 400, { error: 'Ukuran file gambar maksimal 8 MB.' });
      }

      const detectedExt = detectImageTypeFromBuffer(buffer);
      if (!detectedExt) {
        return sendJson(res, 400, {
          error: 'File ditolak! Header biner file bukan gambar JPEG, PNG, atau WebP yang valid.'
        });
      }

      const targetFolder = body.folder === 'assets/images' ? 'assets/images' : 'images';
      const safeBase = sanitizeFilenameBase(body.filename || 'foto-proyek');
      const timestamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      const shortRand = crypto.randomBytes(2).toString('hex');
      const finalFilename = `${safeBase}-${timestamp}-${shortRand}${detectedExt}`;
      const relPath = `${targetFolder}/${finalFilename}`;
      const absPath = path.join(ROOT_DIR, targetFolder, finalFilename);

      fs.writeFileSync(absPath, buffer);
      const sizeKB = Math.round((buffer.length / 1024) * 10) / 10;

      const cmsData = readCmsData();
      const newEntry = {
        id: `upload-${Date.now()}-${shortRand}`,
        src: relPath,
        label: String(body.label || safeBase).trim(),
        folder: targetFolder,
        sizeKB
      };
      cmsData.library = [newEntry, ...(cmsData.library || [])];
      writeCmsDataAtomic(cmsData);

      return sendJson(res, 200, {
        ok: true,
        media: newEntry
      });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // 8. POST /api/media/sync (Sinkronkan Folder Gambar di Disk)
  if (pathname === '/api/media/sync' && req.method === 'POST') {
    const session = requireAuth(req, res, true);
    if (!session) return;

    try {
      const result = scanDiskImagesAndSync();
      return sendJson(res, 200, {
        ok: true,
        ...result,
        data: readCmsData()
      });
    } catch (err) {
      return sendJson(res, 500, { error: err.message });
    }
  }

  // 9. DELETE /api/media (Hapus File Gambar dari Pustaka & Disk)
  if (pathname === '/api/media' && req.method === 'DELETE') {
    const session = requireAuth(req, res, true);
    if (!session) return;

    try {
      const body = await readJsonBody(req, 64 * 1024);
      const src = String(body.src || '').trim();
      if (!src || src.includes('..') || !src.startsWith('images/')) {
        return sendJson(res, 400, {
          error: 'Hanya foto tambahan di dalam folder images/ yang dapat dihapus dari disk.'
        });
      }

      const absPath = path.resolve(ROOT_DIR, src);
      if (!absPath.startsWith(path.join(ROOT_DIR, 'images'))) {
        return sendJson(res, 403, { error: 'Akses path ditolak.' });
      }

      if (fs.existsSync(absPath)) {
        fs.unlinkSync(absPath);
      }

      const cmsData = readCmsData();
      cmsData.library = (cmsData.library || []).filter(item => item.src !== src);
      writeCmsDataAtomic(cmsData);

      return sendJson(res, 200, { ok: true });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  return sendJson(res, 404, { error: 'Endpoint API tidak ditemukan.' });
}

// ============================================================================
// 5. STATIC FILE SERVER
// ============================================================================

const server = http.createServer(async (req, res) => {
  try {
    const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    let pathname = decodeURIComponent(parsedUrl.pathname);

    if (pathname.startsWith('/api/')) {
      return await handleApiRequest(req, res, pathname);
    }

    // Redirect /image-manager.html ke /admin
    if (pathname === '/image-manager.html' || pathname === '/image-manager') {
      res.writeHead(302, { Location: '/admin' });
      return res.end();
    }

    // Route bersih untuk /admin dan /
    if (pathname === '/') pathname = '/index.html';
    if (pathname === '/admin' || pathname === '/admin/') pathname = '/admin/index.html';

    // Blokir akses ke file/folder internal
    const lowerPath = pathname.toLowerCase();
    if (
      pathname.includes('..') ||
      BLOCKED_FILES.has(lowerPath) ||
      BLOCKED_PREFIXES.some(prefix => lowerPath.startsWith(prefix))
    ) {
      setSecurityHeaders(res);
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('403 Forbidden');
    }

    const absFilePath = path.resolve(ROOT_DIR, '.' + pathname);
    if (!absFilePath.startsWith(ROOT_DIR)) {
      setSecurityHeaders(res);
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('403 Forbidden');
    }

    if (!fs.existsSync(absFilePath) || !fs.statSync(absFilePath).isFile()) {
      const notFoundPage = path.join(ROOT_DIR, '404.html');
      setSecurityHeaders(res);
      if (fs.existsSync(notFoundPage)) {
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        return res.end(fs.readFileSync(notFoundPage));
      }
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('404 Not Found');
    }

    const ext = path.extname(absFilePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    setSecurityHeaders(res);
    res.writeHead(200, { 'Content-Type': contentType });
    fs.createReadStream(absFilePath).pipe(res);
  } catch (err) {
    console.error('[Server Error]', err);
    if (!res.headersSent) {
      sendJson(res, 500, { error: 'Terjadi kesalahan internal pada server.' });
    }
  }
});

initAdminCredentials();
// Pastikan js/images-config.js selalu sinkron saat server dinyalakan
syncStaticConfigFile(readCmsData());

server.listen(PORT, HOST, () => {
  console.log('==================================================================');
  console.log('🚀 IFOLALA JAYA — SELF-HOSTED CMS SERVER AKTIF');
  console.log(`🌐 Website Utama   : http://localhost:${PORT}`);
  console.log(`🛠️  Dashboard Admin : http://localhost:${PORT}/admin`);
  console.log('==================================================================');
});

