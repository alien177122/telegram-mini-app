import {lazy, Suspense, useEffect} from 'react';
import {useURLState, navigateSearch} from '../hooks/useURLState';
import {TabPanelFallback} from '../components/app/TabPanelFallback';
import '../styles/tabs/split-tab.css';
import '../styles/components/training/training-nav.css';
import type {ProgramSettings, UserData} from '../types';
import type {CalculatorTabProps} from './CalculatorTab';
import {TrainingPageHeader} from '../components/training/hub/TrainingPageHeader';

const TrainingTabContainer = lazy(() => import('../components/app/TrainingTabContainer'));
const SplitConstructorTab = lazy(() =>
  import('./SplitConstructorTab').then(module => ({default: module.SplitConstructorTab})),
);
const CalculatorTab = lazy(() =>
  import('./CalculatorTab').then(module => ({default: module.default})),
);
const StrengthBasePage = lazy(() =>
  import('../components/training/hub/StrengthBasePage').then(module => ({default: module.StrengthBasePage})),
);
const CalculationsPage = lazy(() =>
  import('../components/training/hub/CalculationsPage').then(module => ({default: module.CalculationsPage})),
);

type SplitView = 'program' | 'base' | 'calculations' | 'constructor' | 'breakdown';

function normalizeView(value: string | null): SplitView {
  if (value === 'base' || value === 'calculations' || value === 'constructor' || value === 'breakdown') {
    return value;
  }
  if (value === 'program') {
    return 'program';
  }
  // По умолчанию — тренировка дня (программа), а не конструктор.
  return 'program';
}

interface SplitTabProps {
  userData: UserData;
  token: string;
  setUserData: (value: UserData) => void;
  setTrainingUserData: (value: UserData | null) => void;
  onSaveError: (message: string) => void;
  onGoCalculator: () => void;
  programSubtitle?: string;
  programSettings: ProgramSettings;
  calculator: Omit<CalculatorTabProps, 'userData' | 'programSettings'>;
}

export function SplitTab({
  userData,
  token,
  setUserData,
  onSaveError,
  programSettings,
  calculator,
}: SplitTabProps) {
  const viewState = useURLState<SplitView>('view');
  const view = normalizeView(viewState.value);

  useEffect(() => {
    window.scrollTo({top: 0, behavior: 'instant' as ScrollBehavior});
  }, [view]);

  const go = (next: SplitView) => {
    navigateSearch({view: next === 'program' ? 'program' : next});
  };

  const headerConfig: Record<Exclude<SplitView, 'program'>, {title: string; backLabel: string; onBack: () => void}> = {
    base: {title: 'База силовых', backLabel: 'Назад', onBack: () => go('program')},
    calculations: {title: 'Расчёты', backLabel: 'Назад', onBack: () => go('program')},
    constructor: {title: 'Конструктор расчёта', backLabel: 'Назад', onBack: () => go('calculations')},
    breakdown: {title: 'Разбор', backLabel: 'Назад', onBack: () => go('program')},
  };
  const cfg = view === 'program' ? null : headerConfig[view];

  const calcProps = {...calculator, userData, programSettings};

  return (
    <div className="split-tab">
      {cfg ? (
        <TrainingPageHeader
          title={cfg.title}
          backLabel={cfg.backLabel}
          onBack={cfg.onBack}
          trailing={
            view === 'constructor' ? (
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => go('program')}>
                Тренировка дня
              </button>
            ) : undefined
          }
        />
      ) : null}

      {view === 'program' ? (
        <div className="split-tab__day-workout">
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => go('breakdown')}>
            Калькулятор 1ПМ
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => go('constructor')}>
            К сплиту
          </button>
        </div>
      ) : null}

      <div key={view} className="training-page-view training-page-view--forward">
        <Suspense fallback={<TabPanelFallback tab="split" />}>
          {view === 'program' ? (
            <div className="training-page">
              <TrainingTabContainer
                userData={userData}
                token={token}
                setUserData={setUserData as (value: UserData | null) => void}
              />
            </div>
          ) : view === 'base' ? (
            <StrengthBasePage
              userData={userData}
              setUserData={setUserData}
              token={token}
              onSaveError={onSaveError}
            />
          ) : view === 'calculations' ? (
            <CalculationsPage
              userData={userData}
              setUserData={setUserData}
              token={token}
              onSaveError={onSaveError}
              onOpenWorkout={() => go('program')}
              onOpenConstructor={() => go('constructor')}
            />
          ) : view === 'breakdown' ? (
            <CalculatorTab {...calcProps} />
          ) : (
            <SplitConstructorTab
              userData={userData}
              setUserData={setUserData}
              token={token}
              onSaveError={onSaveError}
              onGoProgram={() => go('program')}
            />
          )}
        </Suspense>
      </div>
    </div>
  );
}
