// server/apiHandler.mjs
// Shared API handler for both local Node server (server/index.mjs) and Vercel Serverless (api/[...path].mjs)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const IS_VERCEL = Boolean(process.env.VERCEL || process.env.VERCEL_ENV);
const DATA_DIR = IS_VERCEL ? '/tmp' : path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, IS_VERCEL ? 'labverse-db.json' : 'db.json');

const TOKEN_SECRET = process.env.LABVERSE_TOKEN_SECRET || 'labverse-gdpt2018-secret-key-change-in-prod';
const ADMIN_USERNAME = process.env.LABVERSE_ADMIN_USER || 'admin';
const ADMIN_DEFAULT_PASSWORD = process.env.LABVERSE_ADMIN_PASS || 'LabVerse@Admin2026';
const JUDGE_USERNAME = process.env.LABVERSE_JUDGE_USER || 'giamkhao';
const JUDGE_DEFAULT_PASSWORD = process.env.LABVERSE_JUDGE_PASS || 'LabVerse@BGK2026';

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  const [salt, key] = (storedHash || '').split(':');
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function signToken(payload) {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

export function verifyToken(token) {
  if (!token || !token.includes('.')) return null;
  const [data, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', TOKEN_SECRET).update(data).digest('base64url');
  if (sig !== expected) return null;
  try {
    const payload = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    if (payload.exp && Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

function buildSeedUsers(now) {
  return [
    {
      id: 'usr_admin_root',
      username: ADMIN_USERNAME,
      fullName: 'Quản trị viên LabVerse',
      email: 'admin@labverse.local',
      role: 'admin',
      grade: '',
      passwordHash: hashPassword(ADMIN_DEFAULT_PASSWORD),
      createdAt: now,
      lastActiveAt: now,
      stats: {
        completedExperiments: [],
        totalQuestionsAnswered: 0,
        correctAnswersCount: 0,
        labRunsCount: 0,
        xp: 0,
        stageStars: {},
      },
    },
    {
      id: 'usr_judge_bgk',
      username: JUDGE_USERNAME,
      fullName: 'Ban Giám Khảo (Trải nghiệm)',
      email: 'giamkhao@labverse.vn',
      role: 'teacher',
      grade: '12',
      provider: 'local',
      passwordHash: hashPassword(JUDGE_DEFAULT_PASSWORD),
      createdAt: now,
      lastActiveAt: now,
      stats: {
        completedExperiments: ['thpt_esterification', 'thpt_saponification'],
        totalQuestionsAnswered: 10,
        correctAnswersCount: 9,
        labRunsCount: 5,
        xp: 250,
        stageStars: { stage_1: 3, stage_2: 3 },
      },
    },
  ];
}

function createInitialDb() {
  const now = new Date().toISOString();
  return {
    users: buildSeedUsers(now),
    classes: [],
    materials: [],
    assignments: [],
    submissions: [],
    accessLogs: [],
    bugReports: [],
  };
}

function ensureSeedAccounts(db) {
  const now = new Date().toISOString();
  const seeds = buildSeedUsers(now);
  let changed = false;
  for (const seed of seeds) {
    if (!db.users.some((u) => u.username === seed.username)) {
      db.users.push(seed);
      changed = true;
    }
  }
  return changed;
}

function loadDb() {
  ensureDataDir();
  try {
    if (!fs.existsSync(DB_FILE)) {
      const init = createInitialDb();
      fs.writeFileSync(DB_FILE, JSON.stringify(init, null, 2), 'utf8');
      return init;
    }
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    const db = {
      users: parsed.users || [],
      classes: parsed.classes || [],
      materials: parsed.materials || [],
      assignments: parsed.assignments || [],
      submissions: parsed.submissions || [],
      accessLogs: parsed.accessLogs || [],
      bugReports: parsed.bugReports || [],
    };
    if (ensureSeedAccounts(db)) {
      saveDb(db);
    }
    return db;
  } catch (err) {
    console.error('Failed to load db.json:', err);
    return createInitialDb();
  }
}

function saveDb(db) {
  try {
    ensureDataDir();
    const tmp = `${DB_FILE}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(db, null, 2), 'utf8');
    fs.renameSync(tmp, DB_FILE);
  } catch (err) {
    console.warn('Could not persist db:', err?.message);
  }
}

function sanitizeUser(u) {
  const { passwordHash, ...safe } = u;
  return safe;
}

function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) return fwd.split(',')[0].trim();
  return req.socket?.remoteAddress || 'unknown';
}

function appendAccessLog(db, req, user, action, detail = '', page = '') {
  const entry = {
    id: `log_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
    timestamp: new Date().toISOString(),
    userId: user ? user.id : 'guest',
    username: user ? user.username : 'khach',
    fullName: user ? user.fullName : 'Khách vãng lai',
    role: user ? user.role : 'guest',
    action,
    detail,
    page,
    ip: getClientIp(req),
    userAgent: (req.headers['user-agent'] || '').slice(0, 140),
  };
  db.accessLogs.unshift(entry);
  if (db.accessLogs.length > 2000) {
    db.accessLogs = db.accessLogs.slice(0, 2000);
  }
  return entry;
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  if (req.body && typeof req.body === 'object') {
    return Promise.resolve(req.body);
  }
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 2_000_000) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function issueUserToken(user) {
  return signToken({
    userId: user.id,
    username: user.username,
    fullName: user.fullName,
    email: user.email || '',
    role: user.role,
    grade: user.grade || '',
    provider: user.provider || 'local',
    exp: Date.now() + 7 * 86400_000,
  });
}

function getAuthUser(req, db) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  const payload = verifyToken(token);
  if (!payload) return null;
  let user = db.users.find((u) => u.id === payload.userId);
  // Reconstruct user session on stateless serverless cold starts
  if (!user && payload.username) {
    const now = new Date().toISOString();
    user = {
      id: payload.userId,
      username: payload.username,
      fullName: payload.fullName || payload.username,
      email: payload.email || '',
      role: payload.role || 'student',
      grade: payload.grade || '',
      provider: payload.provider || 'local',
      createdAt: now,
      lastActiveAt: now,
      stats: {
        completedExperiments: [],
        totalQuestionsAnswered: 0,
        correctAnswersCount: 0,
        labRunsCount: 0,
        xp: 0,
        stageStars: {},
      },
    };
    db.users.push(user);
    saveDb(db);
  }
  return user || null;
}

function generateInviteCode(existingCodes) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  do {
    code = 'LV';
    for (let i = 0; i < 4; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
  } while (existingCodes.has(code));
  return code;
}

function decodeJwtPayload(jwt) {
  try {
    const parts = String(jwt || '').split('.');
    if (parts.length < 2) return null;
    return JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

export async function handleApiRequest(req, res) {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    });
    return res.end();
  }

  const host = req.headers.host || 'localhost:3001';
  const url = new URL(req.url || '/', `http://${host}`);
  let pathname = url.pathname;
  if (!pathname.startsWith('/api')) {
    pathname = '/api' + (pathname.startsWith('/') ? pathname : `/${pathname}`);
  }
  const db = loadDb();

  try {
    // Health check
    if (req.method === 'GET' && pathname === '/api/health') {
      return sendJson(res, 200, { ok: true, vercel: IS_VERCEL, time: new Date().toISOString() });
    }

    // Public real stats
    if (req.method === 'GET' && pathname === '/api/stats/public') {
      const totalUsers = db.users.filter((u) => u.role !== 'admin').length;
      const totalTeachers = db.users.filter((u) => u.role === 'teacher').length;
      const totalStudents = db.users.filter((u) => u.role === 'student').length;
      const totalLabRuns = db.users.reduce((sum, u) => sum + (u.stats?.labRunsCount || 0), 0);
      const totalQuizAttempts = db.users.reduce((sum, u) => sum + (u.stats?.totalQuestionsAnswered || 0), 0);
      return sendJson(res, 200, {
        totalUsers,
        totalTeachers,
        totalStudents,
        totalClasses: db.classes.length,
        totalLabRuns,
        totalQuizAttempts,
      });
    }

    // Register
    if (req.method === 'POST' && pathname === '/api/auth/register') {
      const body = await readBody(req);
      const username = String(body.username || '').trim().toLowerCase();
      const password = String(body.password || '');
      const fullName = String(body.fullName || '').trim();
      const email = String(body.email || '').trim();
      const role = body.role === 'teacher' ? 'teacher' : 'student';
      const grade = String(body.grade || '').trim();

      if (!username || username.length < 3 || !/^[a-z0-9_.-]+$/.test(username)) {
        return sendJson(res, 400, { error: 'Tên đăng nhập phải có ít nhất 3 ký tự (chữ thường, số, _, ., -).' });
      }
      if (!password || password.length < 6) {
        return sendJson(res, 400, { error: 'Mật khẩu phải có ít nhất 6 ký tự.' });
      }
      if (!fullName) {
        return sendJson(res, 400, { error: 'Vui lòng nhập họ và tên.' });
      }
      if (db.users.some((u) => u.username === username)) {
        return sendJson(res, 409, { error: 'Tên đăng nhập đã tồn tại. Vui lòng chọn tên khác.' });
      }

      const now = new Date().toISOString();
      const newUser = {
        id: `usr_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
        username,
        fullName,
        email,
        role,
        grade,
        provider: 'local',
        passwordHash: hashPassword(password),
        createdAt: now,
        lastActiveAt: now,
        stats: {
          completedExperiments: [],
          totalQuestionsAnswered: 0,
          correctAnswersCount: 0,
          labRunsCount: 0,
          xp: 0,
          stageStars: {},
        },
      };

      db.users.push(newUser);
      appendAccessLog(db, req, newUser, 'REGISTER', `Đăng ký tài khoản mới (${role === 'teacher' ? 'Giáo viên' : 'Học sinh'})`, '/auth');
      saveDb(db);

      const token = issueUserToken(newUser);
      return sendJson(res, 201, { token, user: sanitizeUser(newUser) });
    }

    // Login
    if (req.method === 'POST' && pathname === '/api/auth/login') {
      const body = await readBody(req);
      const username = String(body.username || '').trim().toLowerCase();
      const password = String(body.password || '');

      const user = db.users.find((u) => u.username === username || (u.email && u.email.toLowerCase() === username));
      if (!user || !verifyPassword(password, user.passwordHash)) {
        appendAccessLog(db, req, null, 'LOGIN_FAILED', `Đăng nhập thất bại với tên "${username}"`, '/auth');
        saveDb(db);
        return sendJson(res, 401, { error: 'Sai tên đăng nhập hoặc mật khẩu.' });
      }

      user.lastActiveAt = new Date().toISOString();
      appendAccessLog(db, req, user, 'LOGIN', `Đăng nhập thành công (${user.role})`, '/auth');
      saveDb(db);

      const token = issueUserToken(user);
      return sendJson(res, 200, { token, user: sanitizeUser(user) });
    }

    // OAuth Social Login / Register (Google & Facebook)
    if (req.method === 'POST' && pathname === '/api/auth/oauth') {
      const body = await readBody(req);
      const provider = body.provider === 'facebook' ? 'facebook' : 'google';
      const jwtClaims = body.credential ? decodeJwtPayload(body.credential) : null;

      const email = String(jwtClaims?.email || body.email || '').trim().toLowerCase();
      const fullName = String(jwtClaims?.name || body.fullName || '').trim();
      const role = body.role === 'teacher' ? 'teacher' : 'student';
      const grade = String(body.grade || '12').trim();

      if (!email || !email.includes('@')) {
        return sendJson(res, 400, { error: `Vui lòng cung cấp email hợp lệ từ ${provider === 'google' ? 'Google' : 'Facebook'}.` });
      }

      const displayName = fullName || email.split('@')[0];
      let user = db.users.find((u) => u.email && u.email.toLowerCase() === email);
      const now = new Date().toISOString();

      if (!user) {
        const baseSlug = email.split('@')[0].replace(/[^a-z0-9_.-]/g, '').slice(0, 18) || provider;
        const prefix = provider === 'google' ? 'gg' : 'fb';
        let username = `${prefix}_${baseSlug}`;
        if (db.users.some((u) => u.username === username)) {
          username = `${prefix}_${baseSlug}_${crypto.randomBytes(2).toString('hex')}`;
        }

        user = {
          id: `usr_${prefix}_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`,
          username,
          fullName: displayName,
          email,
          role,
          grade,
          provider,
          passwordHash: hashPassword(crypto.randomBytes(16).toString('hex')),
          createdAt: now,
          lastActiveAt: now,
          stats: {
            completedExperiments: [],
            totalQuestionsAnswered: 0,
            correctAnswersCount: 0,
            labRunsCount: 0,
            xp: 50,
            stageStars: {},
          },
        };
        db.users.push(user);
        appendAccessLog(db, req, user, 'OAUTH_REGISTER', `Đăng ký bằng ${provider.toUpperCase()} (${email})`, '/auth');
      } else {
        user.lastActiveAt = now;
        if (!user.provider) user.provider = provider;
        appendAccessLog(db, req, user, 'OAUTH_LOGIN', `Đăng nhập bằng ${provider.toUpperCase()} (${email})`, '/auth');
      }

      saveDb(db);
      const token = issueUserToken(user);
      return sendJson(res, 200, { token, user: sanitizeUser(user) });
    }

    // Logout
    if (req.method === 'POST' && pathname === '/api/auth/logout') {
      const user = getAuthUser(req, db);
      if (user) {
        user.lastActiveAt = new Date().toISOString();
        appendAccessLog(db, req, user, 'LOGOUT', 'Đăng xuất khỏi hệ thống', '/');
        saveDb(db);
      }
      return sendJson(res, 200, { ok: true });
    }

    // Current user
    if (req.method === 'GET' && pathname === '/api/auth/me') {
      const user = getAuthUser(req, db);
      if (!user) return sendJson(res, 401, { error: 'Chưa đăng nhập.' });
      user.lastActiveAt = new Date().toISOString();
      saveDb(db);
      return sendJson(res, 200, { user: sanitizeUser(user) });
    }

    // Server-side Gemini AI Proxy (reads GEMINI_API_KEY / VITE_GEMINI_API_KEY from server env)
    if (req.method === 'POST' && pathname === '/api/ai/chat') {
      const body = await readBody(req);
      const apiKey = (process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || '').trim();
      if (!apiKey || apiKey === 'YOUR_GEMINI_API_KEY') {
        return sendJson(res, 503, { error: 'GEMINI_API_KEY_NOT_CONFIGURED' });
      }
      const models = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash'];
      for (const model of models) {
        try {
          const resp = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: body.contents || [],
                systemInstruction: body.systemInstruction,
                generationConfig: body.generationConfig || { temperature: 0.6, maxOutputTokens: 650 },
              }),
            }
          );
          if (resp.ok) {
            const data = await resp.json();
            return sendJson(res, 200, { data, model });
          }
        } catch {
          // try next model
        }
      }
      return sendJson(res, 502, { error: 'GEMINI_UPSTREAM_FAILED' });
    }

    // Update real user progress
    if (req.method === 'POST' && pathname === '/api/user/progress') {
      const user = getAuthUser(req, db);
      if (!user) return sendJson(res, 401, { error: 'Chưa đăng nhập.' });
      const body = await readBody(req);
      user.lastActiveAt = new Date().toISOString();
      if (!user.stats) {
        user.stats = { completedExperiments: [], totalQuestionsAnswered: 0, correctAnswersCount: 0, labRunsCount: 0, xp: 0, stageStars: {} };
      }

      if (body.completedExperimentId && !user.stats.completedExperiments.includes(body.completedExperimentId)) {
        user.stats.completedExperiments.push(body.completedExperimentId);
      }
      if (body.incrementLabRuns) {
        user.stats.labRunsCount = (user.stats.labRunsCount || 0) + 1;
      }
      if (typeof body.questionsDelta === 'number') {
        user.stats.totalQuestionsAnswered = (user.stats.totalQuestionsAnswered || 0) + body.questionsDelta;
      }
      if (typeof body.correctDelta === 'number') {
        user.stats.correctAnswersCount = (user.stats.correctAnswersCount || 0) + body.correctDelta;
      }
      if (typeof body.xpDelta === 'number') {
        user.stats.xp = (user.stats.xp || 0) + body.xpDelta;
      }
      if (body.stageId && typeof body.stars === 'number') {
        const prev = user.stats.stageStars?.[body.stageId] || 0;
        user.stats.stageStars = { ...(user.stats.stageStars || {}), [body.stageId]: Math.max(prev, body.stars) };
      }

      saveDb(db);
      return sendJson(res, 200, { user: sanitizeUser(user) });
    }

    // Log user activity / page visit
    if (req.method === 'POST' && pathname === '/api/logs/event') {
      const user = getAuthUser(req, db);
      const body = await readBody(req);
      const action = String(body.action || 'PAGE_VIEW').slice(0, 40);
      const detail = String(body.detail || '').slice(0, 300);
      const page = String(body.page || '').slice(0, 120);
      if (user) {
        user.lastActiveAt = new Date().toISOString();
      }
      appendAccessLog(db, req, user, action, detail, page);
      saveDb(db);
      return sendJson(res, 200, { ok: true });
    }

    // Submit user bug report (available to both logged-in users and guests)
    if (req.method === 'POST' && pathname === '/api/reports') {
      const user = getAuthUser(req, db);
      const body = await readBody(req);
      const title = String(body.title || '').trim().slice(0, 140);
      const description = String(body.description || '').trim().slice(0, 2000);
      if (!title || !description) {
        return sendJson(res, 400, { error: 'Vui lòng nhập đầy đủ tiêu đề và mô tả lỗi.' });
      }
      const allowedCategories = ['graphics_3d', 'chemistry', 'ui_ux', 'performance', 'suggestion', 'other'];
      const category = allowedCategories.includes(body.category) ? body.category : 'other';
      const allowedSeverities = ['low', 'medium', 'high'];
      const severity = allowedSeverities.includes(body.severity) ? body.severity : 'medium';
      const contact = String(body.contact || (user?.email ?? '')).trim().slice(0, 120);
      const page = String(body.page || '/').trim().slice(0, 160);
      const context = String(body.context || '').trim().slice(0, 600);
      const codeNum = Math.floor(1000 + Math.random() * 9000);
      const report = {
        id: `rpt_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
        ticketCode: `RPT-${codeNum}`,
        createdAt: new Date().toISOString(),
        userId: user ? user.id : 'guest',
        username: user ? user.username : 'khach',
        fullName: user ? user.fullName : 'Khách',
        contact,
        category,
        severity,
        title,
        description,
        page,
        context,
        status: 'open',
        userAgent: (req.headers['user-agent'] || '').slice(0, 160),
      };
      db.bugReports = db.bugReports || [];
      db.bugReports.unshift(report);
      if (db.bugReports.length > 1000) {
        db.bugReports = db.bugReports.slice(0, 1000);
      }
      appendAccessLog(db, req, user, 'BUG_REPORT', `[${report.ticketCode}] (${category}/${severity}) ${title}`, page);
      saveDb(db);
      return sendJson(res, 201, { ok: true, report });
    }

    // ADMIN ONLY: List all user bug reports
    if (req.method === 'GET' && pathname === '/api/admin/reports') {
      const user = getAuthUser(req, db);
      if (!user || user.role !== 'admin') {
        return sendJson(res, 403, { error: 'Chỉ tài khoản Quản trị viên (Admin) mới được phép xem danh sách báo cáo lỗi.' });
      }
      const reports = db.bugReports || [];
      return sendJson(res, 200, {
        reports,
        totalReports: reports.length,
      });
    }

    // ADMIN ONLY: Update bug report status (open | in_progress | resolved)
    const reportStatusMatch = pathname.match(/^\/api\/admin\/reports\/([^/]+)\/status$/);
    if (req.method === 'POST' && reportStatusMatch) {
      const user = getAuthUser(req, db);
      if (!user || user.role !== 'admin') {
        return sendJson(res, 403, { error: 'Chỉ Quản trị viên mới có quyền cập nhật trạng thái báo cáo lỗi.' });
      }
      const reportId = reportStatusMatch[1];
      const body = await readBody(req);
      const status = ['open', 'in_progress', 'resolved'].includes(body.status) ? body.status : null;
      if (!status) {
        return sendJson(res, 400, { error: 'Trạng thái không hợp lệ.' });
      }
      const report = (db.bugReports || []).find((r) => r.id === reportId);
      if (!report) {
        return sendJson(res, 404, { error: 'Không tìm thấy báo cáo lỗi.' });
      }
      report.status = status;
      report.updatedAt = new Date().toISOString();
      saveDb(db);
      return sendJson(res, 200, { ok: true, report });
    }

    // ADMIN ONLY: Get access logs
    if (req.method === 'GET' && pathname === '/api/admin/logs') {
      const user = getAuthUser(req, db);
      if (!user || user.role !== 'admin') {
        return sendJson(res, 403, { error: 'Chỉ tài khoản Quản trị viên (Admin) mới được phép xem nhật ký hệ thống.' });
      }
      const actionFilter = url.searchParams.get('action') || '';
      const search = (url.searchParams.get('search') || '').toLowerCase();
      const limit = Math.min(Number(url.searchParams.get('limit') || 200), 500);

      let logs = db.accessLogs;
      if (actionFilter && actionFilter !== 'ALL') {
        logs = logs.filter((l) => l.action === actionFilter);
      }
      if (search) {
        logs = logs.filter(
          (l) =>
            (l.username || '').toLowerCase().includes(search) ||
            (l.fullName || '').toLowerCase().includes(search) ||
            (l.detail || '').toLowerCase().includes(search) ||
            (l.page || '').toLowerCase().includes(search)
        );
      }

      return sendJson(res, 200, {
        logs: logs.slice(0, limit),
        totalLogs: db.accessLogs.length,
        serverTime: new Date().toISOString(),
      });
    }

    // ADMIN ONLY: List all registered users
    if (req.method === 'GET' && pathname === '/api/admin/users') {
      const user = getAuthUser(req, db);
      if (!user || user.role !== 'admin') {
        return sendJson(res, 403, { error: 'Chỉ Quản trị viên mới có quyền xem danh sách người dùng.' });
      }
      return sendJson(res, 200, {
        users: db.users.map(sanitizeUser),
      });
    }

    // CLASSROOMS: List classes
    if (req.method === 'GET' && pathname === '/api/classes') {
      const user = getAuthUser(req, db);
      if (!user) return sendJson(res, 401, { error: 'Vui lòng đăng nhập để xem lớp học.' });

      let visibleClasses = [];
      if (user.role === 'admin') {
        visibleClasses = db.classes;
      } else if (user.role === 'teacher') {
        visibleClasses = db.classes.filter((c) => c.teacherId === user.id);
      } else {
        visibleClasses = db.classes.filter((c) => (c.studentIds || []).includes(user.id));
      }

      const enriched = visibleClasses.map((cls) => {
        const teacher = db.users.find((u) => u.id === cls.teacherId);
        const students = (cls.studentIds || [])
          .map((sid) => db.users.find((u) => u.id === sid))
          .filter(Boolean)
          .map((s) => {
            const sSubs = db.submissions.filter((sub) => sub.classId === cls.id && sub.studentId === s.id);
            const graded = sSubs.filter((sub) => typeof sub.score === 'number');
            const avgScore = graded.length > 0
              ? Number((graded.reduce((acc, cur) => acc + cur.score, 0) / graded.length).toFixed(1))
              : null;
            return {
              id: s.id,
              username: s.username,
              fullName: s.fullName,
              grade: s.grade,
              lastActiveAt: s.lastActiveAt,
              completedLabsCount: s.stats?.completedExperiments?.length || 0,
              labRunsCount: s.stats?.labRunsCount || 0,
              submissionsCount: sSubs.length,
              averageScore: avgScore,
            };
          });

        const materials = db.materials.filter((m) => m.classId === cls.id);
        const assignments = db.assignments
          .filter((a) => a.classId === cls.id)
          .map((a) => ({
            ...a,
            submissions: db.submissions.filter((sub) => sub.assignmentId === a.id),
          }));

        return {
          ...cls,
          teacherName: teacher ? teacher.fullName : 'Giáo viên',
          students,
          materials,
          assignments,
        };
      });

      return sendJson(res, 200, { classes: enriched });
    }

    // CLASSROOMS: Create class
    if (req.method === 'POST' && pathname === '/api/classes') {
      const user = getAuthUser(req, db);
      if (!user || (user.role !== 'teacher' && user.role !== 'admin')) {
        return sendJson(res, 403, { error: 'Chỉ tài khoản Giáo viên mới có thể tạo lớp học.' });
      }
      const body = await readBody(req);
      const name = String(body.name || '').trim();
      const grade = String(body.grade || '10').trim();
      const description = String(body.description || '').trim();
      if (!name) return sendJson(res, 400, { error: 'Vui lòng nhập tên lớp học.' });

      const existingCodes = new Set(db.classes.map((c) => c.inviteCode));
      const newClass = {
        id: `cls_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`,
        name,
        grade,
        description,
        inviteCode: generateInviteCode(existingCodes),
        teacherId: user.id,
        studentIds: [],
        createdAt: new Date().toISOString(),
      };
      db.classes.unshift(newClass);
      appendAccessLog(db, req, user, 'CLASS_ACTION', `Tạo lớp học mới: ${name} (Mã: ${newClass.inviteCode})`, '/teacher');
      saveDb(db);
      return sendJson(res, 201, { classItem: newClass });
    }

    // CLASSROOMS: Join class
    if (req.method === 'POST' && pathname === '/api/classes/join') {
      const user = getAuthUser(req, db);
      if (!user) return sendJson(res, 401, { error: 'Vui lòng đăng nhập để tham gia lớp học.' });
      const body = await readBody(req);
      const code = String(body.inviteCode || '').trim().toUpperCase();
      const cls = db.classes.find((c) => c.inviteCode === code);
      if (!cls) return sendJson(res, 404, { error: 'Không tìm thấy lớp học với mã mời này.' });
      if (!cls.studentIds.includes(user.id)) {
        cls.studentIds.push(user.id);
        appendAccessLog(db, req, user, 'CLASS_ACTION', `Tham gia lớp học ${cls.name} (${code})`, '/teacher');
        saveDb(db);
      }
      return sendJson(res, 200, { classItem: cls });
    }

    // MATERIALS: Add digital material
    const matMatch = pathname.match(/^\/api\/classes\/([^/]+)\/materials$/);
    if (req.method === 'POST' && matMatch) {
      const user = getAuthUser(req, db);
      if (!user) return sendJson(res, 401, { error: 'Chưa đăng nhập.' });
      const classId = matMatch[1];
      const cls = db.classes.find((c) => c.id === classId);
      if (!cls) return sendJson(res, 404, { error: 'Không tìm thấy lớp học.' });
      if (user.role !== 'admin' && cls.teacherId !== user.id) {
        return sendJson(res, 403, { error: 'Bạn không phải giáo viên phụ trách lớp này.' });
      }
      const body = await readBody(req);
      const title = String(body.title || '').trim();
      const content = String(body.content || '').trim();
      const type = String(body.type || 'document');
      const linkUrl = String(body.linkUrl || '').trim();
      if (!title) return sendJson(res, 400, { error: 'Vui lòng nhập tiêu đề học liệu.' });

      const mat = {
        id: `mat_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`,
        classId,
        authorId: user.id,
        authorName: user.fullName,
        title,
        type,
        content,
        linkUrl,
        createdAt: new Date().toISOString(),
      };
      db.materials.unshift(mat);
      appendAccessLog(db, req, user, 'CLASS_ACTION', `Đăng học liệu "${title}" vào lớp ${cls.name}`, '/teacher');
      saveDb(db);
      return sendJson(res, 201, { material: mat });
    }

    // ASSIGNMENTS: Create assignment
    const assignMatch = pathname.match(/^\/api\/classes\/([^/]+)\/assignments$/);
    if (req.method === 'POST' && assignMatch) {
      const user = getAuthUser(req, db);
      if (!user) return sendJson(res, 401, { error: 'Chưa đăng nhập.' });
      const classId = assignMatch[1];
      const cls = db.classes.find((c) => c.id === classId);
      if (!cls) return sendJson(res, 404, { error: 'Không tìm thấy lớp học.' });
      if (user.role !== 'admin' && cls.teacherId !== user.id) {
        return sendJson(res, 403, { error: 'Chỉ giáo viên lớp mới có quyền giao bài.' });
      }
      const body = await readBody(req);
      const title = String(body.title || '').trim();
      const description = String(body.description || '').trim();
      const dueDate = String(body.dueDate || '').trim();
      if (!title) return sendJson(res, 400, { error: 'Vui lòng nhập tên bài tập.' });

      const assignment = {
        id: `asg_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`,
        classId,
        teacherId: user.id,
        title,
        description,
        dueDate,
        createdAt: new Date().toISOString(),
      };
      db.assignments.unshift(assignment);
      appendAccessLog(db, req, user, 'CLASS_ACTION', `Giao bài tập "${title}" cho lớp ${cls.name}`, '/teacher');
      saveDb(db);
      return sendJson(res, 201, { assignment });
    }

    // SUBMISSIONS: Student submits assignment
    const subMatch = pathname.match(/^\/api\/assignments\/([^/]+)\/submit$/);
    if (req.method === 'POST' && subMatch) {
      const user = getAuthUser(req, db);
      if (!user) return sendJson(res, 401, { error: 'Vui lòng đăng nhập để nộp bài.' });
      const assignmentId = subMatch[1];
      const assignment = db.assignments.find((a) => a.id === assignmentId);
      if (!assignment) return sendJson(res, 404, { error: 'Không tìm thấy bài tập.' });

      const body = await readBody(req);
      const answerText = String(body.answerText || '').trim();
      if (!answerText) return sendJson(res, 400, { error: 'Vui lòng nhập nội dung bài làm.' });

      const existingIdx = db.submissions.findIndex(
        (s) => s.assignmentId === assignmentId && s.studentId === user.id
      );
      const submission = {
        id: existingIdx >= 0 ? db.submissions[existingIdx].id : `sub_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`,
        assignmentId,
        classId: assignment.classId,
        studentId: user.id,
        studentName: user.fullName,
        studentUsername: user.username,
        answerText,
        score: existingIdx >= 0 ? db.submissions[existingIdx].score : null,
        teacherFeedback: existingIdx >= 0 ? db.submissions[existingIdx].teacherFeedback : '',
        submittedAt: new Date().toISOString(),
      };
      if (existingIdx >= 0) {
        db.submissions[existingIdx] = submission;
      } else {
        db.submissions.unshift(submission);
      }

      appendAccessLog(db, req, user, 'QUIZ_SUBMIT', `Nộp bài "${assignment.title}"`, '/teacher');
      saveDb(db);
      return sendJson(res, 200, { submission });
    }

    // SUBMISSIONS: Teacher grades submission
    const gradeMatch = pathname.match(/^\/api\/submissions\/([^/]+)\/grade$/);
    if (req.method === 'POST' && gradeMatch) {
      const user = getAuthUser(req, db);
      if (!user || (user.role !== 'teacher' && user.role !== 'admin')) {
        return sendJson(res, 403, { error: 'Chỉ giáo viên mới có quyền chấm điểm.' });
      }
      const submissionId = gradeMatch[1];
      const sub = db.submissions.find((s) => s.id === submissionId);
      if (!sub) return sendJson(res, 404, { error: 'Không tìm thấy bài nộp.' });

      const body = await readBody(req);
      const score = Number(body.score);
      if (Number.isNaN(score) || score < 0 || score > 10) {
        return sendJson(res, 400, { error: 'Điểm số phải từ 0 đến 10.' });
      }
      sub.score = score;
      sub.teacherFeedback = String(body.teacherFeedback || '').trim();
      sub.gradedAt = new Date().toISOString();
      appendAccessLog(db, req, user, 'CLASS_ACTION', `Chấm điểm ${score}/10 cho ${sub.studentName}`, '/teacher');
      saveDb(db);
      return sendJson(res, 200, { submission: sub });
    }

    return sendJson(res, 404, { error: 'API endpoint not found' });
  } catch (err) {
    console.error('Server error:', err);
    return sendJson(res, 500, { error: 'Lỗi máy chủ nội bộ.' });
  }
}
