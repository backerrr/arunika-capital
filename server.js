// Arunika Capital — single-service Express app.
// Public landing + real server-side auth (scrypt + SQLite sessions) +
// trader dashboard with simulated challenge checkout.

const fs = require('node:fs');
const path = require('node:path');

// Minimal .env loader (no dependency): KEY=VALUE lines.
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)\s*$/i);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}

const express = require('express');
const db = require('./src/db');
const auth = require('./src/auth');
const views = require('./src/views');
const { PROGRAMS, SIZES, PROMO } = require('./src/programs');

const app = express();
const PORT = process.env.PORT || 3000;

app.disable('x-powered-by');
app.use((req, res, next) => {
  // helmet-lite, by hand
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-XSS-Protection', '0');
  next();
});
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public'), { maxAge: '1h' }));

// Tiny cookie parser (only what the session needs).
app.use((req, res, next) => {
  req.cookies = {};
  const header = req.headers.cookie;
  if (header) {
    for (const part of header.split(';')) {
      const idx = part.indexOf('=');
      if (idx > 0) req.cookies[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  res.cookie = (name, value, opts = {}) => {
    let out = `${name}=${encodeURIComponent(value)}; Path=${opts.path || '/'}`;
    if (opts.maxAge) out += `; Max-Age=${Math.floor(opts.maxAge / 1000)}`;
    if (opts.httpOnly) out += '; HttpOnly';
    if (opts.sameSite) out += `; SameSite=${opts.sameSite[0].toUpperCase() + opts.sameSite.slice(1)}`;
    if (opts.secure) out += '; Secure';
    res.append('Set-Cookie', out);
  };
  res.clearCookie = (name, opts = {}) => {
    res.append('Set-Cookie', `${name}=; Path=${opts.path || '/'}; Max-Age=0; HttpOnly; SameSite=Lax`);
  };
  next();
});

function attachUser(req, res, next) {
  req.user = auth.currentUser(req);
  next();
}
app.use(attachUser);

function requireAuth(req, res, next) {
  if (!req.user) return res.redirect('/login');
  next();
}

// ---------- public ----------

app.get('/', (req, res) => res.type('html').send(views.landingPage(req.user)));

// ---------- auth ----------

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

app.get('/register', (req, res) => {
  if (req.user) return res.redirect('/dashboard');
  res.type('html').send(views.authPage('register', null));
});

app.post('/register', (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const fail = msg => res.type('html').send(views.authPage('register', msg, { name, email }));
  if (name.length < 2) return fail('Please enter your full name.');
  if (!EMAIL_RE.test(email)) return fail('Please enter a valid email address.');
  if (password.length < 8) return fail('Password must be at least 8 characters.');
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) return fail('An account with this email already exists. Try logging in instead.');
  const info = db.prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)')
    .run(name, email, auth.hashPassword(password));
  auth.createSession(res, info.lastInsertRowid);
  res.redirect('/dashboard');
});

app.get('/login', (req, res) => {
  if (req.user) return res.redirect('/dashboard');
  res.type('html').send(views.authPage('login', null));
});

app.post('/login', (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  // Generic error — never reveal which part was wrong.
  if (!user || !auth.verifyPassword(password, user.password_hash)) {
    return res.type('html').send(views.authPage('login', 'Invalid email or password.', { email }));
  }
  auth.createSession(res, user.id);
  res.redirect('/dashboard');
});

app.post('/logout', (req, res) => {
  auth.destroySession(req, res);
  res.redirect('/');
});
app.get('/logout', (req, res) => {
  auth.destroySession(req, res);
  res.redirect('/');
});

// ---------- dashboard ----------

function userAccounts(userId) {
  return db.prepare('SELECT * FROM accounts WHERE user_id = ? ORDER BY created_at DESC, id DESC').all(userId);
}

app.get('/dashboard', requireAuth, (req, res) => {
  res.type('html').send(views.overviewPage(req.user, userAccounts(req.user.id), auth.csrfToken(req)));
});

app.get('/dashboard/accounts', requireAuth, (req, res) => {
  res.type('html').send(views.accountsPage(req.user, userAccounts(req.user.id), auth.csrfToken(req), req.query.started === '1'));
});

app.get('/dashboard/challenges', requireAuth, (req, res) => {
  res.type('html').send(views.challengesPage(req.user, auth.csrfToken(req)));
});

app.post('/dashboard/challenges/start', requireAuth, (req, res) => {
  if (!auth.csrfValid(req)) return res.status(403).send('Invalid form token. Please go back and try again.');
  const program = PROGRAMS[String(req.body.program || '')];
  if (!program) return res.status(400).send('Unknown program.');
  const size = parseInt(req.body[`size_${program.key}`], 10);
  if (!SIZES.includes(size)) return res.status(400).send('Unknown account size.');
  const listFee = program.fees[size];
  const fee = Math.round(listFee * (100 - PROMO.pct) / 100); // LAUNCH25 applied
  const profitTarget = program.targets.length ? Math.round(size * program.targets[0]) / 100 : 0;
  const maxLoss = Math.round(size * program.maxDrawdown) / 100;
  db.prepare(
    `INSERT INTO accounts (user_id, program_key, program_name, size, fee, status, phase, balance, profit_target, max_loss)
     VALUES (?, ?, ?, ?, ?, 'Active', 1, ?, ?, ?)`
  ).run(req.user.id, program.key, program.name, size, fee, size, profitTarget, maxLoss);
  res.redirect('/dashboard/accounts?started=1');
});

app.get('/dashboard/rules', requireAuth, (req, res) => {
  res.type('html').send(views.rulesPage(req.user, auth.csrfToken(req)));
});

app.get('/dashboard/payouts', requireAuth, (req, res) => {
  const requests = db.prepare('SELECT * FROM payout_requests WHERE user_id = ? ORDER BY created_at DESC, id DESC').all(req.user.id);
  const msg = req.query.requested === '1' ? 'Payout request submitted — we review requests within 24 hours.' : null;
  res.type('html').send(views.payoutsPage(req.user, userAccounts(req.user.id), requests, auth.csrfToken(req), msg));
});

app.post('/dashboard/payouts/request', requireAuth, (req, res) => {
  if (!auth.csrfValid(req)) return res.status(403).send('Invalid form token. Please go back and try again.');
  const accountId = parseInt(req.body.account_id, 10);
  const amount = parseFloat(req.body.amount);
  const method = String(req.body.method || 'Bank transfer').slice(0, 40);
  const details = String(req.body.details || '').slice(0, 200);
  const account = db.prepare('SELECT * FROM accounts WHERE id = ? AND user_id = ?').get(accountId, req.user.id);
  if (!account || account.program_key !== 'summit') return res.status(400).send('Payouts are only available on funded (Summit Path) accounts.');
  if (!Number.isFinite(amount) || amount < 50) return res.status(400).send('Minimum payout is $50.');
  db.prepare('INSERT INTO payout_requests (user_id, account_id, amount, method, details) VALUES (?, ?, ?, ?, ?)')
    .run(req.user.id, accountId, amount, method, details);
  res.redirect('/dashboard/payouts?requested=1');
});

app.get('/dashboard/settings', requireAuth, (req, res) => {
  res.type('html').send(views.settingsPage(req.user, auth.csrfToken(req)));
});

app.use((req, res) => res.status(404).type('html').send('<h1>404 — Page not found</h1><p><a href="/">Back to Arunika Capital</a></p>'));

app.listen(PORT, () => {
  console.log(`[arunika] Arunika Capital running at http://localhost:${PORT}`);
});
