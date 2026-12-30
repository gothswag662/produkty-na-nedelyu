import type { Ingredient, StoreId } from '../types';

/**
 * Снимок каталога товаров и цен по трём магазинам (Ижевск).
 * Сайты магазинов закрыты антиботом для автоматического доступа
 * (Пятёрочка — 403, Лента — 401), поэтому цены фиксируются снимком,
 * а обновление выполняется scripts/update-catalog.mjs по мере доступности.
 */
export const CATALOG_UPDATED_AT = '29.12.2026';

export const SHOPPING_CATEGORIES = [
  'Молочные продукты и яйца',
  'Мясо и рыба',
  'Овощи и фрукты',
  'Бакалея и заморозка',
] as const;

export type BaseUnit = 'g' | 'ml' | 'pcs';

export interface Product {
  id: string;
  name: string;
  category: string;
  baseUnit: BaseUnit;
  /** Сколько базовой единицы (г/мл/шт) в одной продаваемой упаковке. */
  packSize: number;
  packUnitLabel: string;
  /** Цена одной упаковки в рублях по магазинам. */
  prices: Record<StoreId, number>;
  /** Реальное фото товара (Wikimedia Commons / Flickr, CC BY / CC BY-SA). */
  image: string;
}

function p(
  id: string,
  name: string,
  category: string,
  baseUnit: BaseUnit,
  packSize: number,
  packUnitLabel: string,
  magnit: number,
  pyaterochka: number,
  lenta: number,
  image = '',
): Product {
  return {
    id,
    name,
    category,
    baseUnit,
    packSize,
    packUnitLabel,
    prices: { magnit, pyaterochka, lenta },
    image,
  };
}

const DAIRY = 'Молочные продукты и яйца';
const MEAT = 'Мясо и рыба';
const VEG = 'Овощи и фрукты';
const GROCERY = 'Бакалея и заморозка';

export const PRODUCTS: Product[] = [
  // Молочные продукты и яйца
  p('cottage', 'Творог 5 %', DAIRY, 'g', 300, 'г', 258, 269, 259, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0d/%D0%A2%D0%B2%D0%BE%D1%80%D0%BE%D0%B3.jpg/960px-%D0%A2%D0%B2%D0%BE%D1%80%D0%BE%D0%B3.jpg'),
  p('eggs', 'Яйца куриные С1', DAIRY, 'pcs', 10, 'шт', 119, 129, 124, 'https://live.staticflickr.com/7099/7271305936_095e8d5dc3_b.jpg'),
  p('milk', 'Молоко 2,5 %', DAIRY, 'ml', 900, 'мл', 89, 94, 92, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a5/Glass_of_Milk_%2833657535532%29.jpg/960px-Glass_of_Milk_%2833657535532%29.jpg'),
  p('yogurt', 'Йогурт натуральный', DAIRY, 'g', 150, 'г', 79, 84, 82, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b8/Joghurt.jpg/960px-Joghurt.jpg'),
  p('parmesan', 'Сыр пармезан', DAIRY, 'g', 100, 'г', 149, 159, 154, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d1/Parmigiano_Reggiano%2C_Italien%2C_Europ%C3%A4ische_Union.jpg/960px-Parmigiano_Reggiano%2C_Italien%2C_Europ%C3%A4ische_Union.jpg'),
  p('cheese', 'Сыр твёрдый', DAIRY, 'g', 200, 'г', 179, 189, 184, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2f/International_cheese_platters.jpg/960px-International_cheese_platters.jpg'),
  p('sour-cream', 'Сметана 15 %', DAIRY, 'g', 300, 'г', 109, 114, 112, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/Smietana.JPG/960px-Smietana.JPG'),
  p('cream', 'Сливки 10 %', DAIRY, 'ml', 300, 'мл', 99, 104, 102, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/01/Milk-bottle.jpg/960px-Milk-bottle.jpg'),
  p('butter', 'Масло сливочное', DAIRY, 'g', 180, 'г', 139, 149, 144, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/45/NCI_butter.jpg/960px-NCI_butter.jpg'),
  p('kefir', 'Кефир 2,5 %', DAIRY, 'ml', 900, 'мл', 84, 89, 87, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/83/Kefir_in_a_glass.JPG/960px-Kefir_in_a_glass.JPG'),
  // Мясо и рыба
  p('chicken-filet', 'Куриное филе', MEAT, 'g', 1200, 'г', 529, 559, 539, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d0/Kotleta.JPG/960px-Kotleta.JPG'),
  p('chicken-mince', 'Фарш куриный', MEAT, 'g', 700, 'г', 299, 314, 304, 'https://live.staticflickr.com/2240/2225258882_8f3ef6be02_b.jpg'),
  p('meat-mince', 'Фарш свино-говяжий', MEAT, 'g', 700, 'г', 359, 379, 369, 'https://live.staticflickr.com/5295/5546633904_3500c0cec7_b.jpg'),
  p('beef', 'Говядина', MEAT, 'g', 500, 'г', 449, 474, 459, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/60/Standing-rib-roast.jpg/960px-Standing-rib-roast.jpg'),
  p('fish-mince', 'Рыбный фарш «Минтай»', MEAT, 'g', 600, 'г', 289, 304, 294, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/68/TubOfSurimi.jpg/960px-TubOfSurimi.jpg'),
  p('pollock', 'Минтай тушка', MEAT, 'g', 800, 'г', 329, 344, 334, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8e/Pollachius_pollachius_aquarium.jpg/960px-Pollachius_pollachius_aquarium.jpg'),
  p('salmon', 'Лосось филе', MEAT, 'g', 300, 'г', 649, 689, 659, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/24/Raw_salmon_fillets.jpg/960px-Raw_salmon_fillets.jpg'),
  p('tuna', 'Тунец консервированный', MEAT, 'g', 140, 'г', 129, 139, 134, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/21/Tuna_assortment.png/960px-Tuna_assortment.png'),
  // Овощи и фрукты
  p('potato', 'Картофель', VEG, 'g', 2000, 'г', 129, 139, 134, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/Patates.jpg/960px-Patates.jpg'),
  p('tomatoes', 'Томаты', VEG, 'g', 500, 'г', 149, 159, 154, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/89/Tomato_je.jpg/960px-Tomato_je.jpg'),
  p('mushrooms', 'Шампиньоны', VEG, 'g', 400, 'г', 139, 149, 144, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/01/ChampignonMushroom.jpg/960px-ChampignonMushroom.jpg'),
  p('broccoli', 'Брокколи замороженная', VEG, 'g', 400, 'г', 139, 144, 142, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/03/Broccoli_and_cross_section_edit.jpg/960px-Broccoli_and_cross_section_edit.jpg'),
  p('banana', 'Бананы', VEG, 'g', 1000, 'г', 109, 114, 112, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/de/Bananavarieties.jpg/960px-Bananavarieties.jpg'),
  p('onion', 'Лук репчатый', VEG, 'g', 1000, 'г', 59, 64, 62, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a2/Mixed_onions.jpg/960px-Mixed_onions.jpg'),
  p('carrot', 'Морковь', VEG, 'g', 1000, 'г', 59, 64, 62, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a2/Vegetable-Carrot-Bundle-wStalks.jpg/960px-Vegetable-Carrot-Bundle-wStalks.jpg'),
  p('greens', 'Зелень', VEG, 'g', 50, 'г', 69, 74, 72, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e4/Petroselinum.jpg/960px-Petroselinum.jpg'),
  p('cucumber', 'Огурцы', VEG, 'g', 500, 'г', 119, 129, 124, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/96/ARS_cucumber.jpg/960px-ARS_cucumber.jpg'),
  p('bell-pepper', 'Перец сладкий', VEG, 'g', 300, 'г', 119, 129, 124, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/85/Green-Yellow-Red-Pepper-2009.jpg/960px-Green-Yellow-Red-Pepper-2009.jpg'),
  p('zucchini', 'Кабачки', VEG, 'g', 600, 'г', 99, 104, 102, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/92/CSA-Striped-Zucchini.jpg/960px-CSA-Striped-Zucchini.jpg'),
  p('cabbage', 'Капуста белокочанная', VEG, 'g', 1000, 'г', 49, 54, 52, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6f/Cabbage_and_cross_section_on_white.jpg/960px-Cabbage_and_cross_section_on_white.jpg'),
  p('apple', 'Яблоки', VEG, 'g', 1000, 'г', 149, 159, 154, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a6/Pink_lady_and_cross_section.jpg/960px-Pink_lady_and_cross_section.jpg'),
  p('lemon', 'Лимоны', VEG, 'pcs', 3, 'шт', 99, 104, 102, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e4/P1030323.JPG/960px-P1030323.JPG'),
  p('avocado', 'Авокадо', VEG, 'pcs', 1, 'шт', 89, 94, 92, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f2/Persea_americana_fruit_2.JPG/960px-Persea_americana_fruit_2.JPG'),
  p('garlic', 'Чеснок', VEG, 'pcs', 3, 'шт', 59, 64, 62, 'https://live.staticflickr.com/8763/17665945114_65075c71c8_b.jpg'),
  // Бакалея и заморозка
  p('buckwheat', 'Гречка', GROCERY, 'g', 900, 'г', 109, 114, 112, 'https://live.staticflickr.com/5252/5537546457_4f85803127_b.jpg'),
  p('rice', 'Рис', GROCERY, 'g', 900, 'г', 129, 139, 134, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/88/Cooked_rice.jpg/960px-Cooked_rice.jpg'),
  p('oats', 'Овсяные хлопья', GROCERY, 'g', 500, 'г', 89, 94, 92, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/97/Rolled_oats.jpg/960px-Rolled_oats.jpg'),
  p('pasta', 'Макароны феттучине', GROCERY, 'g', 450, 'г', 119, 124, 122, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3f/%28Pasta%29_by_David_Adam_Kess_%28pic.2%29.jpg/960px-%28Pasta%29_by_David_Adam_Kess_%28pic.2%29.jpg'),
  p('oat-flour', 'Овсяная мука', GROCERY, 'g', 500, 'г', 79, 84, 82, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5f/Rye_Flour_%285811761026%29.jpg/960px-Rye_Flour_%285811761026%29.jpg'),
  p('flour', 'Мука пшеничная', GROCERY, 'g', 1000, 'г', 69, 74, 72, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5f/Rye_Flour_%285811761026%29.jpg/960px-Rye_Flour_%285811761026%29.jpg'),
  p('tomato-paste', 'Томатная паста', GROCERY, 'g', 380, 'г', 89, 94, 92, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e8/Tomato_paste_on_spoon.jpg/960px-Tomato_paste_on_spoon.jpg'),
  p('walnuts', 'Орехи грецкие', GROCERY, 'g', 100, 'г', 149, 159, 154, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b2/Walnuts_-_whole_and_open_with_halved_kernel.jpg/960px-Walnuts_-_whole_and_open_with_halved_kernel.jpg'),
  p('honey', 'Мёд', GROCERY, 'g', 250, 'г', 149, 159, 154, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cc/Runny_hunny.jpg/960px-Runny_hunny.jpg'),
  p('berries', 'Ягоды замороженные', GROCERY, 'g', 300, 'г', 199, 209, 204, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/95/Frozen_raspberries.jpg/960px-Frozen_raspberries.jpg'),
  p('oil', 'Масло растительное', GROCERY, 'ml', 900, 'мл', 129, 139, 134, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d5/Many_types_of_Oils.jpg/960px-Many_types_of_Oils.jpg'),
  p('sugar', 'Сахар', GROCERY, 'g', 900, 'г', 59, 64, 62, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3c/Sucre_blanc_cassonade_complet_rapadura.jpg/960px-Sucre_blanc_cassonade_complet_rapadura.jpg'),
  p('salt', 'Соль', GROCERY, 'g', 500, 'г', 29, 32, 31, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7c/Rock_salt_%28halitite%29_%28Billianwala_Salt_Member%2C_Salt_Range_Formation%2C_Ediacaran_to_Lower_Cambrian%3B_Khewra_Salt_Mine%2C_Salt_Range%2C_Pakistan%29_14.jpg/960px-Rock_salt_%28halitite%29_%28Billianwala_Salt_Member%2C_Salt_Range_Formation%2C_Ediacaran_to_Lower_Cambrian%3B_Khewra_Salt_Mine%2C_Salt_Range%2C_Pakistan%29_14.jpg'),
  p('soy-sauce', 'Соевый соус', GROCERY, 'ml', 250, 'мл', 139, 149, 144, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/63/Soy_sauce_2.jpg/960px-Soy_sauce_2.jpg'),
  p('beans-canned', 'Фасоль консервированная', GROCERY, 'g', 400, 'г', 89, 94, 92, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/73/Canned_beans.JPG/960px-Canned_beans.JPG'),
  p('lentils', 'Чечевица красная', GROCERY, 'g', 400, 'г', 99, 104, 102, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/da/3_types_of_lentil.jpg/960px-3_types_of_lentil.jpg'),
  p('bread', 'Хлеб пшеничный', GROCERY, 'g', 400, 'г', 49, 52, 51, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c7/Korb_mit_Br%C3%B6tchen.JPG/960px-Korb_mit_Br%C3%B6tchen.JPG'),
];

const byId = new Map(PRODUCTS.map((product) => [product.id, product]));

export function productById(id: string | undefined): Product | undefined {
  return id ? byId.get(id) : undefined;
}

/** Подбор товара по названию ингредиента — для рецептов без явного productId. */
const NAME_TO_PRODUCT: [string, string][] = [
  ['творог', 'cottage'],
  ['йогурт', 'yogurt'],
  ['кефир', 'kefir'],
  ['молоко', 'milk'],
  ['сливочн', 'cream'],
  ['сливочное масло', 'butter'],
  ['пармезан', 'parmesan'],
  ['сыр', 'cheese'],
  ['сметана', 'sour-cream'],
  ['яйц', 'eggs'],
  ['куриное филе', 'chicken-filet'],
  ['куриный', 'chicken-filet'],
  ['фарш свино', 'meat-mince'],
  ['рыбный фарш', 'fish-mince'],
  ['брокколи', 'broccoli'],
  ['ягоды', 'berries'],
  ['банан', 'banana'],
  ['орехи', 'walnuts'],
  ['мёд', 'honey'],
  ['мед', 'honey'],
  ['сахар', 'sugar'],
  ['соль', 'salt'],
  ['томатная паста', 'tomato-paste'],
  ['томаты', 'tomatoes'],
  ['томат', 'tomatoes'],
  ['зелень', 'greens'],
  ['лук', 'onion'],
  ['чеснок', 'garlic'],
  ['морковь', 'carrot'],
  ['картофель', 'potato'],
  ['шампиньоны', 'mushrooms'],
  ['грибы', 'mushrooms'],
  ['гречка', 'buckwheat'],
  ['рис', 'rice'],
  ['овсяные хлопья', 'oats'],
  ['овсяная мука', 'oat-flour'],
  ['мука', 'flour'],
  ['феттучине', 'pasta'],
  ['паста', 'pasta'],
  ['масло растительное', 'oil'],
  ['вода', ''],
];

export function productForIngredient(ingredient: Ingredient): Product | undefined {
  const direct = productById(ingredient.productId);
  if (direct) return direct;
  const lower = ingredient.name.toLowerCase();
  // Порядок важен: «масло сливочное» проверяем до «сливочн» и «масло растительное» до общих правил.
  const ordered: [string, string][] = [
    ['масло сливочное', 'butter'],
    ['сливочное масло', 'butter'],
    ['масло растительное', 'oil'],
    ['томатная паста', 'tomato-paste'],
    ['овсяная мука', 'oat-flour'],
    ['овсяные хлопья', 'oats'],
    ...NAME_TO_PRODUCT,
  ];
  const found = ordered.find(([key]) => key && lower.includes(key));
  return found ? productById(found[1]) : undefined;
}

const TABLESPOON_G: Record<string, number> = {
  sugar: 25,
  honey: 20,
  flour: 10,
  'oat-flour': 12,
  'tomato-paste': 30,
  salt: 18,
};

/** Количество ингредиента в базовой единице товара (г, мл или шт). Щепотки и «по вкусу» не покупаем. */
export function ingredientBaseQty(ingredient: Ingredient, product: Product | undefined): number {
  const unit = ingredient.unit.trim().toLowerCase();
  const qty = ingredient.qty;
  if (unit === 'щепотка' || unit === 'по вкусу' || qty <= 0) return 0;
  if (unit === 'г' || unit === 'мл' || unit === 'шт' || unit === 'зуб.') return qty;
  if (unit === 'кг' || unit === 'л') return qty * 1000;
  if (unit === 'ст. л.' || unit === 'ст.л.') {
    if (product && TABLESPOON_G[product.id] !== undefined) return qty * TABLESPOON_G[product.id];
    return qty * (product?.baseUnit === 'ml' ? 15 : 20);
  }
  if (unit === 'ч. л.' || unit === 'ч.л.') {
    if (product && TABLESPOON_G[product.id] !== undefined) return qty * (TABLESPOON_G[product.id] / 3);
    return qty * 5;
  }
  if (unit === 'уп.') return product ? qty * product.packSize : 0;
  return qty;
}

export function priceOf(product: Product, storeId: StoreId): number {
  return product.prices[storeId];
}
