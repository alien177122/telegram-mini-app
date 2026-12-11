// Вариант C «Дашборд-прогрессия»: график 1ПМ + план волны нед 5–12, тест-недели подсвечены.
import {
  WHEEL_ORDER,
  DEMO_TESTS,
  e1rm,
  fmtNum,
  initTheme,
  shortName,
  wavePlan,
} from '../_lib/domain.js';

initTheme();

const state = {ex: 'bench'};
const $ = id => document.getElementById(id);

$('exChips').innerHTML = WHEEL_ORDER.map(
  key =>
    `<button class="chip" data-ex="${key}" aria-pressed="${key === state.ex}">${shortName(key)}</button>`,
).join('');

$('exChips').addEventListener('click', event => {
  const chip = event.target.closest('[data-ex]');
  if (!chip) return;
  state.ex = chip.dataset.ex;
  $('exChips')
    .querySelectorAll('.chip')
    .forEach(c => c.setAttribute('aria-pressed', String(c === chip)));
  const demo = DEMO_TESTS[state.ex];
  $('weight').value = String(demo.weight);
  $('reps').value = String(demo.reps);
  render();
});

// Тест нед 4 (демо-предзаполнение); в приложении — последний результат теста
const demo0 = DEMO_TESTS.bench;
$('weight').value = String(demo0.weight);
$('reps').value = String(demo0.reps);

/** Прогноз 1ПМ на тест-неделях: 4 (ввод) → 8 → 12 (+3.3% за мезоцикл, демо). */
function trajectory(oneRM) {
  return [oneRM, oneRM * 1.033, oneRM * 1.033 * 1.032];
}

function chartSVG(current, previous) {
  const W = 358,
    H = 150,
    PAD_L = 6,
    PAD_R = 34,
    PAD_T = 18,
    PAD_B = 24;
  const weeks = [4, 8, 12];
  const all = [...current, ...previous];
  const min = Math.min(...all) * 0.96;
  const max = Math.max(...all) * 1.04;
  const x = i => PAD_L + (i * (W - PAD_L - PAD_R)) / (weeks.length - 1);
  const y = v => PAD_T + (1 - (v - min) / (max - min)) * (H - PAD_T - PAD_B);
  const pts = arr => arr.map((v, i) => `${x(i)},${y(v)}`).join(' ');
  const dot = (i, v, fill) =>
    `<circle cx="${x(i)}" cy="${y(v)}" r="4" fill="${fill}" stroke="var(--card)" stroke-width="2"/>`;
  const label = (i, v) =>
    `<text x="${x(i) + 8}" y="${y(v) - 8}" font-size="11" font-weight="700" fill="var(--accent-line)">${fmtNum(v)}</text>`;
  const weekLabel = (i, w, test) =>
    `<text x="${x(i)}" y="${H - 6}" font-size="10" font-weight="600" fill="${test ? 'var(--accent-line)' : 'var(--muted)'}" text-anchor="middle">нед ${w}${test ? ' ТЕСТ' : ''}</text>`;
  const tests = [false, true, true]; // нед 8 и 12 — тестовые
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="График 1ПМ">
    <polyline points="${pts(previous)}" fill="none" stroke="var(--muted)" stroke-width="2" stroke-dasharray="4 4"/>
    <polyline points="${pts(current)}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round"/>
    ${previous.map((v, i) => dot(i, v, 'var(--muted)')).join('')}
    ${current.map((v, i) => dot(i, v, 'var(--accent)')).join('')}
    ${current.map((v, i) => label(i, v)).join('')}
    ${weeks.map((w, i) => weekLabel(i, w, tests[i])).join('')}
  </svg>`;
}

function render() {
  const w = parseFloat($('weight').value);
  const r = parseInt($('reps').value, 10);
  const oneRM = e1rm(w, r, 10);

  if (!(oneRM > 0)) {
    $('delta').textContent = '';
    $('chartSvg').innerHTML = '<p class="footnote" style="margin:0">Введите тестовый подход.</p>';
    $('plan').innerHTML = '';
    return;
  }

  const current = trajectory(oneRM);
  const previous = trajectory(oneRM * 0.93);
  $('delta').textContent = `+${fmtNum(current[0] - previous[0])} кг к прошлому`;
  $('chartSvg').innerHTML = chartSVG(current, previous);

  const plan = wavePlan(state.ex, oneRM, 5, 12);
  $('plan').innerHTML = plan
    .map(
      row => `<div class="p-row${row.test ? ' test' : ''}">
        <span class="wk">нед ${row.week}</span>
        <span class="sc">${row.scheme}${row.test ? ' <span class="tag">ТЕСТ</span>' : ''}</span>
        <span class="kg">${row.test ? `цель ${fmtNum(row.weight)} кг` : row.weight == null ? 'по 12/10ПМ' : `${fmtNum(row.weight)} кг`}</span>
      </div>`,
    )
    .join('');
}

for (const id of ['weight', 'reps']) $(id).addEventListener('input', render);
render();
