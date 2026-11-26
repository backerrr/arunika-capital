// Arunika Capital — small client-side helpers (no build step).

// --- Landing: program size chips switch the fee ---
document.querySelectorAll('.prog-card[data-fees]').forEach(card => {
  const fees = JSON.parse(card.dataset.fees);
  const feeEl = card.querySelector('[data-fee]');
  card.querySelectorAll('.chip').forEach(chip => {
    chip.addEventListener('click', () => {
      card.querySelectorAll('.chip').forEach(c => c.classList.remove('on'));
      chip.classList.add('on');
      if (feeEl) feeEl.textContent = '$' + Number(fees[chip.dataset.size]).toLocaleString('en-US');
    });
  });
});

// --- Landing: payout calculator ---
const calcProgram = document.getElementById('calc-program');
const calcSize = document.getElementById('calc-size');
const calcPct = document.getElementById('calc-pct');
const calcPctLabel = document.getElementById('calc-pct-label');
const calcResult = document.getElementById('calc-result');
function runCalc() {
  if (!calcProgram || !calcSize || !calcPct) return;
  const split = Number(calcProgram.selectedOptions[0].dataset.split || 85);
  const size = Number(calcSize.value);
  const pct = Number(calcPct.value);
  if (calcPctLabel) calcPctLabel.textContent = pct + '%';
  const payout = size * (pct / 100) * (split / 100);
  if (calcResult) calcResult.textContent = '$' + payout.toLocaleString('en-US', { maximumFractionDigits: 0 });
}
[calcProgram, calcSize, calcPct].forEach(el => el && el.addEventListener('input', runCalc));
runCalc();

// --- Dashboard: order summary for the challenge purchase flow ---
const PROMO_PCT = 25;
const sumEls = {
  program: document.getElementById('sum-program'),
  size: document.getElementById('sum-size'),
  fee: document.getElementById('sum-fee'),
  discount: document.getElementById('sum-discount'),
  total: document.getElementById('sum-total'),
};
function fmt(n) { return '$' + Number(n).toLocaleString('en-US'); }
function updateSummary() {
  if (!sumEls.program) return;
  const radio = document.querySelector('input[name="program"]:checked');
  if (!radio) return;
  const select = document.querySelector(`select[name="size_${radio.value}"]`);
  if (!select) return;
  const opt = select.selectedOptions[0];
  const fee = Number(opt.dataset.fee);
  const total = Math.round(fee * (100 - PROMO_PCT) / 100);
  sumEls.program.textContent = radio.dataset.name;
  sumEls.size.textContent = fmt(Number(opt.value));
  sumEls.fee.textContent = fmt(fee);
  sumEls.discount.textContent = '−' + fmt(fee - total);
  sumEls.total.textContent = fmt(total);
}
document.querySelectorAll('input[name="program"]').forEach(r => r.addEventListener('change', updateSummary));
document.querySelectorAll('select[name^="size_"]').forEach(s => s.addEventListener('change', updateSummary));
updateSummary();
