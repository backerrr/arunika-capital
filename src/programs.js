// Arunika Capital — shared challenge program catalogue.
// Used by the public landing page AND the logged-in dashboard so the
// specs, fees and rules can never drift apart.

const SIZES = [5000, 10000, 25000, 50000, 100000, 200000];

const PROGRAMS = {
  sprint: {
    key: 'sprint',
    name: 'Sprint Path',
    kind: '1-Step Evaluation',
    tagline: 'One phase. One target. Get funded fast.',
    steps: 1,
    split: 85, // trader's profit share %
    targets: [10], // profit target % per phase
    dailyLoss: 4, // %
    maxDrawdown: 8, // %
    drawdownType: 'Static',
    minDays: 0,
    leverage: '1:100',
    payoutCycle: 'Every 14 days',
    popular: false,
    fees: { 5000: 59, 10000: 99, 25000: 199, 50000: 329, 100000: 549, 200000: 949 },
  },
  dual: {
    key: 'dual',
    name: 'Dual Path',
    kind: '2-Step Evaluation',
    tagline: 'Our most popular route — lower fees, 90% split.',
    steps: 2,
    split: 90,
    targets: [8, 5],
    dailyLoss: 5,
    maxDrawdown: 10,
    drawdownType: 'Static',
    minDays: 0,
    leverage: '1:100',
    payoutCycle: 'Every 14 days',
    popular: true,
    fees: { 5000: 49, 10000: 89, 25000: 179, 50000: 299, 100000: 499, 200000: 899 },
  },
  summit: {
    key: 'summit',
    name: 'Summit Path',
    kind: 'Instant Funding',
    tagline: 'Skip the evaluation. Start funded from day one.',
    steps: 0,
    split: 80,
    targets: [],
    dailyLoss: 3,
    maxDrawdown: 6,
    drawdownType: 'Trailing',
    minDays: 0,
    leverage: '1:50',
    payoutCycle: 'Every 14 days',
    popular: false,
    fees: { 5000: 249, 10000: 449, 25000: 899, 50000: 1599, 100000: 2899, 200000: 5499 },
  },
};

const RULES = [
  {
    title: 'Daily Loss Limit',
    body: 'Your equity may not fall more than the daily limit for your program (3–5%) within one trading day. The limit resets at 00:00 server time. Breaching it closes the account.',
  },
  {
    title: 'Maximum Drawdown',
    body: 'Overall drawdown is capped per program (6–10%). Evaluation programs use a static limit fixed to the starting balance; Summit Path trails your highest balance. A breach ends the account.',
  },
  {
    title: 'Profit Targets',
    body: 'Sprint Path: 10% in a single phase. Dual Path: 8% in Phase 1, then 5% in Phase 2. There is no time limit — trade at your own pace until the target is met.',
  },
  {
    title: 'News Trading',
    body: 'Trading around high-impact news is fully allowed during evaluation phases. On funded accounts, opening or closing positions within 2 minutes of a red-folder release is restricted.',
  },
  {
    title: 'Weekend Holding',
    body: 'Positions may be held over the weekend on Sprint Path and Dual Path, including crypto. Summit Path accounts must be flat on crypto pairs by Friday 22:00 server time.',
  },
  {
    title: 'EAs & Automation',
    body: 'Expert Advisors, scripts and your own automation are welcome. Third-party signal copying, group trading and managing someone else\'s account are not permitted.',
  },
  {
    title: 'Prohibited Strategies',
    body: 'Latency arbitrage, tick-scalping exploits, cross-account hedging and exploiting platform pricing errors are prohibited and lead to account termination without refund.',
  },
  {
    title: 'Consistency Rule',
    body: 'On funded accounts, no single trade may account for more than 40% of your total profit in a payout period. This keeps payouts fast and dispute-free.',
  },
  {
    title: 'Payouts',
    body: 'First payout 14 days after your first funded trade, then every 14 days. Minimum payout $50, split per your program (80–90%). Identity verification (KYC) is required before the first payout.',
  },
];

// Biggest payouts this week — global traders, country names only.
const TOP_PAYOUTS = [
  { name: 'Raka P.', country: 'Indonesia', program: 'Dual Path', amount: 8412 },
  { name: 'James W.', country: 'United Kingdom', program: 'Sprint Path', amount: 6905 },
  { name: 'Daniel K.', country: 'Malaysia', program: 'Summit Path', amount: 5377 },
  { name: 'Ahmed S.', country: 'UAE', program: 'Dual Path', amount: 4860 },
  { name: 'Mei L.', country: 'Singapore', program: 'Sprint Path', amount: 3994 },
  { name: 'Lucas M.', country: 'Brazil', program: 'Summit Path', amount: 3150 },
];

const FAQS = [
  {
    q: 'Can traders from my country join?',
    a: 'Arunika Capital accepts traders from most countries worldwide, including Indonesia, Malaysia, the UK, the EU, the UAE and Brazil. A short restricted-country list applies at checkout for regulatory reasons.',
  },
  {
    q: 'Which platforms can I trade on?',
    a: 'All programs run on MetaTrader 5 with raw spreads from 0.0 pips. cTrader support is in beta and can be enabled from your dashboard settings on request.',
  },
  {
    q: 'How fast are payouts?',
    a: 'Payout requests are reviewed within 24 hours and paid out every 14 days via bank transfer, Wise or crypto (USDT). The minimum payout is $50.',
  },
  {
    q: 'Is there a time limit on evaluations?',
    a: 'No. Sprint Path and Dual Path evaluations never expire. Take a week or take six months — only the risk limits matter.',
  },
  {
    q: 'What happens if I break a rule?',
    a: 'Risk breaches (daily loss or maximum drawdown) close the account, and you can start a new challenge at any time. Soft-rule questions are always reviewed by a human before any action is taken.',
  },
  {
    q: 'Can I scale my account?',
    a: 'Yes. Funded traders who finish two consecutive payout periods in profit scale up 25% per period, up to $2,000,000 in total funding, with the profit split rising to 95%.',
  },
];

// Launch promotion applied automatically at (simulated) checkout.
const PROMO = { code: 'LAUNCH25', pct: 25 };

function money(n) {
  return '$' + Number(n).toLocaleString('en-US');
}

function money2(n) {
  return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

module.exports = { SIZES, PROGRAMS, RULES, TOP_PAYOUTS, FAQS, PROMO, money, money2 };
