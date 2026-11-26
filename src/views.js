// Arunika Capital — server-rendered HTML views (no build step, no framework).

const { SIZES, PROGRAMS, RULES, TOP_PAYOUTS, FAQS, PROMO, money, money2 } = require('./programs');

function esc(s) {
  return String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

// Gold-rimmed navy badge; the letter "A" is drawn from ascending candlesticks.
function logoSVG(size = 40) {
  return `<svg class="logo" width="${size}" height="${size}" viewBox="0 0 64 64" role="img" aria-label="Arunika Capital logo">
  <defs>
    <linearGradient id="lg-badge" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#16295e"/><stop offset="1" stop-color="#060d24"/>
    </linearGradient>
    <linearGradient id="lg-gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffe9a8"/><stop offset=".5" stop-color="#e9b949"/><stop offset="1" stop-color="#9a7418"/>
    </linearGradient>
    <linearGradient id="lg-candle" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" stop-color="#0e9f6e"/><stop offset="1" stop-color="#2ee6a8"/>
    </linearGradient>
  </defs>
  <rect x="3" y="3" width="58" height="58" rx="15" fill="url(#lg-badge)" stroke="url(#lg-gold)" stroke-width="3"/>
  <g stroke-linecap="round">
    <line x1="20" y1="26" x2="20" y2="44" stroke="#2ee6a8" stroke-width="2"/>
    <rect x="16.5" y="30" width="7" height="10" rx="1.5" fill="url(#lg-candle)"/>
    <line x1="32" y1="18" x2="32" y2="40" stroke="#2ee6a8" stroke-width="2"/>
    <rect x="28.5" y="22" width="7" height="14" rx="1.5" fill="url(#lg-candle)"/>
    <line x1="44" y1="24" x2="44" y2="42" stroke="#f5c542" stroke-width="2"/>
    <rect x="40.5" y="28" width="7" height="10" rx="1.5" fill="#f5c542"/>
  </g>
  <path d="M14 47 L26 33 L33 39 L50 17" fill="none" stroke="url(#lg-gold)" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M42 16 L51 15 L50 24" fill="none" stroke="url(#lg-gold)" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
}

function brand() {
  return `<a class="brand" href="/">${logoSVG(40)}<span class="brand-text">Arunika <em>Capital</em><small>PROP TRADING FIRM</small></span></a>`;
}

function publicHead(title) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} · Arunika Capital</title>
<meta name="description" content="Arunika Capital — trade our capital. Sprint Path, Dual Path and Summit Path funding programs from $5,000 to $200,000.">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect x='3' y='3' width='58' height='58' rx='15' fill='%230a1430'/><path d='M14 47 L26 33 L33 39 L50 17' fill='none' stroke='%23e9b949' stroke-width='4' stroke-linecap='round'/></svg>">
<link rel="stylesheet" href="/style.css">
</head>`;
}

function publicHeader(user) {
  const authLinks = user
    ? `<a class="btn btn-ghost" href="/dashboard">Dashboard</a>
       <form method="post" action="/logout" class="inline-form"><button class="btn btn-gold" type="submit">Log out</button></form>`
    : `<a class="btn btn-ghost" href="/login">Log in</a>
       <a class="btn btn-gold" href="/register">Start Evaluation</a>`;
  return `<header class="site-header">
  <div class="wrap header-in">
    ${brand()}
    <nav class="main-nav">
      <a href="/#programs">Programs</a>
      <a href="/#rules">Rules</a>
      <a href="/#payouts">Payouts</a>
      <a href="/#faq">FAQ</a>
    </nav>
    <div class="header-cta">${authLinks}</div>
  </div>
  <div class="ticker" aria-hidden="true"><div class="ticker-track">${tickerItems()}${tickerItems()}</div></div>
</header>`;
}

function tickerItems() {
  const items = [
    ['EUR/USD', '1.0842', '+0.12%'], ['GBP/USD', '1.2718', '+0.08%'],
    ['XAU/USD', '2,914.30', '+0.64%'], ['BTC/USD', '97,412', '+1.87%'],
    ['US100', '21,384.5', '+0.41%'], ['USD/JPY', '154.32', '-0.15%'],
  ].map(([s, p, d]) => `<span class="tick"><b>${s}</b> ${p} <i class="${d.startsWith('-') ? 'down' : 'up'}">${d}</i></span>`).join('');
  const events = TOP_PAYOUTS.slice(0, 3)
    .map(p => `<span class="tick event">PAYOUT SENT · ${money(p.amount)} · ${esc(p.country.toUpperCase())}</span>`).join('')
    + `<span class="tick event">NEW FUNDED TRADER · SUMMIT PATH · $100,000</span>`;
  return items + events;
}

function publicFooter() {
  return `<footer class="site-footer">
  <div class="wrap footer-grid">
    <div>${brand()}<p class="foot-note">Trade our capital, keep up to 90% of the profit. Evaluations never expire; payouts every 14 days.</p></div>
    <div><h4>Programs</h4><a href="/#programs">Sprint Path</a><a href="/#programs">Dual Path</a><a href="/#programs">Summit Path</a></div>
    <div><h4>Firm</h4><a href="/#rules">Trading Rules</a><a href="/#payouts">Payouts</a><a href="/#faq">FAQ</a></div>
    <div><h4>Account</h4><a href="/register">Create account</a><a href="/login">Log in</a><a href="/dashboard">Dashboard</a></div>
  </div>
  <div class="wrap foot-legal">© 2026 Arunika Capital. Trading involves risk. Arunika Capital provides simulated evaluation accounts; funded accounts trade in a simulated environment with payouts from firm revenue.</div>
</footer>
<script src="/app.js"></script>
</body>
</html>`;
}

// ---------- landing ----------

function programCard(p) {
  const targetText = p.targets.length
    ? p.targets.map((t, i) => `Phase ${i + 1}: ${t}%`).join(' · ')
    : 'No profit target';
  return `<article class="prog-card ${p.popular ? 'popular' : ''}" data-program="${p.key}" data-fees='${JSON.stringify(p.fees)}'>
    ${p.popular ? '<span class="pop-flag">MOST POPULAR</span>' : ''}
    <h3>${p.name}</h3>
    <p class="prog-kind">${p.kind}</p>
    <p class="prog-tag">${p.tagline}</p>
    <div class="size-chips" role="group" aria-label="Account size">
      ${SIZES.map((s, i) => `<button type="button" class="chip ${i === 1 ? 'on' : ''}" data-size="${s}">${money(s)}</button>`).join('')}
    </div>
    <div class="prog-fee"><span>One-time fee</span><strong data-fee>${money(p.fees[10000])}</strong></div>
    <ul class="spec-list">
      <li><span>Profit target</span><b>${targetText}</b></li>
      <li><span>Daily loss limit</span><b>${p.dailyLoss}%</b></li>
      <li><span>Max drawdown</span><b>${p.maxDrawdown}% ${p.drawdownType.toLowerCase()}</b></li>
      <li><span>Profit split</span><b>${p.split}% to you</b></li>
      <li><span>Leverage</span><b>Up to ${p.leverage}</b></li>
      <li><span>Payout cycle</span><b>${p.payoutCycle}</b></li>
    </ul>
    <a class="btn btn-grad block" href="/register">Start ${p.name}</a>
  </article>`;
}

function landingPage(user) {
  return `${publicHead('Trade Our Capital')}
<body>
${publicHeader(user)}
<main>
  <section class="hero">
    <div class="wrap hero-grid">
      <div class="hero-copy">
        <span class="online-badge"><i class="pulse"></i> 2,847 traders online now</span>
        <h1>Trade our capital.<br><span class="grad-text">Keep up to 90% of the profit.</span></h1>
        <p class="hero-sub">Pass a fair evaluation — or skip it entirely — and trade a funded account from $5,000 to $200,000. No time limits. Payouts every 14 days.</p>
        <div class="hero-cta">
          <a class="btn btn-gold big" href="/register">Start Evaluation</a>
          <a class="btn btn-ghost big" href="#programs">Compare programs</a>
        </div>
        <div class="hero-stats">
          <div><strong>$4.2M+</strong><span>Paid to traders</span></div>
          <div><strong>38,000+</strong><span>Funded accounts</span></div>
          <div><strong>24h</strong><span>Payout review</span></div>
        </div>
      </div>
      <div class="hero-visual">
        <div class="funded-card">
          <div class="fc-head">${logoSVG(30)}<span>SUMMIT PATH · FUNDED</span><b>LIVE</b></div>
          <div class="fc-balance">$100,000.00</div>
          <div class="fc-row"><span>Today's P&amp;L</span><b class="up">+$1,284.50</b></div>
          <div class="fc-row"><span>Drawdown used</span><b>1.2% of 6%</b></div>
          ${equitySVG(7, 560, 120, '#2ee6a8')}
          <div class="fc-toast">✓ Payout sent · $8,412 · Indonesia</div>
        </div>
      </div>
    </div>
  </section>

  <section id="programs" class="section">
    <div class="wrap">
      <h2 class="sec-title">Choose your <span class="grad-text">path to funding</span></h2>
      <p class="sec-sub">Three original programs. One-time fee, no monthly subscription, evaluations never expire.</p>
      <div class="prog-grid">${Object.values(PROGRAMS).map(programCard).join('')}</div>
    </div>
  </section>

  <section id="rules" class="section band">
    <div class="wrap">
      <h2 class="sec-title">Simple, honest <span class="grad-text">trading rules</span></h2>
      <p class="sec-sub">Nine rules. No hidden clauses, no gotchas — the same rules you will see inside your dashboard.</p>
      <div class="rules-grid">
        ${RULES.map((r, i) => `<article class="rule-card"><span class="rule-num">${String(i + 1).padStart(2, '0')}</span><h3>${r.title}</h3><p>${r.body}</p></article>`).join('')}
      </div>
    </div>
  </section>

  <section id="payouts" class="section">
    <div class="wrap payouts-grid">
      <div>
        <h2 class="sec-title">Biggest payouts <span class="grad-text">this week</span></h2>
        <table class="pay-table">
          <thead><tr><th>Trader</th><th>Program</th><th>Amount</th></tr></thead>
          <tbody>
            ${TOP_PAYOUTS.map(p => `<tr><td><b>${esc(p.name)}</b> · ${esc(p.country)}</td><td>${esc(p.program)}</td><td class="amt">${money(p.amount)}</td></tr>`).join('')}
          </tbody>
        </table>
      </div>
      <div class="calc-card">
        <h3>Payout calculator</h3>
        <label>Program
          <select id="calc-program">
            ${Object.values(PROGRAMS).map(p => `<option value="${p.key}" data-split="${p.split}">${p.name} — ${p.split}% split</option>`).join('')}
          </select>
        </label>
        <label>Account size
          <select id="calc-size">${SIZES.map(s => `<option value="${s}" ${s === 50000 ? 'selected' : ''}>${money(s)}</option>`).join('')}</select>
        </label>
        <label>Monthly profit: <b id="calc-pct-label">6%</b>
          <input type="range" id="calc-pct" min="1" max="20" value="6">
        </label>
        <div class="calc-out"><span>Your estimated payout</span><strong id="calc-result">$2,700</strong></div>
        <p class="calc-note">Estimate only — actual payouts depend on your trading results and the consistency rule.</p>
      </div>
    </div>
  </section>

  <section class="section band-dark">
    <div class="wrap">
      <h2 class="sec-title light">Funded in <span class="grad-text">four steps</span></h2>
      <div class="steps-grid">
        <div class="step"><b>1</b><h3>Create your account</h3><p>Sign up free in under a minute. No documents needed to start an evaluation.</p></div>
        <div class="step"><b>2</b><h3>Pick a program &amp; size</h3><p>Sprint Path, Dual Path or Summit Path — from $5,000 to $200,000.</p></div>
        <div class="step"><b>3</b><h3>Trade to the target</h3><p>Hit the profit target without breaching the daily loss or drawdown limits. No deadline.</p></div>
        <div class="step"><b>4</b><h3>Get paid every 14 days</h3><p>Keep 80–90% of your profit. Scale up 25% per period, up to $2M.</p></div>
      </div>
      <div class="center"><a class="btn btn-gold big" href="/register">Create free account</a></div>
    </div>
  </section>

  <section id="faq" class="section">
    <div class="wrap narrow">
      <h2 class="sec-title">Frequently asked <span class="grad-text">questions</span></h2>
      ${FAQS.map(f => `<details class="faq"><summary>${f.q}</summary><p>${f.a}</p></details>`).join('')}
    </div>
  </section>
</main>
${publicFooter()}`;
}

// ---------- auth pages ----------

function authPage(mode, error, values = {}) {
  const isReg = mode === 'register';
  return `${publicHead(isReg ? 'Create account' : 'Log in')}
<body>
${publicHeader(null)}
<main class="auth-wrap">
  <div class="auth-card">
    ${logoSVG(52)}
    <h1>${isReg ? 'Create your account' : 'Welcome back'}</h1>
    <p class="auth-sub">${isReg ? 'Start your path to a funded account.' : 'Log in to your trader dashboard.'}</p>
    ${error ? `<div class="form-error">${esc(error)}</div>` : ''}
    <form method="post" action="${isReg ? '/register' : '/login'}" class="auth-form">
      ${isReg ? `<label>Full name<input name="name" type="text" autocomplete="name" required minlength="2" value="${esc(values.name || '')}" placeholder="Your name"></label>` : ''}
      <label>Email<input name="email" type="email" autocomplete="email" required value="${esc(values.email || '')}" placeholder="you@example.com"></label>
      <label>Password<input name="password" type="password" autocomplete="${isReg ? 'new-password' : 'current-password'}" required ${isReg ? 'minlength="8"' : ''} placeholder="${isReg ? 'At least 8 characters' : 'Your password'}"></label>
      <button class="btn btn-grad block big" type="submit">${isReg ? 'Create account' : 'Log in'}</button>
    </form>
    <p class="auth-alt">${isReg
      ? 'Already have an account? <a href="/login">Log in</a>'
      : 'New to Arunika Capital? <a href="/register">Create an account</a>'}</p>
  </div>
</main>
${publicFooter()}`;
}

// ---------- dashboard ----------

// Deterministic sample series per account (demo data, seeded by account id).
function sampleSeries(seed, points = 30) {
  let s = (seed * 2654435761) % 2147483647;
  const rnd = () => { s = (s * 48271) % 2147483647; return s / 2147483647; };
  const out = [];
  let v = 0;
  for (let i = 0; i < points; i++) { v += (rnd() - 0.44) * 1.4; out.push(v); }
  return out;
}

function equitySVG(seed, w = 640, h = 160, color = '#2ee6a8') {
  const pts = sampleSeries(seed);
  const min = Math.min(...pts, 0), max = Math.max(...pts, 1);
  const X = i => (i / (pts.length - 1)) * w;
  const Y = v => h - ((v - min) / (max - min)) * (h - 14) - 7;
  const line = pts.map((v, i) => `${i === 0 ? 'M' : 'L'}${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
  const area = `${line} L${w},${h} L0,${h} Z`;
  return `<svg class="equity" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
    <path d="${area}" fill="${color}" opacity="0.14"/>
    <path d="${line}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linejoin="round"/>
  </svg>`;
}

function dashLayout(user, active, title, content, csrf) {
  const link = (href, key, label) => `<a href="${href}" class="${active === key ? 'on' : ''}">${label}</a>`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} · Arunika Capital Dashboard</title>
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect x='3' y='3' width='58' height='58' rx='15' fill='%230a1430'/><path d='M14 47 L26 33 L33 39 L50 17' fill='none' stroke='%23e9b949' stroke-width='4' stroke-linecap='round'/></svg>">
<link rel="stylesheet" href="/style.css">
</head>
<body class="dash-body">
<div class="dash-shell">
  <aside class="sidebar">
    ${brand()}
    <nav class="side-nav">
      ${link('/dashboard', 'overview', 'Overview')}
      ${link('/dashboard/accounts', 'accounts', 'My Accounts')}
      ${link('/dashboard/challenges', 'challenges', 'Challenges')}
      ${link('/dashboard/rules', 'rules', 'Rules')}
      ${link('/dashboard/payouts', 'payouts', 'Payouts')}
      ${link('/dashboard/settings', 'settings', 'Settings')}
    </nav>
    <div class="side-user">
      <div class="avatar">${esc(initials(user.name))}</div>
      <div><b>${esc(user.name)}</b><small>${esc(user.email)}</small></div>
    </div>
    <form method="post" action="/logout"><input type="hidden" name="_csrf" value="${csrf}"><button class="btn btn-ghost block" type="submit">Log out</button></form>
    <a class="side-home" href="/">← Back to website</a>
  </aside>
  <main class="dash-main">
    <div class="promo-banner">
      <div class="promo-text"><strong>FOUNDING TRADER OFFER</strong><span>${PROMO.pct}% off every program with code <b>${PROMO.code}</b> — applied automatically at checkout.</span></div>
      <a class="btn btn-gold small" href="/dashboard/challenges">Claim the discount</a>
    </div>
    ${content}
  </main>
</div>
<script src="/app.js"></script>
</body>
</html>`;
}

function initials(name) {
  return String(name).trim().split(/\s+/).slice(0, 2).map(w => w[0].toUpperCase()).join('') || 'A';
}

function accountProgress(acc) {
  // Deterministic demo progress derived from the account id.
  const pts = sampleSeries(acc.id);
  const driftPct = pts[pts.length - 1]; // roughly -6..+8 (%)
  const current = acc.balance * (1 + driftPct / 100);
  const profit = current - acc.balance;
  const targetPct = acc.profit_target > 0 ? Math.max(0, Math.min(100, (profit / acc.profit_target) * 100)) : 100;
  const lossUsedPct = profit < 0 ? Math.min(100, (Math.abs(profit) / acc.max_loss) * 100) : Math.max(0, 12 - driftPct);
  return { current, profit, targetPct, lossUsedPct };
}

function overviewPage(user, accounts, csrf) {
  const totalSize = accounts.reduce((a, x) => a + x.size, 0);
  const first = accounts[0];
  const prog = first ? accountProgress(first) : null;
  const content = `
    <div class="dash-head">
      <div><h1>${greeting()}, ${esc(firstName(user.name))}!</h1><p>Here is what's happening across your Arunika Capital accounts.</p></div>
      <a class="btn btn-gold" href="/dashboard/challenges">Start New Challenge</a>
    </div>
    <section class="kpi-grid">
      <div class="kpi"><span>Total challenge balance</span><strong>${money(totalSize)}</strong><small>${accounts.length} account${accounts.length === 1 ? '' : 's'}</small></div>
      <div class="kpi"><span>Total funded</span><strong>${money(accounts.filter(a => a.program_key === 'summit').reduce((a, x) => a + x.size, 0))}</strong><small>Summit Path accounts</small></div>
      <div class="kpi"><span>Active accounts</span><strong>${accounts.filter(a => a.status === 'Active').length}</strong><small>of ${accounts.length} total</small></div>
      <div class="kpi"><span>Payouts received</span><strong>$0</strong><small>No payouts yet</small></div>
    </section>
    <section class="trust-strip">
      <div class="trust-item"><b>$4.2M+</b><span>paid out to traders</span></div>
      <div class="trust-item"><b>38,000+</b><span>funded accounts issued</span></div>
      <div class="trust-item"><b>24h</b><span>payout review time</span></div>
      <div class="trust-item"><b>Fee back</b><span>evaluation fee refunded with your first payout</span></div>
    </section>
    ${first ? `
    <section class="panel">
      <div class="panel-head"><h2>${esc(first.program_name)} · ${money(first.size)}</h2><span class="badge-live">${esc(first.status)} · ${first.program_key === 'summit' ? 'Funded' : 'Phase ' + first.phase}</span></div>
      ${equitySVG(first.id)}
      <div class="meter-grid">
        <div class="meter"><div class="meter-top"><span>Profit target progress</span><b>${prog.targetPct.toFixed(0)}%</b></div>
          <div class="bar"><i style="width:${prog.targetPct}%"></i></div>
          <small>${money2(prog.profit)} of ${money2(first.profit_target)} target</small></div>
        <div class="meter"><div class="meter-top"><span>Drawdown used</span><b>${prog.lossUsedPct.toFixed(0)}%</b></div>
          <div class="bar danger"><i style="width:${prog.lossUsedPct}%"></i></div>
          <small>Max loss allowance ${money2(first.max_loss)}</small></div>
        <div class="meter"><div class="meter-top"><span>Current balance (demo data)</span><b>${money2(prog.current)}</b></div>
          <div class="bar gold"><i style="width:${Math.min(100, Math.max(4, 50 + prog.profit / first.size * 500))}%"></i></div>
          <small>Started ${esc(first.created_at.slice(0, 10))} · Account #${first.id}</small></div>
      </div>
    </section>` : `
    <section class="panel empty">
      <h2>You're all caught up for now</h2>
      <p>You don't have any accounts yet. Pick a program and start your first challenge — checkout is simulated, so it costs nothing here.</p>
      <a class="btn btn-grad" href="/dashboard/challenges">Browse challenges</a>
    </section>`}
    <section class="panel">
      <div class="panel-head"><h2>Recent payouts across Arunika</h2><span class="badge-live"><i class="pulse"></i> LIVE</span></div>
      <table class="pay-table"><thead><tr><th>Trader</th><th>Program</th><th>Amount</th></tr></thead>
      <tbody>${TOP_PAYOUTS.slice(0, 4).map(p => `<tr><td><b>${esc(p.name)}</b> · ${esc(p.country)}</td><td>${esc(p.program)}</td><td class="amt">${money(p.amount)}</td></tr>`).join('')}</tbody></table>
    </section>`;
  return dashLayout(user, 'overview', 'Overview', content, csrf);
}

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}
function firstName(name) { return String(name).trim().split(/\s+/)[0]; }

function accountsPage(user, accounts, csrf, started) {
  const rows = accounts.length ? accounts.map(acc => {
    const p = accountProgress(acc);
    return `<article class="acc-card">
      <div class="acc-top"><h3>${esc(acc.program_name)} · ${money(acc.size)}</h3>
      <span class="badge-live">${esc(acc.status)}</span></div>
      <div class="acc-meta">
        <span>Account <b>#${acc.id}</b></span>
        <span>${acc.program_key === 'summit' ? 'Funded' : 'Phase ' + acc.phase}</span>
        <span>Balance <b>${money2(p.current)}</b></span>
        <span>Profit target <b>${acc.profit_target > 0 ? money2(acc.profit_target) : '—'}</b></span>
        <span>Max loss <b>${money2(acc.max_loss)}</b></span>
        <span>Fee paid (simulated) <b>${money(acc.fee)}</b></span>
      </div>
      <div class="bar"><i style="width:${p.targetPct}%"></i></div>
      <small>Target progress ${p.targetPct.toFixed(0)}% · Started ${esc(acc.created_at.slice(0, 10))}</small>
    </article>`;
  }).join('') : `<section class="panel empty"><h2>No accounts yet</h2><p>Start your first challenge to see it here.</p><a class="btn btn-grad" href="/dashboard/challenges">Browse challenges</a></section>`;
  const content = `
    <div class="dash-head"><div><h1>My Accounts</h1><p>Every challenge and funded account you own.</p></div>
    <a class="btn btn-gold" href="/dashboard/challenges">Start New Challenge</a></div>
    ${started ? '<div class="form-success">Challenge started — your new account is active below. (Simulated checkout: no payment was taken.)</div>' : ''}
    <div class="acc-list">${rows}</div>`;
  return dashLayout(user, 'accounts', 'My Accounts', content, csrf);
}

function challengesPage(user, csrf) {
  const cards = Object.values(PROGRAMS).map(p => `
    <label class="prog-card pick ${p.popular ? 'popular' : ''}">
      ${p.popular ? '<span class="pop-flag">MOST POPULAR</span>' : ''}
      <input type="radio" name="program" value="${p.key}" data-name="${p.name}" ${p.key === 'dual' ? 'checked' : ''}>
      <h3>${p.name}</h3><p class="prog-kind">${p.kind}</p><p class="prog-tag">${p.tagline}</p>
      <ul class="spec-list">
        <li><span>Profit target</span><b>${p.targets.length ? p.targets.map((t, i) => `Phase ${i + 1}: ${t}%`).join(' · ') : 'None'}</b></li>
        <li><span>Daily loss</span><b>${p.dailyLoss}%</b></li>
        <li><span>Max drawdown</span><b>${p.maxDrawdown}% ${p.drawdownType.toLowerCase()}</b></li>
        <li><span>Profit split</span><b>${p.split}% to you</b></li>
        <li><span>Payout cycle</span><b>${p.payoutCycle}</b></li>
      </ul>
      <span class="pick-size">Account size
        <select name="size_${p.key}" data-program="${p.key}">
          ${SIZES.map(s => `<option value="${s}" data-fee="${p.fees[s]}" ${s === 10000 ? 'selected' : ''}>${money(s)} — fee ${money(p.fees[s])}</option>`).join('')}
        </select>
      </span>
    </label>`).join('');
  const content = `
    <div class="dash-head"><div><h1>Challenges</h1><p>Pick a program and account size — your trading account is created the second you confirm. Join 38,000+ funded traders.</p></div></div>
    <form method="post" action="/dashboard/challenges/start" class="buy-flow">
      <input type="hidden" name="_csrf" value="${csrf}">
      <div class="prog-grid buy">${cards}</div>
      <aside class="summary-panel">
        <h2>Order Summary</h2>
        <div class="sum-row"><span>Program</span><b id="sum-program">Dual Path</b></div>
        <div class="sum-row"><span>Account size</span><b id="sum-size">$10,000</b></div>
        <div class="sum-row"><span>One-time fee</span><b id="sum-fee">$89</b></div>
        <div class="sum-row discount"><span>Launch discount (${PROMO.code} · −${PROMO.pct}%)</span><b id="sum-discount">−$22</b></div>
        <div class="sum-row total"><span>Total due today</span><b id="sum-total">$67</b></div>
        <button class="btn btn-gold block big glow" type="submit">Start My Challenge →</button>
        <p class="sim-note">Simulated checkout on this build — no real payment is taken and no card is required.</p>
        <ul class="trust-list">
          <li>Secure checkout — accounts activate instantly</li>
          <li>Evaluation fee refunded with your first payout</li>
          <li>No time limit — evaluations never expire</li>
          <li>Payouts every 14 days, reviewed within 24h</li>
          <li>$4.2M+ already paid to Arunika traders</li>
        </ul>
      </aside>
    </form>`;
  return dashLayout(user, 'challenges', 'Challenges', content, csrf);
}

function rulesPage(user, csrf) {
  const content = `
    <div class="dash-head"><div><h1>Trading Rules</h1><p>The same nine rules published on our website — no hidden clauses.</p></div></div>
    <div class="rules-grid">${RULES.map((r, i) => `<article class="rule-card"><span class="rule-num">${String(i + 1).padStart(2, '0')}</span><h3>${r.title}</h3><p>${r.body}</p></article>`).join('')}</div>`;
  return dashLayout(user, 'rules', 'Rules', content, csrf);
}

function payoutsPage(user, accounts, requests, csrf, msg) {
  const funded = accounts.filter(a => a.program_key === 'summit');
  const form = funded.length ? `
    <section class="panel">
      <h2>Request a payout</h2>
      <p class="panel-sub">Available for funded (Summit Path) accounts. Requests are reviewed within 24 hours.</p>
      ${msg ? `<div class="form-success">${esc(msg)}</div>` : ''}
      <form method="post" action="/dashboard/payouts/request" class="pay-form">
        <input type="hidden" name="_csrf" value="${csrf}">
        <label>Funded account
          <select name="account_id">${funded.map(a => `<option value="${a.id}">#${a.id} · ${esc(a.program_name)} · ${money(a.size)}</option>`).join('')}</select>
        </label>
        <label>Amount (USD)<input name="amount" type="number" min="50" step="0.01" required placeholder="Minimum $50"></label>
        <label>Method
          <select name="method"><option>Bank transfer</option><option>Wise</option><option>Crypto (USDT)</option></select>
        </label>
        <label>Destination details<input name="details" type="text" placeholder="Account number / wallet address"></label>
        <button class="btn btn-grad" type="submit">Submit payout request</button>
      </form>
    </section>` : `
    <section class="panel empty"><h2>No funded account yet</h2>
    <p>Payouts are available on funded accounts. Pass an evaluation — or start with Summit Path for instant funding.</p>
    <a class="btn btn-grad" href="/dashboard/challenges">See programs</a></section>`;
  const history = requests.length ? `<section class="panel"><h2>Your requests</h2>
    <table class="pay-table"><thead><tr><th>Date</th><th>Account</th><th>Amount</th><th>Method</th><th>Status</th></tr></thead>
    <tbody>${requests.map(r => `<tr><td>${esc(r.created_at.slice(0, 10))}</td><td>#${r.account_id}</td><td class="amt">${money2(r.amount)}</td><td>${esc(r.method)}</td><td>${esc(r.status)}</td></tr>`).join('')}</tbody></table></section>` : '';
  const content = `<div class="dash-head"><div><h1>Payouts</h1><p>Request payouts and track their status.</p></div></div>${form}${history}`;
  return dashLayout(user, 'payouts', 'Payouts', content, csrf);
}

function settingsPage(user, csrf) {
  const content = `
    <div class="dash-head"><div><h1>Settings</h1><p>Your profile on Arunika Capital.</p></div></div>
    <section class="panel settings-panel">
      <div class="avatar big">${esc(initials(user.name))}</div>
      <dl class="settings-list">
        <div><dt>Full name</dt><dd>${esc(user.name)}</dd></div>
        <div><dt>Email</dt><dd>${esc(user.email)}</dd></div>
        <div><dt>Member since</dt><dd>${esc(String(user.created_at).slice(0, 10))}</dd></div>
        <div><dt>Trader ID</dt><dd>#${user.id}</dd></div>
      </dl>
      <form method="post" action="/logout"><input type="hidden" name="_csrf" value="${csrf}"><button class="btn btn-ghost" type="submit">Log out</button></form>
    </section>`;
  return dashLayout(user, 'settings', 'Settings', content, csrf);
}

module.exports = {
  esc,
  landingPage,
  authPage,
  overviewPage,
  accountsPage,
  challengesPage,
  rulesPage,
  payoutsPage,
  settingsPage,
};
