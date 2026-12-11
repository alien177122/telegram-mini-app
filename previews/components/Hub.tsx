import {CARDS, VARIANTS, VISION_FILES, VISION_IDEAS, type CardDef} from '../data/cards';

/** Хаб: шапка, табличка-выбор превью, сетка карточек. */

export function HubHeader({title}: {title: string}) {
  return (
    <h1 className="pv-hero__title">
      {title}
      <span className="pv-hero__dot">.</span>
    </h1>
  );
}

/** Табличка-выбор превью (переключатель «превью» сверху хаба). */
export function PreviewPicker({onOpen}: {onOpen: (card: CardDef) => void}) {
  return (
    <nav className="pv-picker" aria-label="Выбор превью">
      <div className="pv-picker__head" aria-hidden="true">
        <span>№</span>
        <span>Превью</span>
        <span>Статус</span>
      </div>
      {CARDS.map(card => (
        <button key={card.id} type="button" className="pv-picker__row" onClick={() => onOpen(card)}>
          <span className="pv-picker__num">0{card.num}</span>
          <span className="pv-picker__name">{card.title}</span>
          <span className="pv-picker__go" aria-hidden="true">
            →
          </span>
        </button>
      ))}
    </nav>
  );
}

function CardImpactInline({card}: {card: CardDef}) {
  return (
    <dl className="pv-card__impact">
      <div className="pv-card__impactrow">
        <dt>Изменится</dt>
        <dd>{card.impact.changes[0]}</dd>
      </div>
      <div className="pv-card__impactrow">
        <dt>Уйдёт</dt>
        <dd>{card.impact.leaves[0]}</dd>
      </div>
      <div className="pv-card__impactrow">
        <dt>Риски</dt>
        <dd>{card.impact.risks[0]}</dd>
      </div>
    </dl>
  );
}

export function CardTile({card, onOpen}: {card: CardDef; onOpen: (card: CardDef) => void}) {
  return (
    <button type="button" className="pv-card" onClick={() => onOpen(card)}>
      <span className="pv-card__num">0{card.num}</span>
      <span className="pv-card__title">{card.title}</span>
      <span className="pv-card__tagline">{card.tagline}</span>
      <CardImpactInline card={card} />
      <span className="pv-card__open">
        Открыть превью <span aria-hidden="true">→</span>
      </span>
    </button>
  );
}

/** Живые прототипы калькулятора: три варианта, статические страницы. */
export function VariantLinks() {
  return (
    <div className="pv-variants">
      <h2 className="pv-section__title">Живые прототипы калькулятора</h2>
      <p className="pv-variants__sub">
        Расчёты — из packages/shared (через алиас), тема следует за хабом. Сравнение — в
        <code> previews/variants/compare.md</code>.
      </p>
      {VARIANTS.map(v => (
        <a key={v.href} className="pv-variant" href={v.href}>
          <span className="pv-variant__title">{v.title}</span>
          <span className="pv-variant__desc">{v.desc}</span>
          <span className="pv-variant__open" aria-hidden="true">
            →
          </span>
        </a>
      ))}
    </div>
  );
}

/** Секция карточки «Видение»: топ-10 идей и ссылки на планы. */
export function VisionExtras() {
  return (
    <div className="pv-vision">
      <h2 className="pv-section__title">Топ-10 идей</h2>
      <ol className="pv-vision__ideas">
        {VISION_IDEAS.map(idea => (
          <li key={idea.title}>
            <span className="pv-vision__ideatitle">{idea.title}</span>
            <span className="pv-vision__ideameta">
              {idea.phase} · {idea.impact}
            </span>
          </li>
        ))}
      </ol>
      <h2 className="pv-section__title">Файлы планов</h2>
      <ul className="pv-vision__files">
        {VISION_FILES.map(file => (
          <li key={file.path}>
            <code>docs/vision-2026-11/plans/{file.path}</code>
            <span>{file.note}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
