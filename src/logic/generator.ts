import { SHOPPING_CATEGORIES, ingredientBaseQty, priceOf, productForIngredient } from '../data/catalog';
import type { Product } from '../data/catalog';
import { DAYS, MEAL_ORDER, RECIPES, findRecipe, formatNumber, getPortions } from '../data/demo';
import type { MealType, MenuSlot, QuizState, Recipe, ShoppingItem, StoreId } from '../types';

export interface GenerateOptions {
  /** Не учитывать бюджет при оценке стоимости (для превью на шаге бюджета). */
  ignoreBudget?: boolean;
}

const PANTRY_PRODUCT_IDS: Record<string, string[]> = {
  salt: ['salt'],
  sugar: ['sugar'],
  oil: ['oil'],
  flour: ['flour', 'oat-flour'],
  spices: [],
  rice: ['rice'],
  pasta: ['pasta'],
  buckwheat: ['buckwheat'],
  garlic: ['garlic'],
  onion: ['onion'],
  'soy-sauce': ['soy-sauce'],
  'tomato-paste': ['tomato-paste'],
};

function hashSeed(text: string): number {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seededRandom(seedText: string): () => number {
  let state = hashSeed(seedText) || 1;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return ((state >>> 0) % 10000) / 10000;
  };
}

/** Пропорциональная стоимость рецепта на заданное число порций (без округления до упаковок). */
export function recipeCost(recipe: Recipe, portions: number, storeId: StoreId): number {
  const scale = portions / recipe.basePortions;
  let sum = 0;
  for (const ingredient of recipe.ingredients) {
    const product = productForIngredient(ingredient);
    if (!product || product.packSize <= 0) continue;
    const baseQty = ingredientBaseQty(ingredient, product) * scale;
    sum += (baseQty / product.packSize) * priceOf(product, storeId);
  }
  return sum;
}

function allergenFree(recipe: Recipe, quiz: QuizState): boolean {
  const selected = quiz.allergens.filter((id) => id !== 'none');
  return selected.length === 0 || !recipe.allergens.some((id) => selected.includes(id));
}

function dislikeFree(recipe: Recipe, quiz: QuizState): boolean {
  return quiz.dislikes.length === 0 || !recipe.keys.some((key) => quiz.dislikes.includes(key));
}

function missingAppliances(recipe: Recipe, quiz: QuizState): number {
  return recipe.appliances.filter((id) => !quiz.appliances.includes(id)).length;
}

interface ScoredRecipe {
  recipe: Recipe;
  score: number;
}

function scoreRecipe(
  recipe: Recipe,
  quiz: QuizState,
  storeId: StoreId,
  context: {
    usedCounts: Map<string, number>;
    lastByMeal: Map<MealType, string>;
    slotsTotal: number;
    todayKeys: Set<string>;
  },
): number {
  let score = 0;
  const portions = getPortions(quiz.adults, quiz.children);

  // Любимые продукты из квиза — чаще в меню.
  for (const key of recipe.keys) {
    if (quiz.favorites.includes(key)) score += 34;
  }
  // Предпочтения.
  if (quiz.preferences.includes('quick') && recipe.minutes <= 30) score += 16;
  if (quiz.preferences.includes('one-pan') && recipe.tags.includes('one-pan')) score += 16;
  if (quiz.preferences.includes('meal-prep') && recipe.tags.includes('meal-prep')) score += 10;
  if (quiz.preferences.includes('classic') && recipe.tags.includes('classic')) score += 14;
  if (quiz.preferences.includes('fiber') && recipe.tags.includes('fiber')) score += 12;

  // Разнообразие: повтор рецепта и «тот же, что вчера» на этом приёме пищи — штраф.
  const used = context.usedCounts.get(recipe.id) ?? 0;
  score -= used * 55;
  if (context.lastByMeal.get(recipe.meal) === recipe.id) score -= 40;
  // Тот же главный продукт дважды за день (гречка на завтрак и на ужин) — мягкий штраф.
  const genericKeys = new Set(['vegetables']);
  const todayOverlap = recipe.keys.filter((key) => !genericKeys.has(key) && context.todayKeys.has(key)).length;
  score -= todayOverlap * 16;

  // Бюджет: чем дешевле рецепт относительно средней доли бюджета на слот, тем выше оценка.
  const cost = recipeCost(recipe, portions, storeId);
  const perSlotBudget = quiz.budget / Math.max(1, context.slotsTotal);
  if (perSlotBudget > 0) {
    const ratio = cost / perSlotBudget;
    score -= ratio * 26;
    if (ratio < 0.8) score += 6;
  }
  return score;
}

export function generateMenu(quiz: QuizState, storeId: StoreId, options: GenerateOptions = {}): MenuSlot[] {
  const days = DAYS.filter((day) => quiz.days.includes(day.id));
  const selectedMeals = MEAL_ORDER.filter((meal) => (quiz.meals?.length ? quiz.meals : MEAL_ORDER).includes(meal));
  const meals = selectedMeals.length > 0 ? selectedMeals : MEAL_ORDER;
  const slotsTotal = days.length * meals.length;
  const effectiveQuiz: QuizState = options.ignoreBudget ? { ...quiz, budget: Number.MAX_SAFE_INTEGER } : quiz;
  const rng = seededRandom(
    JSON.stringify([
      quiz.adults,
      quiz.children,
      quiz.days,
      quiz.meals,
      quiz.appliances,
      quiz.preferences,
      quiz.allergens,
      quiz.dislikes,
      quiz.pantry,
      quiz.favorites,
      options.ignoreBudget ? 'estimate' : quiz.budget,
    ]),
  );

  const usedCounts = new Map<string, number>();
  const lastByMeal = new Map<MealType, string>();
  const slots: MenuSlot[] = [];

  let todayKeys = new Set<string>();

  const pickForMeal = (meal: MealType): Recipe => {
    const pool = RECIPES.filter((recipe) => recipe.meal === meal);
    // Уровни послабления фильтра: сначала строго по квизу, затем всё мягче,
    // чтобы неделя собралась даже при очень узких настройках.
    const tiers: Recipe[][] = [
      pool.filter(
        (recipe) =>
          allergenFree(recipe, quiz) && dislikeFree(recipe, quiz) && missingAppliances(recipe, quiz) === 0,
      ),
      pool.filter((recipe) => allergenFree(recipe, quiz) && dislikeFree(recipe, quiz)),
      pool.filter((recipe) => allergenFree(recipe, quiz) && missingAppliances(recipe, quiz) <= 1),
      pool.filter((recipe) => allergenFree(recipe, quiz)),
      pool,
    ];
    const candidates = tiers.find((tier) => tier.length > 0) ?? pool;

    const scored: ScoredRecipe[] = candidates.map((recipe) => ({
      recipe,
      score: scoreRecipe(recipe, effectiveQuiz, storeId, { usedCounts, lastByMeal, slotsTotal, todayKeys }) + rng() * 7,
    }));
    scored.sort((a, b) => b.score - a.score);
    return scored[0].recipe;
  };

  for (const day of days) {
    todayKeys = new Set<string>();
    for (const meal of meals) {
      const recipe = pickForMeal(meal);
      usedCounts.set(recipe.id, (usedCounts.get(recipe.id) ?? 0) + 1);
      lastByMeal.set(meal, recipe.id);
      for (const key of recipe.keys) todayKeys.add(key);
      slots.push({ id: `${day.id}-${meal}-${recipe.id}`, dayId: day.id, meal, recipeId: recipe.id });
    }
  }
  return slots;
}

export interface ShoppingListResult {
  items: ShoppingItem[];
  total: number;
}

export function buildShoppingList(menu: MenuSlot[], quiz: QuizState, storeId: StoreId): ShoppingListResult {
  const portions = getPortions(quiz.adults, quiz.children);
  const pantryProducts = new Set<string>();
  for (const pantryId of quiz.pantry) {
    for (const productId of PANTRY_PRODUCT_IDS[pantryId] ?? []) pantryProducts.add(productId);
  }

  const needed = new Map<string, { product: Product; qty: number }>();
  for (const slot of menu) {
    const recipe = findRecipe(slot.recipeId);
    const scale = portions / recipe.basePortions;
    for (const ingredient of recipe.ingredients) {
      const product = productForIngredient(ingredient);
      if (!product) continue;
      const baseQty = ingredientBaseQty(ingredient, product) * scale;
      if (baseQty <= 0) continue;
      const current = needed.get(product.id);
      if (current) current.qty += baseQty;
      else needed.set(product.id, { product, qty: baseQty });
    }
  }

  const items: ShoppingItem[] = [];
  for (const { product, qty } of needed.values()) {
    if (pantryProducts.has(product.id)) continue;
    // Соль из «щепоток» отдельно не покупаем: остаток игнорируется как специя.
    if (product.id === 'salt') continue;
    const packs = Math.max(1, Math.ceil(qty / product.packSize));
    const boughtQty = packs * product.packSize;
    items.push({
      id: product.id,
      productId: product.id,
      name: product.name,
      detail: `${packs} уп. · ${formatNumber(boughtQty)} ${product.packUnitLabel}`,
      packs,
      neededQty: Math.round(qty * 10) / 10,
      unit: product.packUnitLabel,
      price: priceOf(product, storeId) * packs,
      category: product.category,
      image: product.image,
    });
  }

  const categoryOrder = new Map<string, number>(SHOPPING_CATEGORIES.map((name, index) => [name, index]));
  items.sort((a, b) => {
    const byCategory = (categoryOrder.get(a.category) ?? 99) - (categoryOrder.get(b.category) ?? 99);
    return byCategory !== 0 ? byCategory : a.name.localeCompare(b.name, 'ru');
  });

  return { items, total: items.reduce((sum, item) => sum + item.price, 0) };
}

/**
 * Стоимость недели для превью на рулетке и шаге бюджета.
 * Меню собирается так же, как финальное (с учётом бюджета), поэтому превью
 * совпадает с итоговой корзиной, если ответы больше не меняются.
 */
export function estimateWeekCost(quiz: QuizState, storeId: StoreId): number {
  const menu = generateMenu(quiz, storeId);
  return buildShoppingList(menu, quiz, storeId).total;
}
