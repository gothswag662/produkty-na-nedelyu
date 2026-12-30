import { Check, Moon, Palette, RotateCcw, Share, Smartphone, Sun } from 'lucide-react';
import { THEMES } from '../data/demo';
import type { AccentId, ThemeMode } from '../types';
import { PrimaryButton, Segmented, Sheet } from '../components/ui';

interface SettingsSheetProps {
  open: boolean;
  mode: ThemeMode;
  accent: AccentId;
  onChangeMode: (mode: ThemeMode) => void;
  onChangeAccent: (accent: AccentId) => void;
  onClose: () => void;
  onRestart: () => void;
}

export function SettingsSheet({
  open,
  mode,
  accent,
  onChangeMode,
  onChangeAccent,
  onClose,
  onRestart,
}: SettingsSheetProps) {
  return (
    <Sheet open={open} onClose={onClose} title="Настройки">
      <section className="settings-section">
        <h3 className="settings-heading">
          <Sun size={15} strokeWidth={2.3} />
          Оформление
        </h3>
        <Segmented<ThemeMode>
          value={mode}
          onChange={onChangeMode}
          ariaLabel="Светлая или тёмная тема"
          options={[
            {
              value: 'light',
              label: (
                <span className="seg-label">
                  <Sun size={15} strokeWidth={2.3} />
                  Светлая
                </span>
              ),
            },
            {
              value: 'dark',
              label: (
                <span className="seg-label">
                  <Moon size={15} strokeWidth={2.3} />
                  Тёмная
                </span>
              ),
            },
          ]}
        />
      </section>

      <section className="settings-section">
        <h3 className="settings-heading">
          <Palette size={15} strokeWidth={2.3} />
          Цветовая тема
        </h3>
        <div className="theme-grid" role="radiogroup" aria-label="Цветовая тема">
          {THEMES.map((theme) => {
            const active = accent === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                role="radio"
                aria-checked={active}
                className={`theme-tile ${active ? 'is-active' : ''}`}
                onClick={() => onChangeAccent(theme.id)}
              >
                <span
                  className="theme-swatch"
                  style={{ background: `linear-gradient(140deg, ${theme.color}, ${theme.color2})` }}
                >
                  {active && <Check size={14} strokeWidth={3.2} />}
                </span>
                <span className="theme-name">{theme.name}</span>
              </button>
            );
          })}
        </div>
        <p className="settings-note">
          По умолчанию — фиолетовый, серый, чёрный и белый. Доступно ещё пять цветовых тем; выбор сохраняется на
          устройстве.
        </p>
      </section>

      <section className="settings-section">
        <h3 className="settings-heading">
          <Smartphone size={15} strokeWidth={2.3} />
          Установка на iPhone
        </h3>
        <div className="glass-card install-card">
          <div className="install-row">
            <span className="install-num">1</span>
            <span>
              Откройте приложение в <strong>Safari</strong>
            </span>
          </div>
          <div className="install-row">
            <span className="install-num">2</span>
            <span>
              Нажмите <Share size={14} strokeWidth={2.4} className="inline-icon" /> «Поделиться» →{' '}
              <strong>«На экран „Домой“»</strong>
            </span>
          </div>
          <div className="install-row">
            <span className="install-num">3</span>
            <span>Готово — приложение откроется на весь экран, как обычное</span>
          </div>
        </div>
        <p className="settings-note">
          Цены — снимок каталога (обновляет скрипт). Фото — Wikimedia Commons/Flickr (CC&nbsp;BY/SA).
        </p>
      </section>

      <div className="settings-actions">
        <PrimaryButton
          variant="ghost"
          icon={<RotateCcw size={17} strokeWidth={2.2} />}
          onClick={onRestart}
        >
          Начать заново
        </PrimaryButton>
      </div>
    </Sheet>
  );
}
