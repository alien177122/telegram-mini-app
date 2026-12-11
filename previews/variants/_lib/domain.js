/**
 * Общая логика для превью-вариантов калькулятора.
 * Расчёты импортируются напрямую из packages/shared (через alias @training/shared
 * из vite.previews.config.ts) — никаких копий формул.
 */
import {calc1RM, calcWorkingWeight} from '@training/shared/utils/calc';
import {decomposePlates} from '@training/shared/utils/plates';
import {EXERCISES, SHORT_NAMES, WHEEL_ORDER, TRAINING_DAYS} from '@training/shared/data/exercises';
import {WEEK_SCHEDULE_V3, formatWeekScheme} from '@training/shared/program/v3/weekSchedule';
import {MUSCLE_CONTRIB, MUSCLE_META} from '@training/shared/data/muscles';

export {
  calc1RM,
  calcWorkingWeight,
  decomposePlates,
  EXERCISES,
  SHORT_NAMES,
  WHEEL_ORDER,
  TRAINING_DAYS,
  WEEK_SCHEDULE_V3,
  formatWeekScheme,
  MUSCLE_CONTRIB,
  MUSCLE_META,
};

/** Тема: ?theme=… > localStorage('app-theme') > dark. Параметр не сохраняется. */
export function initTheme() {
  const param = new URLSearchParams(location.search).get('theme');
  let theme = param === 'light' || param === 'dark' ? param : null;
  if (!theme) {
    try {
      const saved = localStorage.getItem('app-theme');
      if (saved === 'light' || saved === 'dark') theme = saved;
    } catch {
      /* приватный режим */
    }
  }
  const t = theme ?? 'dark';
  document.documentElement.setAttribute('data-theme', t);
  document.documentElement.style.colorScheme = t;
  return t;
}

/** RPE→RIR (правило приложения: RPE 10 = 0 RIR): эффективные повторы. */
export function effectiveReps(reps, rpe) {
  return reps + Math.max(0, 10 - rpe);
}

/** e1RM по правилу приложения (Epley-legacy из calc.ts) с поправкой на RPE. */
export function e1rm(weight, reps, rpe = 10) {
  if (!(weight > 0) || !(reps >= 1)) return 0;
  return calc1RM(weight, effectiveReps(reps, rpe), 'epley');
}

/** Рабочий вес недели: percent из WEEK_SCHEDULE_V3 (0.7 → 70). */
export function waveWeight(exKey, e1, programWeek) {
  const row = WEEK_SCHEDULE_V3.find(r => r.week === programWeek);
  const cfg = EXERCISES[exKey];
  if (!row || !cfg || row.percent === undefined || !(e1 > 0)) return null;
  return calcWorkingWeight(e1, row.percent * 100, cfg);
}

/** Волна недель from..to: [{week, scheme, pct, weight}] (тест-недели — weight null). */
export function wavePlan(exKey, e1, from = 5, to = 12) {
  const cfg = EXERCISES[exKey];
  const out = [];
  for (let w = from; w <= to; w++) {
    const row = WEEK_SCHEDULE_V3.find(r => r.week === w);
    if (!row || !cfg) continue;
    out.push({
      week: w,
      phase: row.phase,
      scheme: formatWeekScheme(row),
      pct: row.percent !== undefined ? Math.round(row.percent * 1000) / 10 : null,
      weight: waveWeight(exKey, e1, w),
      test: row.loadKind === 'test',
    });
  }
  return out;
}

/** Блины на сторону строкой: «20 · 10 · 2.5» или подсказка. */
export function platesLine(weight) {
  const r = decomposePlates(weight);
  if (!r.ok)
    return r.reason === 'below-bar'
      ? 'меньше грифа 20 кг'
      : `ближайший сборный: ${r.suggestion} кг`;
  if (r.perSide === 0) return 'пустой гриф 20 кг';
  return r.plates.join(' · ');
}

/** Топ-3 мышц упражнения по MUSCLE_CONTRIB: [{id,label,color,share}] */
export function muscleTop(exKey, n = 3) {
  const contrib = MUSCLE_CONTRIB[exKey];
  if (!contrib) return [];
  return Object.entries(contrib)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([id, share]) => ({
      id,
      share,
      label: MUSCLE_META[id]?.label ?? id,
      color: MUSCLE_META[id]?.color ?? 'var(--accent)',
    }));
}

/** Короткое имя упражнения. */
export function shortName(exKey) {
  return SHORT_NAMES[exKey] ?? EXERCISES[exKey]?.name ?? exKey;
}

export const fmtKg = v => (v == null ? '—' : `${Math.round(v * 10) / 10} кг`);
export const fmtNum = v => (v == null ? '—' : String(Math.round(v * 10) / 10));

/**
 * Демо-результаты тестов (реалистичные; в приложении приходят из журнала/БД).
 * pullUp: weight = доп. вес на поясе, тело 75 кг.
 */
export const DEMO_TESTS = {
  bench: {weight: 85, reps: 6},
  squat: {weight: 120, reps: 5},
  gluteBridge: {weight: 100, reps: 8},
  legPress: {weight: 180, reps: 8},
  row: {weight: 80, reps: 6},
  pullUp: {weight: 15, reps: 6, bodyWeight: 75},
  ohp: {weight: 50, reps: 6},
  curl: {weight: 40, reps: 8},
  dbPress: {weight: 30, reps: 8},
  lateralRaise: {weight: 12, reps: 10},
  legExt: {weight: 70, reps: 8},
  legCurl: {weight: 55, reps: 8},
};

/** Полный вес подхода для упражнения (с телом для подтягиваний). */
export function testLoad(exKey, test = DEMO_TESTS[exKey]) {
  if (!test) return 0;
  return test.weight + (test.bodyWeight ?? 0);
}
