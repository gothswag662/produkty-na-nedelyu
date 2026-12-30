import type { AccentId, ThemeMode } from './types';

export const MODE_IDS: ThemeMode[] = ['light', 'dark'];
export const ACCENT_IDS: AccentId[] = ['violet', 'blue', 'green', 'amber', 'rose', 'teal'];

const MODE_KEY = 'pn-mode';
const ACCENT_KEY = 'pn-accent';

export function isMode(value: unknown): value is ThemeMode {
  return typeof value === 'string' && (MODE_IDS as string[]).includes(value);
}

export function isAccent(value: unknown): value is AccentId {
  return typeof value === 'string' && (ACCENT_IDS as string[]).includes(value);
}

export function readStoredTheme(): { mode: ThemeMode; accent: AccentId } {
  let mode: ThemeMode = 'light';
  let accent: AccentId = 'violet';
  try {
    const storedMode = window.localStorage.getItem(MODE_KEY);
    const storedAccent = window.localStorage.getItem(ACCENT_KEY);
    if (isMode(storedMode)) mode = storedMode;
    if (isAccent(storedAccent)) accent = storedAccent;
  } catch {
    /* localStorage может быть недоступен — используем значения по умолчанию */
  }
  return { mode, accent };
}

export function applyTheme(mode: ThemeMode, accent: AccentId): void {
  const root = document.documentElement;
  root.dataset.mode = mode;
  root.dataset.accent = accent;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', mode === 'dark' ? '#0A0A0F' : '#F3F3F7');
}

export function saveTheme(mode: ThemeMode, accent: AccentId): void {
  try {
    window.localStorage.setItem(MODE_KEY, mode);
    window.localStorage.setItem(ACCENT_KEY, accent);
  } catch {
    /* игнорируем недоступное хранилище */
  }
}
