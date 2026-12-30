import { useState, type ComponentType } from 'react';
import {
  Baby,
  Bean,
  Boxes,
  CalendarDays,
  Check,
  ChefHat,
  CircleDot,
  Coffee,
  CookingPot,
  Egg,
  Fish,
  Leaf,
  Milk,
  Moon,
  Nut,
  Search,
  Shell,
  ShieldCheck,
  Sparkles,
  Sprout,
  Users,
  UtensilsCrossed,
  Wheat,
  Zap,
} from 'lucide-react';
import type { LucideProps } from 'lucide-react';
import {
  ALLERGENS,
  APPLIANCES,
  BUDGET_MAX,
  BUDGET_MIN,
  BUDGET_STEP,
  DAYS,
  DISLIKES,
  FAVORITES,
  PANTRY,
  PREFERENCES,
  findStore,
  formatRub,
  getPortions,
} from '../data/demo';
import { estimateWeekCost } from '../logic/generator';
import type { QuizState, StoreId } from '../types';
import { ApplianceIcon } from '../components/ApplianceIcon';
import { PrimaryButton, ProgressBar, Stepper, StoreMark, TopBar } from '../components/ui';

const TOTAL_STEPS = 9;

const PREF_ICONS: Record<string, ComponentType<LucideProps>> = {
  quick: Zap,
  'one-pan': CookingPot,
  'meal-prep': Boxes,
  classic: ChefHat,
  fiber: Leaf,
  variety: Sparkles,
};

const ALLERGEN_ICONS: Record<string, ComponentType<LucideProps>> = {
  none: ShieldCheck,
  nuts: Nut,
  peanut: Bean,
  eggs: Egg,
  gluten: Wheat,
  soy: Sprout,
  seafood: Shell,
  fish: Fish,
  sesame: CircleDot,
  milk: Milk,
};

function plural(n: number, one: string, few: string, many: string): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

function peopleLine(quiz: QuizState): string {
  const parts = [`${quiz.adults} ${plural(quiz.adults, 'взрослый', 'взрослых', 'взрослых')}`];
  if (quiz.children > 0) {
    parts.push(`${quiz.children} ${plural(quiz.children, 'ребёнок', 'ребёнка', 'детей')}`);
  }
  parts.push(`${getPortions(quiz.adults, quiz.children)} ${plural(getPortions(quiz.adults, quiz.children), 'порция', 'порции', 'порций')} на приём`);
  return parts.join(' · ');
}

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

interface QuizScreenProps {
  step: number;
  direction: 1 | -1;
  quiz: QuizState;
  storeId: StoreId;
  onChange: (patch: Partial<QuizState>) => void;
  onBack: () => void;
  onNext: () => void;
  onFinish: () => void;
  onOpenSettings: () => void;
}

export function QuizScreen({
  step,
  direction,
  quiz,
  storeId,
  onChange,
  onBack,
  onNext,
  onFinish,
  onOpenSettings,
}: QuizScreenProps) {
  const [query, setQuery] = useState('');
  const portions = getPortions(quiz.adults, quiz.children);
  const store = findStore(storeId);

  const canContinue = (() => {
    switch (step) {
      case 1:
        return quiz.days.length > 0 && (quiz.meals?.length ?? 0) > 0;
      case 2:
        return quiz.appliances.length > 0;
      case 3:
        return quiz.preferences.length > 0;
      case 4:
        return quiz.allergens.length > 0;
      default:
        return true;
    }
  })();

  const ctaLabel = (() => {
    if (step === 5) {
      return quiz.dislikes.length > 0 ? `Далее · выбрано ${quiz.dislikes.length}` : 'Пропустить';
    }
    if (step === 8) return 'Собрать меню';
    return 'Далее';
  })();

  const handleCta = () => {
    if (!canContinue) return;
    if (step === 8) onFinish();
    else onNext();
  };

  const toggleAllergen = (id: string) => {
    if (id === 'none') {
      onChange({ allergens: ['none'] });
      return;
    }
    const withoutNone = quiz.allergens.filter((item) => item !== 'none');
    const next = toggle(withoutNone, id);
    onChange({ allergens: next.length > 0 ? next : ['none'] });
  };

  const filteredDislikes = DISLIKES.filter((item) =>
    item.name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <>
            <div className="step-head">
              <h1>Кто будет есть?</h1>
              <p>Каждое блюдо сразу считаем на всю семью.</p>
            </div>
            <div className="glass-card people-card">
              <div className="people-row">
                <span className="row-icon">
                  <Users size={21} strokeWidth={2} />
                </span>
                <div className="row-text">
                  <strong>Взрослые</strong>
                  <span>полные порции</span>
                </div>
                <Stepper
                  value={quiz.adults}
                  min={1}
                  max={6}
                  onChange={(value) => onChange({ adults: value })}
                  label="Взрослые"
                />
              </div>
              <div className="card-divider" />
              <div className="people-row">
                <span className="row-icon">
                  <Baby size={21} strokeWidth={2} />
                </span>
                <div className="row-text">
                  <strong>Дети</strong>
                  <span>детские порции</span>
                </div>
                <Stepper
                  value={quiz.children}
                  min={0}
                  max={6}
                  onChange={(value) => onChange({ children: value })}
                  label="Дети"
                />
              </div>
            </div>
            <div className="glass-card summary-row">
              <span>Порций на приём</span>
              <strong className="summary-number" key={portions}>
                {portions}
              </strong>
            </div>
            <p className="hint-text">
              Детям считаем половинную порцию — так и меню, и корзина получаются честными.
            </p>
          </>
        );

      case 1:
        return (
          <>
            <div className="step-head">
              <h1>В какие дни готовишь?</h1>
              <p>Спланируем блюда только на те дни, что выберешь.</p>
            </div>
            <div className="day-grid">
              {DAYS.map((day) => {
                const selected = quiz.days.includes(day.id);
                return (
                  <button
                    key={day.id}
                    type="button"
                    className={`day-card ${selected ? 'is-selected' : ''}`}
                    aria-pressed={selected}
                    aria-label={day.full}
                    onClick={() => onChange({ days: toggle(quiz.days, day.id) })}
                  >
                    <span className="day-short">{day.short}</span>
                    <span className="day-check">{selected && <Check size={13} strokeWidth={3} />}</span>
                  </button>
                );
              })}
            </div>
            <div className="glass-card plan-summary">
              <span className="row-icon row-icon--static">
                <CalendarDays size={20} strokeWidth={2} />
              </span>
              <div className="row-text">
                <strong>
                  {quiz.days.length > 0
                    ? `${quiz.days.length} ${plural(quiz.days.length, 'день', 'дня', 'дней')} · ${quiz.days.length * (quiz.meals?.length ?? 3)} ${plural(quiz.days.length * (quiz.meals?.length ?? 3), 'приём', 'приёма', 'приёмов')} пищи`
                    : 'Выберите хотя бы один день'}
                </strong>
                <span>
                  {quiz.days.length > 0
                    ? 'Меню и список покупок появятся сразу после настройки'
                    : 'Без дней не получится собрать меню'}
                </span>
              </div>
            </div>
            <div className="quick-row">
              <button type="button" className="text-chip" onClick={() => onChange({ days: DAYS.map((day) => day.id) })}>
                Вся неделя
              </button>
              <button type="button" className="text-chip" onClick={() => onChange({ days: ['mon', 'tue', 'wed', 'thu', 'fri'] })}>
                Будни
              </button>
              <button type="button" className="text-chip" onClick={() => onChange({ days: ['sat', 'sun'] })}>
                Выходные
              </button>
            </div>
            <div className="meals-block">
              <div className="meals-head">
                <strong>Сколько раз в день?</strong>
                <span>Убери лишнее — например, если не завтракаешь</span>
              </div>
              <div className="meals-row">
                {(
                  [
                    { id: 'breakfast', label: 'Завтрак', hint: 'утром', Icon: Coffee },
                    { id: 'lunch', label: 'Обед', hint: 'днём', Icon: UtensilsCrossed },
                    { id: 'dinner', label: 'Ужин', hint: 'вечером', Icon: Moon },
                  ] as const
                ).map(({ id, label, hint, Icon }) => {
                  const selected = (quiz.meals ?? []).includes(id);
                  return (
                    <button
                      key={id}
                      type="button"
                      className={`meal-toggle ${selected ? 'is-selected' : ''}`}
                      aria-pressed={selected}
                      onClick={() => {
                        const current = quiz.meals ?? ['breakfast', 'lunch', 'dinner'];
                        if (selected && current.length === 1) return;
                        const next = current.includes(id) ? current.filter((meal) => meal !== id) : [...current, id];
                        const ordered = (['breakfast', 'lunch', 'dinner'] as const).filter((meal) => next.includes(meal));
                        onChange({ meals: [...ordered] });
                      }}
                    >
                      <span className="meal-toggle-icon">
                        <Icon size={20} strokeWidth={2.1} />
                      </span>
                      <span className="meal-toggle-text">
                        <strong>{label}</strong>
                        <small>{hint}</small>
                      </span>
                      <span className="meal-check">{selected && <Check size={12} strokeWidth={3.2} />}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        );

      case 2:
        return (
          <>
            <div className="step-head">
              <h1>Что есть на кухне?</h1>
              <p>Отметь технику — покажем рецепты, которые на ней можно приготовить.</p>
            </div>
            <div className="option-grid option-grid--2">
              {APPLIANCES.map((item) => {
                const selected = quiz.appliances.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`tile-card appliance-card ${selected ? 'is-selected' : ''}`}
                    aria-pressed={selected}
                    onClick={() => onChange({ appliances: toggle(quiz.appliances, item.id) })}
                  >
                    <span className="select-dot">{selected && <Check size={13} strokeWidth={3} />}</span>
                    <span className="appliance-icon">
                      <ApplianceIcon id={item.id} size={38} />
                    </span>
                    <strong>{item.name}</strong>
                    <span className="tile-hint">{item.hint}</span>
                  </button>
                );
              })}
            </div>
            {quiz.appliances.length === 0 && (
              <p className="validation-note">Выберите хотя бы один прибор, чтобы продолжить.</p>
            )}
          </>
        );

      case 3:
        return (
          <>
            <div className="step-head">
              <h1>Что тебе ближе?</h1>
              <p>Можно выбрать несколько — учтём всё при подборе блюд.</p>
            </div>
            <div className="option-grid option-grid--2">
              {PREFERENCES.map((item) => {
                const Icon = PREF_ICONS[item.id] ?? Sparkles;
                const selected = quiz.preferences.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`tile-card pref-card ${selected ? 'is-selected' : ''}`}
                    aria-pressed={selected}
                    onClick={() => onChange({ preferences: toggle(quiz.preferences, item.id) })}
                  >
                    <span className="select-dot">{selected && <Check size={13} strokeWidth={3} />}</span>
                    <span className="pref-icon">
                      <Icon size={21} strokeWidth={2} />
                    </span>
                    <strong>{item.title}</strong>
                    <span className="tile-hint">{item.hint}</span>
                  </button>
                );
              })}
            </div>
            {quiz.preferences.length === 0 && (
              <p className="validation-note">Выберите хотя бы один принцип питания.</p>
            )}
          </>
        );

      case 4:
        return (
          <>
            <div className="step-head">
              <h1>Есть аллергии?</h1>
              <p>Исключим продукты, которые тебе не подходят.</p>
            </div>
            <div className="allergen-grid">
              {ALLERGENS.map((item) => {
                const Icon = ALLERGEN_ICONS[item.id] ?? CircleDot;
                const selected = quiz.allergens.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`allergen-card ${item.id === 'none' ? 'allergen-card--none' : ''} ${
                      selected ? 'is-selected' : ''
                    }`}
                    aria-pressed={selected}
                    onClick={() => toggleAllergen(item.id)}
                  >
                    <span className="allergen-icon">
                      <Icon size={18} strokeWidth={2.1} />
                    </span>
                    <span className="allergen-text">
                      <strong>{item.name}</strong>
                      <span>{selected && item.id !== 'none' ? 'исключим' : item.hint}</span>
                    </span>
                    {selected && (
                      <span className="allergen-check">
                        <Check size={12} strokeWidth={3} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </>
        );

      case 5:
        return (
          <>
            <div className="step-head">
              <h1>Что не любишь?</h1>
              <p>Отметь продукты, которые не хочешь видеть в меню.</p>
            </div>
            <label className="search-field glass">
              <Search size={18} strokeWidth={2.2} />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Найти продукт…"
                aria-label="Найти продукт"
              />
            </label>
            {filteredDislikes.length > 0 ? (
              <div className="dislike-grid">
                {filteredDislikes.map((item) => {
                  const selected = quiz.dislikes.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`dislike-chip ${selected ? 'is-selected' : ''}`}
                      aria-pressed={selected}
                      onClick={() => onChange({ dislikes: toggle(quiz.dislikes, item.id) })}
                    >
                      <span className="dislike-emoji">{item.emoji}</span>
                      <span className="dislike-name">{item.name}</span>
                      {selected && <Check size={15} strokeWidth={3} className="dislike-check" />}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="empty-note glass-card">
                <strong>Ничего не нашлось</strong>
                <span>Попробуйте другое название или пропустите шаг.</span>
              </div>
            )}
          </>
        );

      case 6:
        return (
          <>
            <div className="step-head">
              <h1>Что уже есть дома?</h1>
              <p>Отметь, что стоит на полке, — не будем покупать это снова.</p>
            </div>
            <div className="product-grid">
              {PANTRY.map((item) => {
                const selected = quiz.pantry.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`product-tile ${selected ? 'is-selected' : ''}`}
                    aria-pressed={selected}
                    onClick={() => onChange({ pantry: toggle(quiz.pantry, item.id) })}
                  >
                    <span className="product-check">{selected && <Check size={12} strokeWidth={3} />}</span>
                    <span className="product-emoji">{item.emoji}</span>
                    <span className="product-name">{item.name}</span>
                  </button>
                );
              })}
            </div>
          </>
        );

      case 7:
        return (
          <>
            <div className="step-head">
              <h1>Что ты любишь?</h1>
              <p>Любимые продукты будем чаще ставить в меню.</p>
            </div>
            <div className="product-grid">
              {FAVORITES.map((item) => {
                const selected = quiz.favorites.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`product-tile ${selected ? 'is-selected' : ''}`}
                    aria-pressed={selected}
                    onClick={() => onChange({ favorites: toggle(quiz.favorites, item.id) })}
                  >
                    <span className="product-check">{selected && <Check size={12} strokeWidth={3} />}</span>
                    <span className="product-emoji">{item.emoji}</span>
                    <span className="product-name">{item.name}</span>
                  </button>
                );
              })}
            </div>
          </>
        );

      case 8: {
        const estimate = estimateWeekCost(quiz, storeId);
        const diff = quiz.budget - estimate;
        const fill = ((quiz.budget - BUDGET_MIN) / (BUDGET_MAX - BUDGET_MIN)) * 100;
        return (
          <>
            <div className="step-head">
              <h1>Твой бюджет на неделю</h1>
              <p>{peopleLine(quiz)}. Потяни ползунок, чтобы выбрать комфортную сумму.</p>
            </div>
            <div className="budget-hero">
              <div className="budget-number" aria-live="polite">
                {formatRub(quiz.budget)}
              </div>
              <span className="budget-caption">на неделю</span>
            </div>
            <div className="budget-slider-wrap">
              <input
                className="budget-slider"
                type="range"
                min={BUDGET_MIN}
                max={BUDGET_MAX}
                step={BUDGET_STEP}
                value={quiz.budget}
                onChange={(event) => onChange({ budget: Number(event.target.value) })}
                aria-label="Бюджет на неделю"
                style={{ ['--fill' as string]: `${fill}%` }}
              />
              <div className="budget-range-labels">
                <span>{formatRub(BUDGET_MIN)}</span>
                <span>{formatRub(BUDGET_MAX)}</span>
              </div>
            </div>
            <div className="glass-card budget-card">
              <div className="budget-store-row">
                <StoreMark mark={store.mark} storeId={store.id} size={24} />
                <span>
                  Считаем по ценам: <strong>{store.name}</strong>
                </span>
              </div>
              <div className="card-divider" />
              <div className="budget-estimate-row">
                <span>Примерная стоимость недели</span>
                <strong>{formatRub(estimate)}</strong>
              </div>
              <div className="budget-track" aria-hidden="true">
                <span
                  className="budget-track-fill"
                  style={{ width: `${Math.min(100, (estimate / quiz.budget) * 100)}%` }}
                />
              </div>
              <div className="budget-diff-row">
                <span className={`pill ${diff >= 0 ? 'pill--accent' : 'pill--neutral'}`}>
                  {diff >= 0 ? `Запас ${formatRub(diff)}` : `Не хватает ${formatRub(-diff)}`}
                </span>
                <span className="budget-diff-hint">
                  {diff >= 0 ? 'Можно оставить запас или взять продукты получше' : 'Подберём блюда подешевле'}
                </span>
              </div>
            </div>
            <p className="hint-text">
              Итоговая сумма появится после сборки меню — её можно будет сравнить с бюджетом.
            </p>
          </>
        );
      }

      default:
        return null;
    }
  };

  return (
    <div className="screen quiz-screen">
      <div className="screen-pad">
        <TopBar
          onBack={onBack}
          onOpenSettings={onOpenSettings}
          center={<span className="step-indicator">{`Шаг ${step + 1} из ${TOTAL_STEPS}`}</span>}
        />
        <ProgressBar value={((step + 1) / TOTAL_STEPS) * 100} label="Прогресс настройки" />
      </div>

      <div key={step} className={`quiz-content ${direction === 1 ? 'anim-forward' : 'anim-back'}`}>
        {renderStep()}
      </div>

      <div className="bottom-bar">
        <div className="bottom-bar-inner">
          <PrimaryButton
            onClick={handleCta}
            disabled={!canContinue}
            icon={step === 8 ? <Sparkles size={19} strokeWidth={2.2} /> : undefined}
          >
            {ctaLabel}
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
}
