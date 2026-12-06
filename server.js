const express = require('express');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET;
const DATABASE_URL = process.env.DATABASE_URL;
const COOKIE_NAME = 'ollie_session';

if (!DATABASE_URL) console.warn('WARNING: DATABASE_URL is not configured. Database routes will not work.');
if (!JWT_SECRET) console.warn('WARNING: JWT_SECRET is not configured. Authentication routes will not work.');

const pool = DATABASE_URL ? new Pool({
  connectionString: DATABASE_URL,
  // Render PostgreSQL accepts SSL connections; this also works with internal URLs.
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : undefined
}) : null;

app.disable('x-powered-by');
app.use(express.json({ limit: '20kb' }));
app.use(express.urlencoded({ extended: false, limit: '20kb' }));
app.use(cookieParser());
app.use(express.static(__dirname, { index: false }));

const products = [
  { id: 1, name: 'Premium', price: 199, description: 'แพ็กเกจเริ่มต้น', tag: 'POPULAR', features: ['เข้าถึงแพ็กเกจ Premium', 'อัปเดตตามรอบบริการ', 'รองรับการใช้งานออนไลน์'] },
  { id: 2, name: 'VIP', price: 399, description: 'แพ็กเกจเต็มรูปแบบ', tag: 'BEST VALUE', features: ['สิทธิ์ใช้งานแพ็กเกจ VIP', 'ฟีเจอร์ครบถ้วน', 'รองรับการใช้งานออนไลน์'] }
];

async function initDatabase() {
  if (!pool) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id BIGSERIAL PRIMARY KEY,
      username VARCHAR(32) NOT NULL UNIQUE,
      email VARCHAR(255) NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
}

function signUser(user) {
  return jwt.sign({ sub: String(user.id), username: user.username }, JWT_SECRET, { expiresIn: '7d' });
}
function setSession(res, token) {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/'
  });
}
function clearSession(res) {
  res.clearCookie(COOKIE_NAME, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/' });
}
async function optionalUser(req, _res, next) {
  req.user = null;
  const token = req.cookies?.[COOKIE_NAME];
  if (token && JWT_SECRET) {
    try {
      const payload = jwt.verify(token, JWT_SECRET);
      req.user = { id: Number(payload.sub), username: payload.username };
    } catch (_) { /* Expired or invalid cookie: treat as signed out. */ }
  }
  next();
}
app.use(optionalUser);

function requireDatabase(req, res, next) {
  if (!pool) return res.status(503).json({ success: false, message: 'ระบบฐานข้อมูลยังไม่ได้ตั้งค่า DATABASE_URL' });
  if (!JWT_SECRET) return res.status(503).json({ success: false, message: 'ระบบเข้าสู่ระบบยังไม่ได้ตั้งค่า JWT_SECRET' });
  next();
}

app.get('/api/status', (_req, res) => res.json({ success: true, server: 'OLLIE WEB API', status: 'online', version: '1.1.0' }));
app.get('/api/products', (_req, res) => res.json({ success: true, products }));
app.get('/api/auth/me', (req, res) => res.json({ success: true, authenticated: Boolean(req.user), user: req.user }));

app.post('/api/auth/register', requireDatabase, async (req, res) => {
  try {
    const username = String(req.body.username || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    if (!/^[a-zA-Z0-9_]{3,32}$/.test(username)) return res.status(400).json({ success: false, message: 'Username ต้องมี 3–32 ตัว ใช้ภาษาอังกฤษ ตัวเลข หรือ _ เท่านั้น' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ success: false, message: 'กรุณากรอกอีเมลให้ถูกต้อง' });
    if (password.length < 8 || password.length > 72) return res.status(400).json({ success: false, message: 'รหัสผ่านต้องมี 8–72 ตัวอักษร' });
    const passwordHash = await bcrypt.hash(password, 12);
    const result = await pool.query(
      'INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3) RETURNING id, username, email',
      [username, email, passwordHash]
    );
    const user = result.rows[0];
    setSession(res, signUser(user));
    return res.status(201).json({ success: true, message: 'สมัครสมาชิกสำเร็จ', user: { id: user.id, username: user.username, email: user.email } });
  } catch (error) {
    if (error.code === '23505') return res.status(409).json({ success: false, message: 'Username หรือ Email นี้ถูกใช้งานแล้ว' });
    console.error('Register error:', error);
    return res.status(500).json({ success: false, message: 'ไม่สามารถสมัครสมาชิกได้ กรุณาลองใหม่' });
  }
});

app.post('/api/auth/login', requireDatabase, async (req, res) => {
  try {
    const identifier = String(req.body.identifier || '').trim();
    const password = String(req.body.password || '');
    if (!identifier || !password) return res.status(400).json({ success: false, message: 'กรุณากรอก Username/Email และ Password' });
    const result = await pool.query(
      'SELECT id, username, email, password_hash FROM users WHERE LOWER(username) = LOWER($1) OR email = LOWER($1) LIMIT 1',
      [identifier]
    );
    const user = result.rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ success: false, message: 'Username/Email หรือ Password ไม่ถูกต้อง' });
    }
    setSession(res, signUser(user));
    return res.json({ success: true, message: 'เข้าสู่ระบบสำเร็จ', user: { id: user.id, username: user.username, email: user.email } });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ success: false, message: 'ไม่สามารถเข้าสู่ระบบได้ กรุณาลองใหม่' });
  }
});

app.post('/api/auth/logout', (_req, res) => {
  clearSession(res);
  res.json({ success: true, message: 'ออกจากระบบแล้ว' });
});

app.get('/', (_req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.get('/login', (_req, res) => res.sendFile(path.join(__dirname, 'login.html')));
app.get('/register', (_req, res) => res.sendFile(path.join(__dirname, 'register.html')));
app.get('/healthz', (_req, res) => res.status(200).send('ok'));

app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ success: false, message: 'เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์' });
});

(async () => {
  try {
    await initDatabase();
    app.listen(PORT, '0.0.0.0', () => console.log(`OLLIE WEB running on port ${PORT}`));
  } catch (error) {
    console.error('Database initialization failed:', error);
    process.exit(1);
  }
})();
