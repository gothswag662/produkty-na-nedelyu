#!/usr/bin/env node
/**
 * Пробует обновить снимок цен каталога (src/data/catalog.ts) с официальных витрин.
 *
 * Важно: магазины закрывают автоматический доступ антиботом
 * (Пятёрочка отдаёт 403, Лента — 401/403, Магнит из части сетей не отвечает).
 * Поэтому скрипт по умолчанию работает в dry-run: он честно печатает статус
 * каждого магазина и пишет отчёт scripts/catalog-update-report.json,
 * но НЕ трогает каталог. Цены применяются только если витрина отдала
 * структурированные данные (JSON-LD) и был передан флаг --apply.
 *
 * Использование:
 *   npm run update-catalog            # только проверка доступности
 *   npm run update-catalog -- --apply # применить найденные цены (если нашлись)
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const apply = process.argv.includes('--apply');

const STORES = [
  { id: 'magnit', name: 'Магнит', url: 'https://magnit.ru/' },
  { id: 'pyaterochka', name: 'Пятёрочка', url: 'https://5ka.ru/' },
  { id: 'lenta', name: 'Лента', url: 'https://lenta.com/' },
];

const TIMEOUT_MS = 15000;

function extractJsonLdPrices(html) {
  const prices = [];
  const blocks = html.match(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi) ?? [];
  for (const block of blocks) {
    const jsonText = block.replace(/<script[^>]*>|<\/script>/gi, '');
    try {
      const data = JSON.parse(jsonText);
      const items = Array.isArray(data) ? data : [data];
      for (const item of items) {
        const offers = item?.offers;
        const price = offers?.price ?? offers?.[0]?.price;
        const name = item?.name;
        if (name && price) prices.push({ name: String(name), price: Number(price) });
      }
    } catch {
      /* блок не распарсился — пропускаем */
    }
  }
  return prices;
}

async function probeStore(store) {
  const report = { store: store.id, name: store.name, url: store.url, status: 'unknown' };
  try {
    const response = await fetch(store.url, {
      redirect: 'follow',
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: {
        'user-agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
        accept: 'text/html,application/xhtml+xml',
        'accept-language': 'ru-RU,ru;q=0.9',
      },
    });
    report.httpStatus = response.status;
    const html = await response.text();
    report.bytes = html.length;
    if (response.status === 401 || response.status === 403) {
      report.status = 'blocked';
      report.note = 'Магазин закрыл автоматический доступ (антибот). Снимок цен оставлен как есть.';
      return report;
    }
    if (!response.ok) {
      report.status = 'http-error';
      report.note = `Витрина ответила ${response.status}. Снимок цен оставлен как есть.`;
      return report;
    }
    const prices = extractJsonLdPrices(html);
    report.status = prices.length > 0 ? 'ok' : 'no-structured-prices';
    report.foundPrices = prices.length;
    if (prices.length === 0) {
      report.note = 'Страница открылась, но цен в структурированных данных на главной нет — нужен поиск по товарам.';
    }
    report.prices = prices.slice(0, 50);
    return report;
  } catch (error) {
    report.status = 'unreachable';
    report.note = `Не удалось достучаться: ${error?.name ?? 'error'} ${error?.message ?? ''}`.trim();
    return report;
  }
}

const reports = [];
for (const store of STORES) {
  const report = await probeStore(store);
  reports.push(report);
  console.log(`${report.store}: ${report.status}${report.httpStatus ? ` (HTTP ${report.httpStatus})` : ''} — ${report.note ?? ''}`);
}

const reportPath = join(root, 'scripts', 'catalog-update-report.json');
writeFileSync(reportPath, JSON.stringify({ checkedAt: new Date().toISOString(), stores: reports }, null, 2));
console.log(`Отчёт: ${reportPath}`);

const found = reports.filter((report) => report.prices && report.prices.length > 0);
if (!apply) {
  console.log('Dry-run: каталог не изменён. Для применения цен используйте --apply.');
} else if (found.length === 0) {
  console.log('--apply: структурированных цен не нашлось ни в одном магазине, каталог не изменён.');
} else {
  const catalogPath = join(root, 'src', 'data', 'catalog.ts');
  let source = readFileSync(catalogPath, 'utf8');
  // Точечная замена цен только для явно найденных товаров: строки вида
  // p('id', 'Название', ..., magnit, pyaterochka, lenta) — меняем нужную колонку.
  const columnByStore = { magnit: 0, pyaterochka: 1, lenta: 2 };
  let changed = 0;
  for (const report of found) {
    const column = columnByStore[report.store];
    for (const { name, price } of report.prices) {
      const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const pattern = new RegExp(`(p\\('[^']+',\\s*'${escaped}'[^)]*?,\\s*)(\\d+)(,\\s*)(\\d+)(,\\s*)(\\d+)(\\))`);
      const match = source.match(pattern);
      if (!match) continue;
      const values = [Number(match[2]), Number(match[4]), Number(match[6])];
      values[column] = Math.round(price);
      source = source.replace(pattern, `$1${values[0]}$3${values[1]}$5${values[2]}$7`);
      changed += 1;
    }
  }
  if (changed > 0) {
    const repaired = source.replace(/export const CATALOG_UPDATED_AT = '[^']+';/, `export const CATALOG_UPDATED_AT = '${new Date().toLocaleDateString('ru-RU')}';`);
    writeFileSync(catalogPath, repaired);
    console.log(`Каталог обновлён: применено цен — ${changed}.`);
  } else {
    console.log('Найденные товары не совпали с каталогом по названиям, каталог не изменён.');
  }
}
