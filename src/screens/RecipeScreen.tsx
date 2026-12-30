import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, Clock3, Flame, Share2, Timer } from 'lucide-react';
import {
  MEAL_LABEL,
  findRecipe,
  findStore,
  formatQty,
  formatRub,
} from '../data/demo';
import type { StoreId } from '../types';
import { recipeCost } from '../logic/generator';
import { DishImage, PrimaryButton, Segmented, Stepper } from '../components/ui';

type RecipeTab = 'ingredients' | 'steps';

function ingredientEmoji(name: string): string {
  const lower = name.toLowerCase();
  const rules: [string, string][] = [
    ['творог', '🥛'],
    ['йогурт', '🥛'],
    ['молоко', '🥛'],
    ['сливк', '🥛'],
    ['сыр', '🧀'],
    ['масло сливочное', '🧈'],
    ['масло растительное', '🌻'],
    ['яйц', '🥚'],
    ['мук', '🌾'],
    ['хлоп', '🥣'],
    ['ягод', '🍓'],
    ['банан', '🍌'],
    ['орех', '🥜'],
    ['мёд', '🍯'],
    ['мед', '🍯'],
    ['сахар', '🍬'],
    ['соль', '🧂'],
    ['томат', '🍅'],
    ['зелен', '🌿'],
    ['филе', '🍗'],
    ['рыбн', '🐟'],
    ['фарш', '🥩'],
    ['лук', '🧅'],
    ['чеснок', '🧄'],
    ['морков', '🥕'],
    ['картоф', '🥔'],
    ['брокколи', '🥦'],
    ['гриб', '🍄'],
    ['шампиньон', '🍄'],
    ['греч', '🌾'],
    ['рис', '🍚'],
    ['феттучине', '🍝'],
    ['паста', '🍝'],
    ['вод', '💧'],
  ];
  const found = rules.find(([key]) => lower.includes(key));
  return found ? found[1] : '🍽️';
}

interface RecipeScreenProps {
  recipeId: string;
  storeId: StoreId;
  basePortions: number;
  done: boolean;
  onBack: () => void;
  onToggleDone: (recipeId: string) => void;
}

export function RecipeScreen({
  recipeId,
  storeId,
  basePortions,
  done,
  onBack,
  onToggleDone,
}: RecipeScreenProps) {
  const recipe = findRecipe(recipeId);
  const store = findStore(storeId);
  const [portions, setPortions] = useState(basePortions);
  const [tab, setTab] = useState<RecipeTab>('ingredients');
  const [shared, setShared] = useState(false);

  useEffect(() => {
    setPortions(basePortions);
    setTab('ingredients');
    setShared(false);
  }, [recipeId, basePortions]);

  const scale = portions / recipe.basePortions;
  const approxPrice = Math.round(recipeCost(recipe, portions, storeId));
  const cookMinutes = Math.max(1, recipe.minutes - recipe.prepMinutes);
  const portionsLabel = useMemo(
    () => `${portions} ${portions === 1 ? 'порция' : portions < 5 ? 'порции' : 'порций'}`,
    [portions],
  );

  const handleShare = async () => {
    const text = `${recipe.title} — рецепт из приложения «Продукты на неделю»`;
    try {
      if (navigator.share) {
        await navigator.share({ title: recipe.title, text });
        return;
      }
      await navigator.clipboard.writeText(text);
      setShared(true);
      window.setTimeout(() => setShared(false), 1800);
    } catch {
      /* пользователь закрыл системное меню — ничего не делаем */
    }
  };

  return (
    <div className="screen recipe-screen">
      <div className="recipe-hero">
        <DishImage src={recipe.image} alt={recipe.title} emoji={recipe.emoji} className="recipe-hero-img" />
        <div className="recipe-hero-shade" aria-hidden="true" />
        <div className="recipe-hero-nav">
          <button type="button" className="icon-btn glass-on-photo" onClick={onBack} aria-label="Назад к меню">
            <ArrowLeft size={20} strokeWidth={2.3} />
          </button>
          <button
            type="button"
            className="icon-btn glass-on-photo"
            onClick={handleShare}
            aria-label={shared ? 'Ссылка скопирована' : 'Поделиться рецептом'}
          >
            {shared ? <Check size={19} strokeWidth={2.6} /> : <Share2 size={19} strokeWidth={2.1} />}
          </button>
        </div>
        <span className="recipe-hero-chip">
          <Clock3 size={14} strokeWidth={2.3} />
          {recipe.minutes} минут
        </span>
      </div>

      <div className="recipe-sheet">
        <div className="recipe-sheet-handle" aria-hidden="true" />
        <span className="eyebrow">
          {MEAL_LABEL[recipe.meal]} · {store.name}
        </span>
        <h1 className="recipe-h1">{recipe.title}</h1>
        <p className="recipe-desc">{recipe.description}</p>

        <div className="glass-card macros-card">
          <div className="macro">
            <span className="macro-dot macro-dot--accent" />
            <strong>{recipe.kcal}</strong>
            <span>ккал</span>
          </div>
          <div className="macro">
            <span className="macro-dot macro-dot--ink" />
            <strong>{recipe.protein} г</strong>
            <span>белки</span>
          </div>
          <div className="macro">
            <span className="macro-dot macro-dot--gray" />
            <strong>{recipe.fat} г</strong>
            <span>жиры</span>
          </div>
          <div className="macro">
            <span className="macro-dot macro-dot--soft" />
            <strong>{recipe.carbs} г</strong>
            <span>углеводы</span>
          </div>
        </div>

        <div className="recipe-info-row">
          <span className="info-pill glass">
            <Timer size={15} strokeWidth={2.2} />
            Подготовка {recipe.prepMinutes} мин
          </span>
          <span className="info-pill glass">
            <Flame size={15} strokeWidth={2.2} />
            Готовка {cookMinutes} мин
          </span>
        </div>

        <button
          type="button"
          className={`done-toggle glass-card ${done ? 'is-done' : ''}`}
          aria-pressed={done}
          onClick={() => onToggleDone(recipe.id)}
        >
          <span className="check-circle check-circle--lg">{done && <Check size={15} strokeWidth={3.3} />}</span>
          <span className="done-toggle-text">
            <strong>{done ? 'Приготовлено' : 'Отметить приготовленным'}</strong>
            <span>{done ? 'Блюдо отмечено в плане недели' : 'Так проще следить за планом'}</span>
          </span>
        </button>

        <div className="recipe-tabs">
          <Segmented<RecipeTab>
            value={tab}
            onChange={setTab}
            ariaLabel="Рецепт"
            options={[
              { value: 'ingredients', label: 'Ингредиенты' },
              { value: 'steps', label: `Приготовление · ${recipe.steps.length}` },
            ]}
          />
        </div>

        {tab === 'ingredients' ? (
          <div className="tab-panel anim-fade" key="ingredients-tab">
            <div className="glass-card portions-card">
              <div className="portions-text">
                <span className="summary-label">Количество порций</span>
                <strong>{portionsLabel}</strong>
              </div>
              <Stepper
                value={portions}
                min={1}
                max={8}
                onChange={setPortions}
                label="Количество порций"
                size="sm"
              />
            </div>

            <div className="glass-card ingredients-card">
              <div className="ingredients-head">
                <span>Набор продуктов</span>
                <span className="ingredients-price">≈ {formatRub(approxPrice)}</span>
              </div>
              <div className="card-divider" />
              {recipe.ingredients.map((ingredient) => (
                <div className="ing-row" key={ingredient.name}>
                  <span className="ing-emoji">{ingredientEmoji(ingredient.name)}</span>
                  <span className="ing-qty">
                    {formatQty(ingredient.qty * scale)} {ingredient.unit}
                  </span>
                  <span className="ing-name">
                    {ingredient.name}
                    {ingredient.note && <small>{ingredient.note}</small>}
                  </span>
                </div>
              ))}
            </div>
            <p className="recipe-footnote">
              Количество продуктов пересчитывается под выбранное число порций. Цены — по магазину {store.name}.
            </p>
          </div>
        ) : (
          <div className="tab-panel anim-fade" key="steps-tab">
            <div className="glass-card steps-card">
              {recipe.steps.map((step, index) => (
                <div className="cook-step" key={step}>
                  <span className="cook-step-num">{index + 1}</span>
                  <p>{step}</p>
                </div>
              ))}
            </div>
            <p className="recipe-footnote">Готовьте в удовольствие — и отмечайте блюдо приготовленным.</p>
          </div>
        )}
      </div>

      <div className="bottom-bar">
        <div className="bottom-bar-inner">
          <PrimaryButton onClick={onBack} icon={<Check size={19} strokeWidth={2.6} />}>
            Готово
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
}
