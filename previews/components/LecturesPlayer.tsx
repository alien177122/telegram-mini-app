import {useState} from 'react';
import {
  type LectureCheckIn,
  type LectureLessonGroup,
  type LectureTopic,
  BASICS_LESSON_GROUPS,
  SPECS_LESSON_GROUPS,
} from '@training/shared/data/theory';
import {THEORY_CHAPTERS} from '../../src/data/theoryChapters';

/**
 * Живой прототип плеера лекций (этап L1 плана docs/lectures-copy-plan-2026-11-10).
 * 1 трек = ссылки на существующие id из shared (без копий текстов);
 * статусы «прочитано / ответил / повторить» — в памяти прототипа
 * (в приложении — LearningProgress в UserData с синком, этап L2).
 */

interface TrackStep {
  chapterId: string;
  chapterNum: string;
  chapterTitle: string;
  group: LectureLessonGroup;
  topic: LectureTopic;
  checkIn?: LectureCheckIn;
}

const chapterMeta = (id: string) => THEORY_CHAPTERS.find(chapter => chapter.id === id);

const buildTrack = (): TrackStep[] => {
  const basics = BASICS_LESSON_GROUPS.find(group => group.id === 'load-meter');
  const specs = SPECS_LESSON_GROUPS.find(group => group.id === 'two-scales');
  const steps: TrackStep[] = [];
  const basicsMeta = chapterMeta('basics');
  const specsMeta = chapterMeta('specs');
  const add = (
    meta: typeof basicsMeta,
    group?: LectureLessonGroup,
    topicId?: string,
  ) => {
    const topic = group?.topics.find(item => item.id === topicId);
    if (!meta || !group || !topic) return;
    steps.push({
      chapterId: meta.id,
      chapterNum: meta.num,
      chapterTitle: meta.title,
      group,
      topic,
      checkIn: group.checkIn,
    });
  };
  add(basicsMeta, basics, '1rm');
  add(basicsMeta, basics, 'epley');
  add(specsMeta, specs, 'plan-and-check');
  return steps;
};

const TRACK = buildTrack();
const FIRST_TRACK_ID = TRACK[0]?.topic.id ?? '';

/** Статус шага: ответил верно > повторить > прочитано > впереди. */
type StepStatus = 'ok' | 'retry' | 'read' | 'todo';

function stepStatus(
  trackIndex: number,
  activeIndex: number,
  reads: string[],
  checks: Record<string, 'ok' | 'retry'>,
): StepStatus {
  const step = TRACK[trackIndex];
  const check = checks[step.topic.id];
  if (check) return check;
  if (reads.includes(step.topic.id)) return 'read';
  return 'todo';
}

const STATUS_META: Record<StepStatus, {mark: string; label: string; css: string}> = {
  ok: {mark: '✓', label: 'ответил верно', css: 'pv-player__step--ok'},
  retry: {mark: '↻', label: 'повторить', css: 'pv-player__step--retry'},
  read: {mark: '●', label: 'прочитано', css: 'pv-player__step--read'},
  todo: {mark: '○', label: 'впереди', css: 'pv-player__step--todo'},
};

export function LecturesPlayer() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [reads, setReads] = useState<string[]>([FIRST_TRACK_ID]);
  const [checks, setChecks] = useState<Record<string, 'ok' | 'retry'>>({});
  const [answerText, setAnswerText] = useState('');
  const [revealed, setRevealed] = useState(false);

  const active = TRACK[activeIndex];
  if (!active) return null;
  const done = TRACK.filter((_, index) => stepStatus(index, activeIndex, reads, checks) === 'ok').length;

  const goTo = (index: number) => {
    if (index === activeIndex) return;
    const target = TRACK[index];
    setActiveIndex(index);
    setAnswerText('');
    setRevealed(false);
    setReads(current => (current.includes(target.topic.id) ? current : [...current, target.topic.id]));
  };

  const mark = (value: 'ok' | 'retry') => {
    setChecks(current => ({...current, [active.topic.id]: value}));
  };

  return (
    <div className="pv-player">
      <nav className="pv-player__track" aria-label="Маршрут обучения">
        {TRACK.map((step, index) => {
          const status = stepStatus(index, activeIndex, reads, checks);
          const meta = STATUS_META[status];
          return (
            <button
              key={step.topic.id}
              type="button"
              onClick={() => goTo(index)}
              className={`pv-player__step${index === activeIndex ? ' pv-player__step--on' : ''} ${meta.css}`}>
              <span className="pv-player__stepnum" aria-hidden="true">
                {step.chapterNum}.{status === 'ok' ? '✓' : index + 1}
              </span>
              <span className="pv-player__steptitle">{step.topic.title}</span>
              <span className="pv-player__stepstate" aria-hidden="true">
                {meta.mark}
              </span>
            </button>
          );
        })}
      </nav>

      <article className="pv-player__lecture">
        <p className="pv-player__kicker">
          {active.chapterNum} · {active.chapterTitle} · группа «{active.group.title}»
        </p>
        <h3 className="pv-player__title">{active.topic.title}</h3>

        {active.topic.lecture.map(paragraph => (
          <p key={paragraph.slice(0, 40)} className="pv-player__para">
            {paragraph}
          </p>
        ))}

        <details className="pv-player__details">
          <summary>Определение</summary>
          <p className="pv-player__para">{active.topic.definition}</p>
        </details>

        {active.topic.pattern && <p className="pv-player__pattern">{active.topic.pattern}</p>}

        {active.topic.caseStudy && (
          <details className="pv-player__details">
            <summary>Кейс: {active.topic.caseStudy.title}</summary>
            <p className="pv-player__para">{active.topic.caseStudy.body}</p>
          </details>
        )}

        {active.checkIn && (
          <section className="pv-player__checkin" aria-label="Самопроверка">
            <p className="pv-player__question">{active.checkIn.question}</p>
            <textarea
              className="pv-player__answer"
              value={answerText}
              onChange={event => {
                setAnswerText(event.target.value);
              }}
              rows={2}
              placeholder="Свой ответ своими словами…"
            />
            <div className="pv-player__actions">
              <button type="button" className="pv-player__btn" onClick={() => mark('ok')}>
                Ответил своими словами
              </button>
              <button type="button" className="pv-player__btn" onClick={() => mark('retry')}>
                Повторить тему
              </button>
              <button
                type="button"
                className="pv-player__btn pv-player__btn--ghost"
                onClick={() => {
                  setRevealed(true);
                }}>
                {revealed ? 'Эталон раскрыт' : 'Показать эталон'}
              </button>
            </div>
            {revealed && <p className="pv-player__reveal">{active.checkIn.answer}</p>}
            {checks[active.topic.id] && (
              <p className="pv-player__verdict">
                Отмечено: {checks[active.topic.id] === 'ok' ? '✓ ответил верно' : '↻ повторить позже'} —
                в приложении это уйдёт в UserData с синком.
              </p>
            )}
          </section>
        )}

        <div className="pv-player__nav">
          <button
            type="button"
            className="pv-player__btn pv-player__btn--next"
            disabled={activeIndex >= TRACK.length - 1}
            onClick={() => goTo(activeIndex + 1)}>
            Следующая тема →
          </button>
          <span className="pv-player__progress">
            {done} из {TRACK.length} отвечено · {TRACK.length - done} осталось
          </span>
        </div>
      </article>

      <p className="pv-player__hint">
        Прототип этапа L1: данные — packages/shared (без копий), статусы в памяти страницы.
        Трек «Основы → %ПМ + RPE» от learning-path.
      </p>
    </div>
  );
}
