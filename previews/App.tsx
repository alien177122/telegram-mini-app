import {useCallback, useEffect, useState} from 'react';
import {CARDS, type CardDef} from './data/cards';
import {CardTile, HubHeader, PreviewPicker, VariantLinks, VisionExtras} from './components/Hub';
import {PreviewPage} from './components/PreviewPage';
import {ThemeToggle} from './components/ThemeToggle';

/** Роут: '#/' — хаб, '#/c/<id>' — страница превью. */
function readRoute(): string | null {
  const match = window.location.hash.match(/^#\/c\/([\w-]+)/);
  return match ? match[1] : null;
}

export default function PreviewsApp() {
  const [activeId, setActiveId] = useState<string | null>(readRoute);

  useEffect(() => {
    const onHash = () => {
      setActiveId(readRoute());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const open = useCallback((card: CardDef) => {
    window.location.hash = `#/c/${card.id}`;
  }, []);

  const back = useCallback(() => {
    window.location.hash = '#/';
  }, []);

  const active = activeId ? CARDS.find(card => card.id === activeId) : undefined;

  return (
    <div className="pv">
      <header className="pv-header">
        <button
          type="button"
          className={`pv-header__back${active ? '' : ' pv-header__back--hidden'}`}
          onClick={back}
          aria-label="К хабу"
          tabIndex={active ? 0 : -1}>
          ←
        </button>
        <span className="pv-header__title">{active ? 'Превью' : 'Превью-хаб · Журнал Сплит'}</span>
        <ThemeToggle />
      </header>

      {active ? (
        <PreviewPage card={active} onBack={back} />
      ) : (
        <main className="pv-main">
          <div className="pv-hero">
            <p className="pv-hero__kicker">Журнал Сплит · концепты 2026-11</p>
            <HubHeader title="Что будет дальше" />
            <p className="pv-hero__sub">
              Превью будущих изменений: карточки-концепты, ничего не меняет основное приложение.
            </p>
          </div>

          <PreviewPicker onOpen={open} />

          <div className="pv-grid">
            {CARDS.map(card => (
              <CardTile key={card.id} card={card} onOpen={open} />
            ))}
          </div>

          <VariantLinks />

          <div className="pv-visionwrap">
            <VisionExtras />
          </div>

          <footer className="pv-footer">
            Превью-хаб — дев-приложение (порт 5175). Основное приложение и его код не затрагиваются.
          </footer>
        </main>
      )}
    </div>
  );
}
