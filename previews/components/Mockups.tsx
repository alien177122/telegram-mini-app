import type {ComponentType} from 'react';

/** Макеты-иллюстрации карточек: статичные CSS-мокеты экранов (без логики). */

function MockFrame({children, ariaLabel}: {children: ReactNode; ariaLabel: string}) {
  return (
    <div className="pv-mock" role="img" aria-label={ariaLabel}>
      {children}
    </div>
  );
}

function MockNav({tabs, active, strike}: {tabs: string[]; active?: number; strike?: number}) {
  return (
    <div className="pv-mock__nav">
      {tabs.map((tab, index) => (
        <span
          key={tab}
          className={[
            'pv-mock__navtab',
            index === active ? 'pv-mock__navtab--on' : '',
            index === strike ? 'pv-mock__navtab--strike' : '',
          ]
            .filter(Boolean)
            .join(' ')}>
          {tab}
        </span>
      ))}
    </div>
  );
}

function MockRow({title, sub, tone}: {title: string; sub?: string; tone?: 'accent' | 'open'}) {
  return (
    <div className={`pv-mock__row${tone ? ` pv-mock__row--${tone}` : ''}`}>
      <span className="pv-mock__rowtitle">{title}</span>
      {sub && <span className="pv-mock__rowsub u-num">{sub}</span>}
    </div>
  );
}

/** «Калькулятор + Сплит слиты»: тап по упражнению → расчёт/прогрессия. */
function MergeMock() {
  return (
    <MockFrame ariaLabel="Макет: сплит, тап по упражнению открывает расчёт">
      <div className="pv-mock__h">Сплит · Среда</div>
      <MockRow title="Жим лёжа" sub="80 × 5" tone="accent" />
      <div className="pv-mock__panel">
        <div className="pv-mock__paneltitle">Расчёт · Жим лёжа</div>
        <div className="pv-mock__kv">
          <span>1ПМ</span>
          <span className="u-num">93.5</span>
        </div>
        <div className="pv-mock__kv">
          <span>Неделя 3 · RIR 2</span>
          <span className="u-num">80 × 5</span>
        </div>
        <div className="pv-mock__kv">
          <span>Волна</span>
          <span className="u-num">8 нед · 70→90%</span>
        </div>
      </div>
      <MockRow title="Тяга в наклоне" sub="62.5 × 6" />
      <MockRow title="Присед" sub="95 × 5" />
      <MockNav tabs={['Сплит', 'Тренировка', 'Теория', 'Журнал']} active={0} strike={0} />
    </MockFrame>
  );
}

/** «Минимальный вид»: одна страница — сплит + упражнения + прогрессия. */
function MinimalMock() {
  return (
    <MockFrame ariaLabel="Макет: одна страница — день, упражнения, прогрессия">
      <div className="pv-mock__h">Сегодня · Неделя 3 · RIR 2</div>
      <div className="pv-mock__card">
        <div className="pv-mock__rowtitle">Жим лёжа</div>
        <div className="pv-mock__kv">
          <span>Прогрессия</span>
          <span className="u-num">77.5 → 80 × 5</span>
        </div>
        <div className="pv-mock__dots">
          {[1, 2, 3, 4, 5].map(set => (
            <span key={set} className={`pv-mock__dot${set <= 2 ? ' pv-mock__dot--on' : ''}`} />
          ))}
        </div>
      </div>
      <div className="pv-mock__card">
        <div className="pv-mock__rowtitle">Тяга в наклоне</div>
        <div className="pv-mock__kv">
          <span>Прогрессия</span>
          <span className="u-num">60 → 62.5 × 6</span>
        </div>
        <div className="pv-mock__dots">
          {[1, 2, 3, 4, 5, 6].map(set => (
            <span key={set} className={`pv-mock__dot${set <= 1 ? ' pv-mock__dot--on' : ''}`} />
          ))}
        </div>
      </div>
      <div className="pv-mock__card">
        <div className="pv-mock__rowtitle">Присед</div>
        <div className="pv-mock__kv">
          <span>Прогрессия</span>
          <span className="u-num">92.5 → 95 × 5</span>
        </div>
      </div>
      <MockNav tabs={['Сегодня', 'Ещё']} active={0} />
    </MockFrame>
  );
}

/** «Мышечные карты»: статичный мини-пример (интерактив ниже на странице). */
function MusclesMock() {
  const bars: {label: string; w: number; c: string}[] = [
    {label: 'Ягодичные', w: 100, c: '#00e099'},
    {label: 'Бицепс бедра', w: 70, c: '#00b878'},
    {label: 'Квадрицепсы', w: 30, c: '#3affb8'},
  ];
  return (
    <MockFrame ariaLabel="Макет: карта стимула мышц упражнения">
      <div className="pv-mock__h">Становая с трэп-грифом</div>
      <div className="pv-mock__split">
        <div className="pv-mock__silhouette" />
        <div className="pv-mock__bars">
          {bars.map(bar => (
            <div key={bar.label} className="pv-mock__bar">
              <span className="pv-mock__barlabel">{bar.label}</span>
              <span className="pv-mock__bartrack">
                <span
                  className="pv-mock__barfill"
                  style={{width: `${bar.w}%`, background: bar.c}}
                />
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="pv-mock__hint">
        Интенсивные зоны — на карте тела · источники: репо / оценка
      </div>
    </MockFrame>
  );
}

/** «Стандартный сплит = вкладка Тренировка»: единый объект «программа». */
function SplitTrainingMock() {
  return (
    <MockFrame ariaLabel="Макет: вкладка Тренировка как единая программа">
      <div className="pv-mock__h">Тренировка</div>
      <div className="pv-mock__badge">Пресет: Стандартный сплит · 12 упражнений</div>
      <div className="pv-mock__weeks">
        {['1', '2', '3', '4', '5', '6', '7', '8'].map(week => (
          <span key={week} className={`pv-mock__week${week === '3' ? ' pv-mock__week--on' : ''}`}>
            {week}
          </span>
        ))}
      </div>
      <MockRow title="Пн · Верх" sub="✓" />
      <MockRow title="Ср · Низ" sub="сегодня" tone="accent" />
      <MockRow title="Пт · Верх" sub="—" />
      <div className="pv-mock__hint">Конструктор редактирует тот же объект</div>
    </MockFrame>
  );
}

/** «Картотека баз знаний»: поиск, темы, верификация. */
function KbMock() {
  return (
    <MockFrame ariaLabel="Макет: картотека баз знаний">
      <div className="pv-mock__h">Базы знаний</div>
      <div className="pv-mock__search">Поиск: «объём на группу»</div>
      <div className="pv-mock__chips">
        {['Yeti', 'Егоров', 'Алипов', 'Новые'].map(chip => (
          <span key={chip} className="pv-mock__chip">
            {chip}
          </span>
        ))}
      </div>
      <MockRow title="Объём: 4–6 подходов/нед на группу" sub="Yeti · проверено" />
      <MockRow title="Хеннеман: рекрутирование по утомлению" sub="Yeti · проверено" />
      <MockRow title="ЭМГ-доли по суставам" sub="Алипов · сырое" />
    </MockFrame>
  );
}

/** «Видение»: сводка + топ-идеи. */
function VisionMock() {
  return (
    <MockFrame ariaLabel="Макет: видение — вектор и топ-идеи">
      <div className="pv-mock__h pv-mock__h--big">Сильнее + здоровее</div>
      <div className="pv-mock__hint">сила → суставы/сосуды → долголетие</div>
      <div className="pv-mock__chips">
        {['1', '2', '3', '4', '5'].map(num => (
          <span key={num} className="pv-mock__chip pv-mock__chip--num">
            {num}
          </span>
        ))}
      </div>
      <div className="pv-mock__kv">
        <span>Северная звезда</span>
        <span>3 цикла подряд</span>
      </div>
      <div className="pv-mock__kv">
        <span>Метрика силы</span>
        <span className="u-num">e1RM / вес</span>
      </div>
    </MockFrame>
  );
}

/** «Лекции: маршрут и прогресс»: трек, статусы шагов, лекция с самопроверкой. */
function LecturesMock() {
  return (
    <MockFrame ariaLabel="Макет: маршрут обучения в Теории">
      <div className="pv-mock__h">Теория · Маршрут</div>
      <div className="pv-mock__badge">Трек: Основы → %ПМ + RPE</div>
      <MockRow title="1ПМ — точка отсчёта" sub="✓ прочитано" />
      <MockRow title="Формула Эпли" sub="✓ ответил верно" />
      <MockRow title="% планирует, RPE проверяет" sub="↻ повторить" tone="accent" />
      <MockRow title="Прогрессивная перегрузка" sub="— впереди" />
      <div className="pv-mock__hint">Статьи самоучителя A–O — те же шаги трека · прогресс в UserData</div>
    </MockFrame>
  );
}

const MOCKS: Record<string, ComponentType> = {
  vision: VisionMock,
  merge: MergeMock,
  minimal: MinimalMock,
  muscles: MusclesMock,
  'split-training': SplitTrainingMock,
  kb: KbMock,
  lectures: LecturesMock,
};

export function Mockup({id}: {id: string}) {
  const Mock = MOCKS[id];
  if (!Mock) return null;
  return <Mock />;
}
