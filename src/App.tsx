import { useEffect, useState } from 'react';
import { DEFAULT_QUIZ, RECIPES, STORE_ORDER, findRecipe } from './data/demo';
import { generateMenu } from './logic/generator';
import type { AccentId, MenuSlot, QuizState, StoreId, ThemeMode } from './types';
import { applyTheme, isAccent, isMode, readStoredTheme, saveTheme } from './theme';
import { RouletteScreen } from './screens/RouletteScreen';
import { QuizScreen } from './screens/QuizScreen';
import { GeneratingScreen } from './screens/GeneratingScreen';
import { ResultScreen } from './screens/ResultScreen';
import { RecipeScreen } from './screens/RecipeScreen';
import { SettingsSheet } from './screens/SettingsSheet';

type Screen = 'roulette' | 'quiz' | 'generating' | 'result' | 'recipe';
type ResultTab = 'menu' | 'shopping';

interface PreviewConfig {
  screen: string | null;
  step: number | null;
  tab: string | null;
  store: string | null;
  recipe: string | null;
  mode: string | null;
  accent: string | null;
  panel: string | null;
}

function readPreview(): PreviewConfig {
  const params = new URLSearchParams(window.location.search);
  const stepRaw = params.get('step');
  const stepNumber = stepRaw !== null ? Number(stepRaw) : null;
  return {
    screen: params.get('preview'),
    step: stepNumber !== null && Number.isFinite(stepNumber) ? stepNumber : null,
    tab: params.get('tab'),
    store: params.get('store'),
    recipe: params.get('recipe'),
    mode: params.get('mode'),
    accent: params.get('accent'),
    panel: params.get('panel'),
  };
}

const PREVIEW = readPreview();

function isStoreId(value: unknown): value is StoreId {
  return typeof value === 'string' && (STORE_ORDER as string[]).includes(value);
}

interface SavedWeek {
  quiz: QuizState;
  storeId: StoreId;
  menu: MenuSlot[];
  doneRecipeIds: string[];
  checkedItems: Record<string, boolean>;
  resultTab: ResultTab;
}

const WEEK_KEY = 'pn-week-v1';

function readSavedWeek(): SavedWeek | null {
  try {
    const raw = window.localStorage.getItem(WEEK_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as Partial<SavedWeek>;
    if (!data.quiz || !isStoreId(data.storeId) || !Array.isArray(data.menu) || data.menu.length === 0) return null;
    const menu = data.menu.filter(
      (slot): slot is MenuSlot =>
        Boolean(slot) &&
        typeof slot.recipeId === 'string' &&
        RECIPES.some((recipe) => recipe.id === slot.recipeId) &&
        typeof slot.dayId === 'string' &&
        typeof slot.meal === 'string',
    );
    if (menu.length === 0) return null;
    return {
      quiz: { ...DEFAULT_QUIZ, ...data.quiz },
      storeId: data.storeId,
      menu,
      doneRecipeIds: Array.isArray(data.doneRecipeIds) ? data.doneRecipeIds.filter((id) => typeof id === 'string') : [],
      checkedItems: data.checkedItems && typeof data.checkedItems === 'object' ? data.checkedItems : {},
      resultTab: data.resultTab === 'shopping' ? 'shopping' : 'menu',
    };
  } catch {
    return null;
  }
}

const SAVED_WEEK: SavedWeek | null = PREVIEW.screen ? null : readSavedWeek();

function getInitialScreen(): { screen: Screen; step: number } {
  switch (PREVIEW.screen) {
    case 'quiz':
    case 'budget':
      return {
        screen: 'quiz',
        step:
          PREVIEW.screen === 'budget'
            ? 8
            : Math.min(8, Math.max(0, (PREVIEW.step ?? 1) - 1)),
      };
    case 'generating':
      return { screen: 'generating', step: 0 };
    case 'result':
    case 'shopping':
      return { screen: 'result', step: 0 };
    case 'recipe':
      return { screen: 'recipe', step: 0 };
    default:
      return { screen: 'roulette', step: 0 };
  }
}

export default function App() {
  const stored = readStoredTheme();
  const [mode, setMode] = useState<ThemeMode>(isMode(PREVIEW.mode) ? PREVIEW.mode : stored.mode);
  const [accent, setAccent] = useState<AccentId>(
    isAccent(PREVIEW.accent) ? PREVIEW.accent : stored.accent,
  );

  const initial = SAVED_WEEK ? { screen: 'result' as Screen, step: 0 } : getInitialScreen();
  const previewStore: StoreId = isStoreId(PREVIEW.store) ? PREVIEW.store : 'magnit';
  const [screen, setScreen] = useState<Screen>(initial.screen);
  const [step, setStep] = useState(initial.step);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [quiz, setQuiz] = useState<QuizState>(SAVED_WEEK ? { ...SAVED_WEEK.quiz } : { ...DEFAULT_QUIZ });
  const [storeId, setStoreId] = useState<StoreId | null>(() => {
    if (isStoreId(PREVIEW.store)) return PREVIEW.store;
    if (SAVED_WEEK) return SAVED_WEEK.storeId;
    return initial.screen === 'roulette' ? null : 'magnit';
  });
  const [menu, setMenu] = useState<MenuSlot[]>(() => {
    if (SAVED_WEEK) return SAVED_WEEK.menu;
    if (PREVIEW.screen === 'result' || PREVIEW.screen === 'shopping' || PREVIEW.screen === 'recipe') {
      return generateMenu({ ...DEFAULT_QUIZ }, previewStore);
    }
    return [];
  });
  const [resultTab, setResultTab] = useState<ResultTab>(() => {
    if (PREVIEW.tab === 'shopping' || PREVIEW.screen === 'shopping') return 'shopping';
    return SAVED_WEEK?.resultTab ?? 'menu';
  });
  const [selectedRecipeId, setSelectedRecipeId] = useState<string>(
    PREVIEW.recipe && RECIPES.some((recipe) => recipe.id === PREVIEW.recipe)
      ? PREVIEW.recipe
      : 'syrniki',
  );
  const [doneRecipeIds, setDoneRecipeIds] = useState<string[]>(SAVED_WEEK?.doneRecipeIds ?? []);
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>(SAVED_WEEK?.checkedItems ?? {});
  const [settingsOpen, setSettingsOpen] = useState(PREVIEW.panel === 'settings');
  const [generatingHold, setGeneratingHold] = useState(PREVIEW.screen === 'generating');

  useEffect(() => {
    applyTheme(mode, accent);
  }, [mode, accent]);

  // Сохраняем готовую неделю на устройстве: после перезагрузки PWA открывается сразу на меню.
  useEffect(() => {
    if (PREVIEW.screen) return;
    if (screen !== 'result' && screen !== 'recipe') return;
    if (!storeId || menu.length === 0) return;
    try {
      const saved: SavedWeek = { quiz, storeId, menu, doneRecipeIds, checkedItems, resultTab };
      window.localStorage.setItem(WEEK_KEY, JSON.stringify(saved));
    } catch {
      /* localStorage может быть недоступен */
    }
  }, [screen, quiz, storeId, menu, doneRecipeIds, checkedItems, resultTab]);

  const scrollTop = () => window.scrollTo({ top: 0, behavior: 'auto' });

  const handleModeChange = (next: ThemeMode) => {
    setMode(next);
    saveTheme(next, accent);
  };

  const handleAccentChange = (next: AccentId) => {
    setAccent(next);
    saveTheme(mode, next);
  };

  const startPlanning = () => {
    if (!storeId) return;
    setStep(0);
    setDirection(1);
    setScreen('quiz');
    scrollTop();
  };

  const handleQuizChange = (patch: Partial<QuizState>) => {
    setQuiz((prev) => ({ ...prev, ...patch }));
  };

  const handleQuizBack = () => {
    if (step === 0) {
      setScreen('roulette');
      scrollTop();
      return;
    }
    setDirection(-1);
    setStep((prev) => Math.max(0, prev - 1));
    scrollTop();
  };

  const handleQuizNext = () => {
    setDirection(1);
    setStep((prev) => Math.min(8, prev + 1));
    scrollTop();
  };

  const finishQuiz = () => {
    const generated = generateMenu(quiz, storeId ?? 'magnit');
    setMenu(generated);
    setDoneRecipeIds([]);
    setCheckedItems({});
    setGeneratingHold(false);
    setScreen('generating');
    scrollTop();
  };

  const handleGeneratingDone = () => {
    setScreen('result');
    setResultTab('menu');
    scrollTop();
  };

  const openRecipe = (recipeId: string) => {
    setSelectedRecipeId(recipeId);
    setResultTab('menu');
    setScreen('recipe');
    scrollTop();
  };

  const closeRecipe = () => {
    setScreen('result');
    setResultTab('menu');
    scrollTop();
  };

  const toggleRecipeDone = (recipeId: string) => {
    setDoneRecipeIds((prev) =>
      prev.includes(recipeId) ? prev.filter((id) => id !== recipeId) : [...prev, recipeId],
    );
  };

  const toggleItem = (itemId: string) => {
    setCheckedItems((prev) => ({ ...prev, [itemId]: !prev[itemId] }));
  };

  const restart = () => {
    try {
      window.localStorage.removeItem(WEEK_KEY);
    } catch {
      /* игнорируем недоступное хранилище */
    }
    setQuiz({ ...DEFAULT_QUIZ });
    setMenu([]);
    setStoreId(null);
    setStep(0);
    setDirection(1);
    setResultTab('menu');
    setDoneRecipeIds([]);
    setCheckedItems({});
    setSelectedRecipeId('syrniki');
    setSettingsOpen(false);
    setScreen('roulette');
    scrollTop();
  };

  const openSettings = () => setSettingsOpen(true);

  const selectedRecipe = findRecipe(selectedRecipeId);
  const screenKey = screen === 'recipe' ? `recipe-${selectedRecipeId}` : screen;

  const renderScreen = () => {
    switch (screen) {
      case 'roulette':
        return (
          <RouletteScreen
            storeId={storeId}
            quiz={quiz}
            onSelectStore={setStoreId}
            onStart={startPlanning}
            onOpenSettings={openSettings}
          />
        );
      case 'quiz':
        return (
          <QuizScreen
            step={step}
            direction={direction}
            quiz={quiz}
            storeId={storeId ?? 'magnit'}
            onChange={handleQuizChange}
            onBack={handleQuizBack}
            onNext={handleQuizNext}
            onFinish={finishQuiz}
            onOpenSettings={openSettings}
          />
        );
      case 'generating':
        return (
          <GeneratingScreen
            storeId={storeId ?? 'magnit'}
            budget={quiz.budget}
            hold={generatingHold}
            onDone={handleGeneratingDone}
          />
        );
      case 'result':
        return (
          <ResultScreen
            quiz={quiz}
            menu={menu}
            storeId={storeId ?? 'magnit'}
            tab={resultTab}
            doneRecipeIds={doneRecipeIds}
            checkedItems={checkedItems}
            onTabChange={setResultTab}
            onOpenRecipe={openRecipe}
            onSelectStore={setStoreId}
            onToggleItem={toggleItem}
            onOpenSettings={openSettings}
          />
        );
      case 'recipe':
        return (
          <RecipeScreen
            recipeId={selectedRecipeId}
            storeId={storeId ?? 'magnit'}
            basePortions={Math.max(1, quiz.adults + Math.ceil(quiz.children / 2))}
            done={doneRecipeIds.includes(selectedRecipeId)}
            onBack={closeRecipe}
            onToggleDone={toggleRecipeDone}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="app-frame">
      <div className="app-bg" aria-hidden="true">
        <span className="blob blob--1" />
        <span className="blob blob--2" />
        <span className="blob blob--3" />
        <span className="blob blob--4" />
      </div>
      <div className="app-content">
        <div className={`screen-swap ${screen === 'recipe' ? 'screen-swap--flush' : ''}`} key={screenKey}>
          {renderScreen()}
        </div>
      </div>
      <SettingsSheet
        open={settingsOpen}
        mode={mode}
        accent={accent}
        onChangeMode={handleModeChange}
        onChangeAccent={handleAccentChange}
        onClose={() => setSettingsOpen(false)}
        onRestart={restart}
      />
      <span className="sr-only" aria-live="polite">{selectedRecipe.title}</span>
    </div>
  );
}
