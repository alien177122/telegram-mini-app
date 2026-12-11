import type {CardDef} from '../data/cards';
import {Mockup} from './Mockups';
import {MuscleMap} from './MuscleMap';
import {LecturesPlayer} from './LecturesPlayer';

/** Страница превью: что это/зачем → макет → таблица «изменится/уйдёт/риски». */

function ImpactSection({
  title,
  items,
  tone,
}: {
  title: string;
  items: string[];
  tone: 'accent' | 'muted' | 'risk';
}) {
  return (
    <section className={`pv-impact pv-impact--${tone}`}>
      <h3 className="pv-impact__title">{title}</h3>
      <ul className="pv-impact__list">
        {items.map(item => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

export function PreviewPage({card, onBack}: {card: CardDef; onBack: () => void}) {
  return (
    <article className="pv-page">
      <div className="pv-page__num">0{card.num}</div>
      <h1 className="pv-page__title">{card.title}</h1>
      <p className="pv-page__tagline">{card.tagline}</p>

      <section className="pv-section">
        <h2 className="pv-section__title">Что это и зачем</h2>
        {card.intro.map(paragraph => (
          <p key={paragraph} className="pv-section__text">
            {paragraph}
          </p>
        ))}
      </section>

      <section className="pv-section">
        <h2 className="pv-section__title">Как будет выглядеть</h2>
        <Mockup id={card.mockup} />
      </section>

      {card.id === 'muscle-maps' && (
        <section className="pv-section">
          <h2 className="pv-section__title">Живой пример на данных</h2>
          <MuscleMap />
        </section>
      )}

      {card.id === 'lectures' && (
        <section className="pv-section">
          <h2 className="pv-section__title">Живой прототип плеера</h2>
          <LecturesPlayer />
        </section>
      )}

      <section className="pv-section" aria-label="Что изменится, что уйдёт, риски">
        <h2 className="pv-section__title">Что изменится · что уйдёт · риски</h2>
        <div className="pv-impact-grid">
          <ImpactSection title="Что изменится" items={card.impact.changes} tone="accent" />
          <ImpactSection title="Что уйдёт" items={card.impact.leaves} tone="muted" />
          <ImpactSection title="Риски" items={card.impact.risks} tone="risk" />
        </div>
      </section>

      <button type="button" className="pv-back" onClick={onBack}>
        ← К карточкам
      </button>
    </article>
  );
}
