// Вариант B «Сплит-центричный»: экран = день сплита, тап по упражнению → расчёт + карта стимула.
import {
  EXERCISES,
  MUSCLE_META,
  TRAINING_DAYS,
  DEMO_TESTS,
  e1rm,
  fmtNum,
  initTheme,
  muscleTop,
  shortName,
  wavePlan,
  waveWeight,
} from '../_lib/domain.js';

initTheme();

/** Механика стимула (краткие инженерные пометки; полные карты — docs/muscle-maps, готовятся). */
const NOTES = {
  bench: 'Грудь под нагрузкой всей амплитудой; трицепс ассистирует.',
  legPress: 'Квадрицепс главный; ягодичные работают в растянутой позиции.',
  legExt: 'Изолирующая: только квадрицепс.',
  curl: 'Изолирующая: бицепс.',
  lateralRaise: 'Изолирующая: средняя дельта.',
  squat: 'Квадрицепс + ягодичные; глубина задаёт долю ягодичных.',
  dbPress: 'Грудь в растяжении внизу; трицепс ассистирует.',
  pullUp: 'Широчайшие главные; бицепс ассистирует. Вес тела 75 кг (демо), ввод — доп. вес.',
  ohp: 'Передняя дельта главная; трицепс ассистирует.',
  row: 'Широчайшие + трапеции; бицепс ассистирует.',
  gluteBridge: 'Ягодичные главные в сокращении; бицепс бедра ассистирует.',
  legCurl: 'Изолирующая: бицепс бедра.',
};

const state = {day: 0, open: null};
const $ = id => document.getElementById(id);
const isBodyweight = key => Boolean(EXERCISES[key]?.usesBodyWeight);

/** Живые мышечные карты: docs/muscle-maps/muscle-maps.json → ключ shared → запись. */
const MAP_ID = {
  bench: 'bench-press',
  squat: 'squat',
  gluteBridge: 'glute-bridge',
  legPress: 'leg-press-high-foot',
  row: 'barbell-row',
  ohp: 'ohp',
  curl: 'standing-curl',
  dbPress: 'db-press',
  lateralRaise: 'lateral-raise',
  pullUp: 'pull-up',
  legCurl: 'leg-curl',
  legExt: 'leg-extension',
};
let MAPS = null; // Record<exKey, запись JSON>; пока null — fallback на muscleTop из shared
const EXTRA_LABELS = { adductors: 'Приводящие' };
const srcLabel = src =>
  src.startsWith('repo') ? 'репо'
  : src.startsWith('research') ? 'исследование'
  : src.startsWith('conspect') ? 'конспект'
  : src.startsWith('anthropometry') ? 'антропометрия'
  : 'оценка';
fetch('/docs/muscle-maps/muscle-maps.json')
  .then(r => r.json())
  .then(j => {
    MAPS = {};
    for (const [key, id] of Object.entries(MAP_ID)) {
      const rec = j.exercises.find(e => e.id === id);
      if (rec) MAPS[key] = rec;
    }
    document.querySelectorAll('.row').forEach(rowEl => {
      const mapEl = rowEl.querySelector('.map-info');
      if (mapEl) mapEl.outerHTML = mapHTML(rowEl.dataset.key);
    });
  })
  .catch(() => {}); // нет файла/офлайн — остаются карты из shared

// — Дни сплита (реальные TRAINING_DAYS из shared)
$('dayChips').innerHTML = TRAINING_DAYS.map(
  (d, i) =>
    `<button class="chip" data-day="${i}" aria-pressed="${i === 0}"><span class="day-name">День ${d.dayNumber} · ${d.name}</span></button>`,
).join('');

$('dayChips').addEventListener('click', event => {
  const chip = event.target.closest('[data-day]');
  if (!chip) return;
  state.day = +chip.dataset.day;
  state.open = null;
  $('dayChips')
    .querySelectorAll('.chip')
    .forEach(c => c.setAttribute('aria-pressed', String(c === chip)));
  renderRows();
});

function week5(exKey, test) {
  const full = test.weight + (test.bodyWeight ?? 0);
  const oneRM = e1rm(full, test.reps, 10);
  const wk = isBodyweight(exKey)
    ? Math.max(
        0,
        Math.floor((oneRM * 0.7 - (test.bodyWeight ?? 0)) / EXERCISES[exKey].step) *
          EXERCISES[exKey].step,
      )
    : waveWeight(exKey, oneRM, 5);
  return {oneRM, wk};
}

function mapHTML(exKey) {
  const rec = MAPS && MAPS[exKey];
  let bars;
  let badge = '';
  if (rec) {
    bars = Object.entries(rec.stimulus)
      .map(([muscleId, val]) => {
        const m = MUSCLE_META[muscleId];
        return `<div class="bar-row">
          <span>${EXTRA_LABELS[muscleId] ?? MUSCLE_META[muscleId]?.label ?? muscleId}</span>
          <div class="bar-track"><div class="bar-fill" style="width:${val}%;background:${m?.color ?? 'var(--accent)'}"></div></div>
          <span class="pct" title="из 100, у целевой мышцы 100">${val}</span>
        </div>`;
      })
      .join('');
    badge = rec.sources.map(srcLabel).join(' · ');
  } else {
    bars = muscleTop(exKey)
      .map(
        m => `<div class="bar-row">
          <span>${m.label}</span>
          <div class="bar-track"><div class="bar-fill" style="width:${Math.round(m.share * 100)}%;background:${m.color}"></div></div>
          <span class="pct">${Math.round(m.share * 100)}%</span>
        </div>`,
      )
      .join('');
    badge = 'репо (доля объёма дня)';
  }
  return `<div class="map map-info">${bars}<p class="note map-src">источник: ${badge}</p></div>`;
}

function renderRows() {
  const day = TRAINING_DAYS[state.day];
  $('rows').innerHTML = day.exerciseKeys
    .map(key => {
      const cfg = EXERCISES[key];
      const test = DEMO_TESTS[key];
      const {wk} = test ? week5(key, test) : {wk: null};
      const dot = MUSCLE_META[cfg.primaryMuscle]?.color ?? 'var(--accent)';
      return `<div class="row" data-key="${key}">
        <button class="row-btn" aria-expanded="false">
          <span class="dot" style="background:${dot}"></span>
          <span class="name">${shortName(key)}</span>
          <span class="val">${fmtNum(wk)}</span>
        </button>
        <div class="panel">
          <div class="field-row">
            <div class="field">
              <input data-w inputmode="decimal" value="${test?.weight ?? ''}" aria-label="Вес, кг" />
              <span class="unit">кг</span>
            </div>
            <div class="field">
              <input data-r inputmode="numeric" value="${test?.reps ?? ''}" aria-label="Повторения" />
              <span class="unit">повт</span>
            </div>
          </div>
          <div class="map" data-result aria-live="polite"></div>
          ${mapHTML(key)}
          <p class="note">${NOTES[key] ?? ''}</p>
        </div>
      </div>`;
    })
    .join('');
}

function rowCalc(rowEl) {
  const key = rowEl.dataset.key;
  const cfg = EXERCISES[key];
  const w = parseFloat(rowEl.querySelector('[data-w]').value);
  const r = parseInt(rowEl.querySelector('[data-r]').value, 10);
  const out = rowEl.querySelector('[data-result]');
  if (!cfg || !(w > 0) || !(r >= 1)) {
    out.innerHTML = '<p class="footnote" style="margin:0">Введите тестовый подход (до отказа).</p>';
    return;
  }
  const body = isBodyweight(key) ? (DEMO_TESTS[key]?.bodyWeight ?? 75) : 0;
  const oneRM = e1rm(w + body, r, 10);
  const wk = isBodyweight(key)
    ? Math.max(0, Math.floor((oneRM * 0.7 - body) / cfg.step) * cfg.step)
    : waveWeight(key, oneRM, 5);
  const wave = wavePlan(key, oneRM, 5, 8)
    .map(rr => `${rr.pct}%${rr.test ? ' тест' : ''}`)
    .join(' · ');
  out.innerHTML = `<div class="bar-row" style="grid-template-columns:1fr auto">
      <span style="color:var(--text-secondary)">1ПМ → нед 5 (70%)</span>
      <span class="pct" style="color:var(--accent-line);font-size:15px;font-weight:800">${fmtNum(oneRM)} → ${fmtNum(wk)} кг</span>
    </div>
    <p class="footnote" style="margin-top:4px">Волна нед 5–8: ${wave}. Тест = отказ (RPE 10).</p>`;
}

$('rows').addEventListener('click', event => {
  const btn = event.target.closest('.row-btn');
  if (!btn) return;
  const rowEl = btn.closest('.row');
  const opening = !rowEl.classList.contains('expanded');
  $('rows')
    .querySelectorAll('.row.expanded')
    .forEach(r => {
      r.classList.remove('expanded');
      r.querySelector('.row-btn').setAttribute('aria-expanded', 'false');
    });
  if (opening) {
    rowEl.classList.add('expanded');
    btn.setAttribute('aria-expanded', 'true');
    rowCalc(rowEl);
    const mapEl = rowEl.querySelector('.map-info');
    if (mapEl) mapEl.outerHTML = mapHTML(rowEl.dataset.key);
  }
});

$('rows').addEventListener('input', event => {
  const rowEl = event.target.closest('.row.expanded');
  if (rowEl) rowCalc(rowEl);
});

renderRows();
