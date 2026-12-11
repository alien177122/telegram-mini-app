import {useMemo, useState} from 'react';
import type {SVGProps} from 'react';
import {MUSCLE_META, MUSCLE_ORDER} from '../../src/data/muscles';
import {MUSCLE_MAPS, MUSCLE_EXTRA_LABELS, sourceBadge} from '../data/muscleMaps';

/**
 * Мышечная карта нагрузки: переключатель упражнений, карта тела (SVG,
 * фронт/тыл) и горизонтальная бар-диаграмма стимула по мышцам.
 * Данные — docs/muscle-maps/muscle-maps.json.
 */

/** Зона мышцы в силуэте (viewBox 0 0 90 180). */
interface Zone {
  muscle: string;
  shape: 'rect' | 'ellipse';
  x: number;
  y: number;
  w?: number;
  h?: number;
  rx?: number;
  r?: number;
}

/** База силуэта (head/neck/torso/arms/legs) — одна и та же для фронта и тыла. */
const BODY_BASE: Zone[] = [
  {muscle: '', shape: 'ellipse', x: 45, y: 14, r: 9},
  {muscle: '', shape: 'rect', x: 41, y: 23, w: 8, h: 7, rx: 2},
  {muscle: '', shape: 'rect', x: 27, y: 29, w: 36, h: 52, rx: 8},
  {muscle: '', shape: 'rect', x: 14, y: 34, w: 9, h: 44, rx: 4.5},
  {muscle: '', shape: 'rect', x: 67, y: 34, w: 9, h: 44, rx: 4.5},
  {muscle: '', shape: 'ellipse', x: 18.5, y: 82, r: 4},
  {muscle: '', shape: 'ellipse', x: 71.5, y: 82, r: 4},
  {muscle: '', shape: 'rect', x: 30, y: 80, w: 30, h: 16, rx: 6},
  {muscle: '', shape: 'rect', x: 31, y: 96, w: 11, h: 52, rx: 5.5},
  {muscle: '', shape: 'rect', x: 48, y: 96, w: 11, h: 52, rx: 5.5},
  {muscle: '', shape: 'rect', x: 31, y: 150, w: 11, h: 8, rx: 3},
  {muscle: '', shape: 'rect', x: 48, y: 150, w: 11, h: 8, rx: 3},
];

/** Фронт: грудь, передние дельты, бицепс, квадрицепс, икры. */
const FRONT_ZONES: Zone[] = [
  {muscle: 'chest', shape: 'rect', x: 30, y: 36, w: 14, h: 15, rx: 4},
  {muscle: 'chest', shape: 'rect', x: 46, y: 36, w: 14, h: 15, rx: 4},
  {muscle: 'front_delt', shape: 'ellipse', x: 27, y: 37, r: 5.5},
  {muscle: 'front_delt', shape: 'ellipse', x: 63, y: 37, r: 5.5},
  {muscle: 'biceps', shape: 'rect', x: 15, y: 42, w: 7, h: 16, rx: 3.5},
  {muscle: 'biceps', shape: 'rect', x: 68, y: 42, w: 7, h: 16, rx: 3.5},
  {muscle: 'quads', shape: 'rect', x: 32, y: 98, w: 9, h: 28, rx: 4.5},
  {muscle: 'quads', shape: 'rect', x: 49, y: 98, w: 9, h: 28, rx: 4.5},
  {muscle: 'calves', shape: 'rect', x: 33, y: 128, w: 8, h: 18, rx: 4},
  {muscle: 'calves', shape: 'rect', x: 49, y: 128, w: 8, h: 18, rx: 4},
];

/** Тыл: трапеции, задняя дельта, широчайшие, трицепс, ягодичные, хамстринги, икры. */
const BACK_ZONES: Zone[] = [
  {muscle: 'traps', shape: 'rect', x: 33, y: 29, w: 24, h: 10, rx: 4},
  {muscle: 'rear_delt', shape: 'ellipse', x: 27, y: 37, r: 5.5},
  {muscle: 'rear_delt', shape: 'ellipse', x: 63, y: 37, r: 5.5},
  {muscle: 'lats', shape: 'rect', x: 29, y: 42, w: 13, h: 22, rx: 5},
  {muscle: 'lats', shape: 'rect', x: 48, y: 42, w: 13, h: 22, rx: 5},
  {muscle: 'triceps', shape: 'rect', x: 15, y: 42, w: 7, h: 18, rx: 3.5},
  {muscle: 'triceps', shape: 'rect', x: 68, y: 42, w: 7, h: 18, rx: 3.5},
  {muscle: 'glutes', shape: 'rect', x: 31, y: 82, w: 13, h: 14, rx: 5},
  {muscle: 'glutes', shape: 'rect', x: 46, y: 82, w: 13, h: 14, rx: 5},
  {muscle: 'hamstrings', shape: 'rect', x: 32, y: 98, w: 9, h: 28, rx: 4.5},
  {muscle: 'hamstrings', shape: 'rect', x: 49, y: 98, w: 9, h: 28, rx: 4.5},
  {muscle: 'calves', shape: 'rect', x: 33, y: 128, w: 8, h: 18, rx: 4},
  {muscle: 'calves', shape: 'rect', x: 49, y: 128, w: 8, h: 18, rx: 4},
];

function zoneNode(
  zone: Zone,
  props: SVGProps<SVGRectElement | SVGEllipseElement>,
  key: string,
) {
  if (zone.shape === 'ellipse') {
    return (
      <ellipse
        key={key}
        cx={zone.x}
        cy={zone.y}
        rx={zone.r}
        ry={(zone.r ?? 0) * 0.9}
        {...(props as SVGProps<SVGEllipseElement>)}
      />
    );
  }
  return (
    <rect
      key={key}
      x={zone.x}
      y={zone.y}
      width={zone.w}
      height={zone.h}
      rx={zone.rx}
      {...(props as SVGProps<SVGRectElement>)}
    />
  );
}

function Silhouette({
  label,
  zones,
  stimulus,
}: {
  label: string;
  zones: Zone[];
  stimulus: Record<string, number>;
}) {
  return (
    <figure className="pv-bodymap__figure">
      <svg
        viewBox="0 0 90 180"
        role="img"
        aria-label={`Силуэт ${label}: стимул мышц`}
        className="pv-bodymap__svg">
        {BODY_BASE.map((zone, index) =>
          zoneNode(
            zone,
            {fill: 'var(--surface-raised)', stroke: 'var(--border)', strokeWidth: 1},
            `${label}-base-${index}`,
          ),
        )}
        {zones.map(zone => {
          const value = stimulus[zone.muscle];
          const meta = MUSCLE_META[zone.muscle];
          if (!meta || value === undefined || value <= 0) return null;
          return zoneNode(
            zone,
            {
              fill: meta.color,
              opacity: 0.25 + 0.75 * (value / 100),
            },
            `${label}-${zone.muscle}-${zone.x}`,
          );
        })}
      </svg>
      <figcaption className="pv-bodymap__caption">{label}</figcaption>
    </figure>
  );
}

export function MuscleMap() {
  const exercises = MUSCLE_MAPS.exercises;
  const [activeId, setActiveId] = useState(exercises[0]?.id ?? '');
  const active = useMemo(
    () => exercises.find(exercise => exercise.id === activeId) ?? exercises[0],
    [exercises, activeId],
  );

  if (!active) return null;

  const rows = [
    ...MUSCLE_ORDER.filter(muscleId => active.stimulus[muscleId] !== undefined),
    ...Object.keys(active.stimulus).filter(muscleId => !MUSCLE_ORDER.includes(muscleId)),
  ].sort((a, b) => active.stimulus[b] - active.stimulus[a]);
  const badge = sourceBadge(active.sources);

  return (
    <div className="pv-mmap">
      <div className="pv-mmap__switch" role="tablist" aria-label="Упражнение">
        {exercises.map(exercise => (
          <button
            key={exercise.id}
            type="button"
            role="tab"
            aria-selected={exercise.id === active.id}
            className={`pv-mmap__chip${exercise.id === active.id ? ' pv-mmap__chip--on' : ''}`}
            onClick={() => setActiveId(exercise.id)}>
            {exercise.name}
          </button>
        ))}
      </div>

      <div className="pv-mmap__head">
        <h4 className="pv-mmap__name">{active.name}</h4>
        <span className={`pv-mmap__badge${badge === 'репо' ? ' pv-mmap__badge--repo' : ''}`}>
          {badge}
        </span>
      </div>
      <p className="pv-mmap__comment">{active.comment}</p>
      {active.anthropometrySensitive && (
        <p className="pv-mmap__anthro">
          Антропометрия ({MUSCLE_MAPS.anthropometry.label}): {MUSCLE_MAPS.anthropometry.note}
        </p>
      )}

      <div className="pv-bodymap">
        <Silhouette label="Фронт" zones={FRONT_ZONES} stimulus={active.stimulus} />
        <Silhouette label="Тыл" zones={BACK_ZONES} stimulus={active.stimulus} />
      </div>

      <div className="pv-bars" role="img" aria-label={`Стимул мышц: ${active.name}`}>
        {rows.map(muscleId => {
          const value = active.stimulus[muscleId];
          const meta = MUSCLE_META[muscleId];
          return (
            <div key={muscleId} className="pv-bars__row">
              <span className="pv-bars__label">{MUSCLE_EXTRA_LABELS[muscleId] ?? meta?.label ?? muscleId}</span>
              <span className="pv-bars__track">
                <span
                  className="pv-bars__fill"
                  style={{
                    width: `${Math.max(value, 2)}%`,
                    background: meta?.color ?? 'var(--accent)',
                  }}
                />
              </span>
              <span className="pv-bars__value u-num">{value}</span>
            </div>
          );
        })}
      </div>

      <p className="pv-mmap__scale">
        Шкала 0–100 — степень стимула мышцы в упражнении ({MUSCLE_MAPS.scale}).
      </p>
    </div>
  );
}
