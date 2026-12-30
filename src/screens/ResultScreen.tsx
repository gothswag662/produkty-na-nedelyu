import { useMemo, useState } from 'react';
import { Check, ChevronDown, ListChecks, Sparkles, UtensilsCrossed } from 'lucide-react';
import {
  DAYS,
  MEAL_LABEL,
  STORES,
  daySummary,
  findRecipe,
  findStore,
  formatRub,
  getPortions,
} from '../data/demo';
import { CATALOG_UPDATED_AT, SHOPPING_CATEGORIES } from '../data/catalog';
import { buildShoppingList } from '../logic/generator';
import type { MenuSlot, QuizState, Recipe, StoreId } from '../types';
import { DishImage, PrimaryButton, Segmented, Sheet, StoreMark, TopBar } from '../components/ui';

type ResultTab = 'menu' | 'shopping';

const PRODUCT_EMOJI: Record<string, string> = {
  cottage: '🥛',
  eggs: '🥚',
  milk: '🥛',
  yogurt: '🥛',
  parmesan: '🧀',
  cheese: '🧀',
  'sour-cream': '🥛',
  cream: '🥛',
  butter: '🧈',
  kefir: '🥛',
  'chicken-filet': '🍗',
  'chicken-mince': '🍗',
  'meat-mince': '🥩',
  beef: '🥩',
  'fish-mince': '🐟',
  pollock: '🐟',
  salmon: '🐟',
  tuna: '🐟',
  potato: '🥔',
  tomatoes: '🍅',
  mushrooms: '🍄',
  broccoli: '🥦',
  banana: '🍌',
  onion: '🧅',
  carrot: '🥕',
  greens: '🌿',
  cucumber: '🥒',
  'bell-pepper': '🌶️',
  zucchini: '🥒',
  cabbage: '🥬',
  apple: '🍎',
  lemon: '🍋',
  avocado: '🥑',
  garlic: '🧄',
  buckwheat: '🌾',
  rice: '🍚',
  oats: '🥣',
  pasta: '🍝',
  'oat-flour': '🌾',
  flour: '🌾',
  'tomato-paste': '🍅',
  walnuts: '🌰',
  honey: '🍯',
  berries: '🍓',
  oil: '🌻',
  sugar: '🍬',
  salt: '🧂',
  'soy-sauce': '🍶',
  'beans-canned': '🥫',
  lentils: '🥣',
  bread: '🍞',
};

interface ResultScreenProps {
  quiz: QuizState;
  menu: MenuSlot[];
  storeId: StoreId;
  tab: ResultTab;
  doneRecipeIds: string[];
  checkedItems: Record<string, boolean>;
  onTabChange: (tab: ResultTab) => void;
  onOpenRecipe: (recipeId: string) => void;
  onSelectStore: (storeId: StoreId) => void;
  onToggleItem: (itemId: string) => void;
  onOpenSettings: () => void;
}

export function ResultScreen({
  quiz,
  menu,
  storeId,
  tab,
  doneRecipeIds,
  checkedItems,
  onTabChange,
  onOpenRecipe,
  onSelectStore,
  onToggleItem,
  onOpenSettings,
}: ResultScreenProps) {
  const [storeSheetOpen, setStoreSheetOpen] = useState(false);
  const store = findStore(storeId);
  const portions = getPortions(quiz.adults, quiz.children);
  const shopping = useMemo(() => buildShoppingList(menu, quiz, storeId), [menu, quiz, storeId]);
  const shoppingItems = shopping.items;
  const cost = shopping.total;
  const diff = quiz.budget - cost;
  const savings = diff >= 0;
  const budgetShare = Math.min(100, Math.round((cost / quiz.budget) * 100));

  const menuByDay = useMemo(
    () =>
      DAYS.filter((day) => quiz.days.includes(day.id)).map((day) => ({
        day,
        slots: menu.filter((slot) => slot.dayId === day.id),
      })),
    [menu, quiz.days],
  );

  const storeTotals = useMemo(
    () => STORES.map((item) => ({ store: item, total: buildShoppingList(menu, quiz, item.id).total })),
    [menu, quiz],
  );
  const cheapestTotal = Math.min(...storeTotals.map((item) => item.total));

  const checkedCount = shoppingItems.filter((item) => checkedItems[item.id]).length;
  const remaining = shoppingItems.filter((item) => !checkedItems[item.id]).reduce((sum, item) => sum + item.price, 0);

  const switchTab = (next: ResultTab) => {
    if (next === tab) return;
    onTabChange(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const dayShort = daySummary(quiz.days);
  const portionsLabel = `${portions} ${portions === 1 ? 'порция' : 'порции'}`;

  return (
    <div className="screen result-screen">
      <div className="screen-pad">
        <TopBar onOpenSettings={onOpenSettings} />

        <div className="result-head">
          <span className="eyebrow">
            <Sparkles size={13} strokeWidth={2.4} />
            Неделя спланирована
          </span>
          <h1>Твоя неделя готова!</h1>
          <p className="result-sub">
            {dayShort} · {portionsLabel} · {store.name}
          </p>
        </div>

        <div className="glass-card result-summary">
          <div className="result-summary-top">
            <div>
              <span className="summary-label">Стоимость недели</span>
              <div className="result-total">{formatRub(cost)}</div>
            </div>
            <span className={`pill ${savings ? 'pill--accent' : 'pill--neutral'}`}>
              {savings ? `Экономия ${formatRub(diff)}` : `Перерасход ${formatRub(-diff)}`}
            </span>
          </div>
          <div className="budget-track result-track" aria-hidden="true">
            <span className="budget-track-fill" style={{ width: `${budgetShare}%` }} />
          </div>
          <div className="result-budget-line">
            <span>Бюджет {formatRub(quiz.budget)}</span>
            <span>{budgetShare}% бюджета</span>
          </div>
        </div>

        <button type="button" className="glass-card store-strip" onClick={() => setStoreSheetOpen(true)}>
          <StoreMark mark={store.mark} storeId={store.id} size={28} />
          <span className="store-strip-text">
            <span>Магазин недели</span>
            <strong>{store.name}</strong>
          </span>
          <span className="store-strip-action">
            Сменить
            <ChevronDown size={15} strokeWidth={2.6} />
          </span>
        </button>

        <div className="result-tabs">
          <Segmented<ResultTab>
            value={tab}
            onChange={switchTab}
            ariaLabel="Разделы недели"
            options={[
              {
                value: 'menu',
                label: (
                  <span className="seg-label">
                    <UtensilsCrossed size={15} strokeWidth={2.2} />
                    Меню
                    <span className="seg-count">{menu.length}</span>
                  </span>
                ),
              },
              {
                value: 'shopping',
                label: (
                  <span className="seg-label">
                    <ListChecks size={15} strokeWidth={2.2} />
                    Список покупок
                    <span className="seg-count">{shoppingItems.length}</span>
                  </span>
                ),
              },
            ]}
          />
        </div>
      </div>

      {tab === 'menu' ? (
        <div className="tab-panel anim-fade" key="menu">
          {menuByDay.map(({ day, slots }, dayIndex) => (
            <section
              className="menu-day"
              key={day.id}
              style={{ animationDelay: `${dayIndex * 55}ms` }}
            >
              <div className="menu-day-head">
                <span>{day.full}</span>
                <span className="menu-day-line" />
              </div>
              <div className="menu-list">
                {slots.map((slot) => {
                  const recipe: Recipe = findRecipe(slot.recipeId);
                  const isDone = doneRecipeIds.includes(recipe.id);
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      className="recipe-card glass-card"
                      onClick={() => onOpenRecipe(recipe.id)}
                      aria-label={`Открыть рецепт: ${recipe.title}`}
                    >
                      <span className="recipe-card-body">
                        <span className="recipe-meal">{MEAL_LABEL[slot.meal]}</span>
                        <strong className="recipe-title">{recipe.title}</strong>
                        <span className="recipe-meta">
                          {recipe.minutes} мин · {recipe.kcal} ккал · {portionsLabel}
                        </span>
                      </span>
                      <DishImage
                        src={recipe.image}
                        alt={recipe.title}
                        emoji={recipe.emoji}
                        className="recipe-thumb"
                      />
                      {isDone && (
                        <span className="recipe-done" title="Приготовлено">
                          <Check size={13} strokeWidth={3.2} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
          <p className="result-footnote">
            Нажмите на блюдо, чтобы открыть рецепт, КБЖУ и список ингредиентов.
          </p>
        </div>
      ) : (
        <div className="tab-panel tab-panel--shopping anim-fade" key="shopping">
          <div className="glass-card shopping-overview">
            <div className="shopping-overview-top">
              <div>
                <span className="summary-label">Осталось купить</span>
                <strong className="shopping-remaining">{formatRub(remaining)}</strong>
              </div>
              <span className={`pill ${checkedCount === shoppingItems.length ? 'pill--accent' : 'pill--neutral'}`}>
                {checkedCount} из {shoppingItems.length} в корзине
              </span>
            </div>
            <div className="budget-track" aria-hidden="true">
              <span
                className="budget-track-fill"
                style={{ width: `${(checkedCount / shoppingItems.length) * 100}%` }}
              />
            </div>
          </div>

          {SHOPPING_CATEGORIES.filter((category) => shoppingItems.some((item) => item.category === category)).map((category) => {
            const items = shoppingItems.filter((item) => item.category === category);
            const left = items.filter((item) => !checkedItems[item.id]).length;
            return (
              <section className="shop-group" key={category}>
                <div className="shop-group-head">
                  <span>{category}</span>
                  <span>{left} из {items.length}</span>
                </div>
                <div className="glass-card shop-card">
                  {items.map((item) => {
                    const checked = Boolean(checkedItems[item.id]);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={`shop-row ${checked ? 'is-checked' : ''}`}
                        aria-pressed={checked}
                        onClick={() => onToggleItem(item.id)}
                      >
                        <span className="check-circle">
                          {checked && <Check size={14} strokeWidth={3.3} />}
                        </span>
                        <DishImage
                          src={item.image}
                          alt={item.name}
                          emoji={PRODUCT_EMOJI[item.productId] ?? '🛒'}
                          className="shop-thumb"
                        />
                        <span className="shop-info">
                          <strong>{item.name}</strong>
                          <span>{item.detail}</span>
                        </span>
                        <span className="shop-price">{formatRub(item.price)}</span>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
          <p className="result-footnote">
            Отмечайте купленное — стоимость внизу пересчитается автоматически.
          </p>
        </div>
      )}

      <div className="bottom-bar">
        <div className="bottom-bar-inner">
          {tab === 'menu' ? (
            <PrimaryButton onClick={() => switchTab('shopping')} icon={<Check size={19} strokeWidth={2.6} />}>
              Отлично
            </PrimaryButton>
          ) : (
            <div className="bottom-split">
              <div className="bottom-split-info">
                <span>Осталось купить</span>
                <strong>{formatRub(remaining)}</strong>
              </div>
              <PrimaryButton className="btn--compact" onClick={() => switchTab('menu')}>
                К меню
              </PrimaryButton>
            </div>
          )}
        </div>
      </div>

      <Sheet open={storeSheetOpen} onClose={() => setStoreSheetOpen(false)} title="Магазин недели">
        <p className="sheet-lead">
          Меню и корзина пересчитаются под цены выбранного магазина. Сравниваем одинаковый набор продуктов.
        </p>
        <div className="store-list">
          {storeTotals.map(({ store: option, total }) => {
            const active = option.id === storeId;
            const delta = total - cheapestTotal;
            return (
              <button
                key={option.id}
                type="button"
                className={`store-option ${active ? 'is-active' : ''}`}
                aria-pressed={active}
                onClick={() => {
                  onSelectStore(option.id);
                  setStoreSheetOpen(false);
                }}
              >
                <StoreMark mark={option.mark} storeId={option.id} size={30} />
                <span className="store-option-text">
                  <strong>{option.name}</strong>
                  <span>{option.tagline}</span>
                </span>
                <span className="store-option-price">
                  <strong>{formatRub(total)}</strong>
                  <span>{delta === 0 ? 'лучшая цена' : `+${formatRub(delta)}`}</span>
                </span>
                <span className="store-option-check">{active && <Check size={13} strokeWidth={3.2} />}</span>
              </button>
            );
          })}
        </div>
        <p className="sheet-foot">Ижевск · снимок цен каталога от {CATALOG_UPDATED_AT} · в магазине могут отличаться</p>
      </Sheet>
    </div>
  );
}
