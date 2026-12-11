// Вариант A «Минимум»: один экран, 6 активных элементов, расчёт живой.
import {
  EXERCISES,
  WEEK_SCHEDULE_V3,
  WHEEL_ORDER,
  DEMO_TESTS,
  e1rm,
  fmtNum,
  initTheme,
  platesLine,
  shortName,
  wavePlan,
  waveWeight,
} from '../_lib/domain.js';

initTheme();

const state = {ex: 'bench', rpe: 8, week: 5};
const $ = id => document.getElementById(id);
const isBodyweight = key => Boolean(EXERCISES[key]?.usesBodyWeight);

// — Упражнения: 12 стандартных (WHEEL_ORDER из shared)
$('exChips').innerHTML = WHEEL_ORDER.map(
  key =>
    `<button class="chip" data-ex="${key}" aria-pressed="${key === state.ex}">${shortName(key)}</button>`,
).join('');

// — RPE 7–10 (правило приложения: RPE 10 = 0 RIR)
$('rpeChips').innerHTML = [7, 8, 9, 10]
  .map(v => `<button class="chip" data-rpe="${v}" aria-pressed="${v === state.rpe}">${v}</button>`)
  .join('');

// — Недели волны 5–8 (мезоцикл 1, program v3)
$('weekChips').innerHTML = [5, 6, 7, 8]
  .map(
    w =>
      `<button class="chip" data-week="${w}" aria-pressed="${w === state.week}">нед ${w}</button>`,
  )
  .join('');

function bindChips(container, attr, key) {
  container.addEventListener('click', event => {
    const chip = event.target.closest(`[data-${attr}]`);
    if (!chip) return;
    const raw = chip.dataset[attr];
    state[key] = raw === String(+raw) ? +raw : raw;
    container
      .querySelectorAll('.chip')
      .forEach(c => c.setAttribute('aria-pressed', String(c === chip)));
    render();
  });
}
bindChips($('exChips'), 'ex', 'ex');
bindChips($('rpeChips'), 'rpe', 'rpe');
bindChips($('weekChips'), 'week', 'week');

// Демо-предзаполнение из «последнего теста» (в приложении приходит из журнала)
$('weight').value = String(DEMO_TESTS.bench.weight);
$('reps').value = String(DEMO_TESTS.bench.reps);

/** Подтягивания: рабочий «доп. вес» = e1RM×% − тело (75, демо), пол к шагу. */
function beltWeight(key, oneRM, week) {
  const row = WEEK_SCHEDULE_V3.find(r => r.week === week);
  if (!row || row.percent === undefined) return null;
  const add = oneRM * row.percent - (DEMO_TESTS[key]?.bodyWeight ?? 75);
  return add > 0 ? Math.floor(add / EXERCISES[key].step) * EXERCISES[key].step : 0;
}

function platesText(key, cfg, wk) {
  if (cfg.type === 'C') return 'гантели — без блинов';
  if (cfg.type === 'D') return 'тренажёр — по клеткам';
  if (isBodyweight(key)) return 'доп. вес на поясе';
  return platesLine(wk);
}

function render() {
  const key = state.ex;
  const cfg = EXERCISES[key];
  const weight = parseFloat($('weight').value);
  const reps = parseInt($('reps').value, 10);
  const oneRM = e1rm(weight, reps, state.rpe);

  if (!cfg || !(oneRM > 0)) {
    $('result').innerHTML =
      '<p class="footnote" style="margin-top:0">Введите вес и повторения — расчёт появится сразу.</p>';
    return;
  }

  // Для подтягиваний 1ПМ считается от полного веса (тело + доп.)
  const base1rm = isBodyweight(key)
    ? e1rm(weight + (DEMO_TESTS[key]?.bodyWeight ?? 75), reps, state.rpe)
    : oneRM;
  const wk = isBodyweight(key)
    ? beltWeight(key, base1rm, state.week)
    : waveWeight(key, base1rm, state.week);
  const wave = wavePlan(key, base1rm, 5, 8)
    .map(r => `${r.pct}%${r.test ? ' тест' : ''}`)
    .join(' · ');

  $('result').innerHTML = `
    <span class="label">1ПМ</span>
    <div class="big">${fmtNum(base1rm)}<small> кг</small></div>
    <dl>
      <dt>Рабочий вес, нед ${state.week}</dt>
      <dd>${fmtNum(wk)} кг</dd>
      <dt>Блины на сторону</dt>
      <dd>${platesText(key, cfg, wk)}</dd>
    </dl>
    <p class="footnote">Волна нед 5–8: ${wave}. RPE ${state.rpe} = запас ${10 - state.rpe} повт.${
      isBodyweight(key) ? ' Вес тела 75 кг (демо), ввод — доп. вес.' : ''
    }</p>`;
}

for (const id of ['weight', 'reps']) $(id).addEventListener('input', render);
render();
