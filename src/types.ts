export type StoreId = 'pyaterochka' | 'magnit' | 'lenta';

export interface Store {
  id: StoreId;
  name: string;
  mark: string;
  tagline: string;
}

export type MealType = 'breakfast' | 'lunch' | 'dinner';

export interface Ingredient {
  name: string;
  qty: number;
  unit: string;
  note?: string;
  /** Товар из каталога для списка покупок. Если не указан — подбирается по названию. */
  productId?: string;
}

export interface Recipe {
  id: string;
  title: string;
  meal: MealType;
  emoji: string;
  image: string;
  minutes: number;
  prepMinutes: number;
  kcal: number;
  protein: number;
  fat: number;
  carbs: number;
  /** Порции, на которые рассчитаны qty ингредиентов. */
  basePortions: number;
  /** Нужная техника из квиза: stove, oven, microwave, multicooker, blender, airfryer. */
  appliances: string[];
  /** Что содержит рецепт: nuts, peanut, eggs, gluten, soy, seafood, fish, sesame, milk. */
  allergens: string[];
  /** Теги предпочтений: quick, one-pan, meal-prep, classic, fiber. */
  tags: string[];
  /** Канонические ключи продуктов для нелюбимых/любимых из квиза, напр. chicken, fish, mushrooms. */
  keys: string[];
  description: string;
  ingredients: Ingredient[];
  steps: string[];
}

export interface ShoppingItem {
  id: string;
  /** Идентификатор товара каталога. */
  productId: string;
  name: string;
  detail: string;
  /** Сколько упаковок нужно купить. */
  packs: number;
  /** Сколько нужно по рецептам в базовой единице товара (г/мл/шт). */
  neededQty: number;
  unit: string;
  price: number;
  category: string;
  /** Реальное фото товара. */
  image: string;
}

export type ThemeMode = 'light' | 'dark';
export type AccentId = 'violet' | 'blue' | 'green' | 'amber' | 'rose' | 'teal';

export interface QuizState {
  adults: number;
  children: number;
  days: string[];
  /** Какие приёмы пищи нужны: breakfast, lunch, dinner. Хотя бы один. */
  meals: MealType[];
  appliances: string[];
  preferences: string[];
  allergens: string[];
  dislikes: string[];
  pantry: string[];
  favorites: string[];
  budget: number;
}

export interface MenuSlot {
  id: string;
  dayId: string;
  meal: MealType;
  recipeId: string;
}
