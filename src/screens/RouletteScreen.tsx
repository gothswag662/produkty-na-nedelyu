import { useEffect, useRef, useState } from 'react';
import { ArrowRight, RotateCw, Sparkles } from 'lucide-react';
import { STORES, STORE_ORDER, findStore, formatRub, getPortions } from '../data/demo';
import { estimateWeekCost } from '../logic/generator';
import type { QuizState, StoreId } from '../types';
import { PrimaryButton, StoreMark, TopBar } from '../components/ui';

const WHEEL_TRANSITION_SPIN = 'transform 4.3s cubic-bezier(0.13, 0.78, 0.11, 1)';
const WHEEL_TRANSITION_SETTLE = 'transform 0.85s cubic-bezier(0.32, 0.72, 0, 1)';
const SEGMENT = 120;

function centerOf(index: number): number {
  return index * SEGMENT + SEGMENT / 2;
}

function targetModFor(index: number): number {
  return (360 - centerOf(index) + 360) % 360;
}

function normalize(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

interface RouletteScreenProps {
  storeId: StoreId | null;
  quiz: QuizState;
  onSelectStore: (storeId: StoreId) => void;
  onStart: () => void;
  onOpenSettings: () => void;
}

export function RouletteScreen({ storeId, quiz, onSelectStore, onStart, onOpenSettings }: RouletteScreenProps) {
  const [rotation, setRotation] = useState(240);
  const [spinning, setSpinning] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  // Align the wheel smoothly when the store is chosen manually (or restored from state).
  useEffect(() => {
    if (!storeId || spinning) return;
    const index = STORE_ORDER.indexOf(storeId);
    const target = targetModFor(index);
    setRotation((prev) => {
      const diff = (target - normalize(prev) + 360) % 360;
      return diff < 0.01 || diff > 359.99 ? prev : prev + diff;
    });
  }, [storeId, spinning]);

  const spin = () => {
    if (spinning) return;
    const index = Math.floor(Math.random() * STORES.length);
    const target = STORES[index];
    const targetMod = targetModFor(index);
    const diff = (targetMod - normalize(rotation) + 360) % 360;
    const turns = 5 + Math.floor(Math.random() * 2);
    setSpinning(true);
    setRotation(rotation + turns * 360 + diff);
    timerRef.current = window.setTimeout(() => {
      setSpinning(false);
      onSelectStore(target.id);
    }, 4350);
  };

  const showResult = Boolean(storeId) && !spinning;
  const store = findStore(storeId);
  const adults = quiz.adults;
  const children = quiz.children;
  const portions = getPortions(adults, children);
  const estimate = estimateWeekCost(quiz, store.id);

  return (
    <div className="screen roulette-screen">
      <div className="screen-pad">
        <TopBar onOpenSettings={onOpenSettings} />
      </div>

      <div className="roulette-head">
        <span className="eyebrow">
          <Sparkles size={13} strokeWidth={2.4} />
          Рулетка недели
        </span>
        <h1>
          Какой магазин
          <br />
          выберет неделя?
        </h1>
        <p>Крутите колесо — или выберите магазин сами. Меню и корзина подстроятся под него.</p>
      </div>

      <div className={`wheel-stage ${spinning ? 'is-spinning' : ''}`}>
        <div className="wheel-glow" aria-hidden="true" />
        <div className="wheel-pointer" aria-hidden="true">
          <svg width="30" height="34" viewBox="0 0 34 38">
            <path
              d="M17 35.5 4.6 12.8C2.7 9.2 5.3 5 9.4 5h15.2c4.1 0 6.7 4.2 4.8 7.8L17 35.5Z"
              fill="var(--ink)"
              stroke="var(--glass-border)"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <circle cx="17" cy="14" r="3.6" fill="var(--accent)" />
          </svg>
        </div>
        <div
          className="wheel"
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: spinning ? WHEEL_TRANSITION_SPIN : WHEEL_TRANSITION_SETTLE,
          }}
        >
          {STORES.map((item, index) => {
            const angle = (centerOf(index) * Math.PI) / 180;
            const radius = 31;
            const x = 50 + radius * Math.sin(angle);
            const y = 50 - radius * Math.cos(angle);
            return (
              <div
                key={item.id}
                className={`wheel-label wheel-label--${index}`}
                style={{
                  left: `${x}%`,
                  top: `${y}%`,
                  ['--label-rot' as string]: spinning ? '0deg' : `${-normalize(rotation)}deg`,
                }}
              >
                <span className="wheel-label-mark">{item.mark}</span>
                <span className="wheel-label-name">{item.name}</span>
              </div>
            );
          })}
        </div>
        <button
          type="button"
          className="wheel-hub"
          onClick={spin}
          disabled={spinning}
          aria-label={spinning ? 'Колесо крутится' : 'Крутить рулетку'}
        >
          <RotateCw size={20} strokeWidth={2.4} className={spinning ? 'spin-icon' : ''} />
          <span>{spinning ? 'Крутим…' : 'Крутить'}</span>
        </button>
      </div>

      <div className="manual-pick">
        <span className="manual-label">Или выберите вручную</span>
        <div className="manual-row">
          {STORES.map((item) => {
            const active = storeId === item.id && !spinning;
            return (
              <button
                key={item.id}
                type="button"
                className={`store-chip ${active ? 'is-active' : ''}`}
                disabled={spinning}
                aria-pressed={active}
                aria-label={item.name}
                onClick={() => onSelectStore(item.id)}
              >
                <StoreMark mark={item.mark} storeId={item.id} size={24} />
              </button>
            );
          })}
        </div>
      </div>

      {showResult ? (
        <div className="glass-card roulette-result anim-pop" key={store.id}>
          <div className="roulette-result-main">
            <StoreMark mark={store.mark} storeId={store.id} size={38} />
            <div className="roulette-result-text">
              <span className="eyebrow">Магазин на неделю</span>
              <h2 className="sr-only">{store.name}</h2>
              <p>{store.tagline} · Ижевск</p>
            </div>
          </div>
          <div className="card-divider" />
          <div className="roulette-facts">
            <div>
              <span>Режим</span>
              <strong>
                {(quiz.meals?.length ?? 3)} {(quiz.meals?.length ?? 3) === 1 ? 'приём' : 'приёма'} пищи
              </strong>
            </div>
            <div>
              <span>Семья</span>
              <strong>
                {adults} взр.{children > 0 ? ` · ${children} дет.` : ''}
              </strong>
            </div>
            <div>
              <span>Корзина</span>
              <strong>≈ {formatRub(estimate)}</strong>
            </div>
          </div>
          <div className="roulette-note">
            <span className="roulette-note-dot" />
            {portions} {portions === 1 ? 'порция' : 'порции'} на приём · {quiz.days.length} дн. в плане
          </div>
        </div>
      ) : (
        <p className="roulette-tip">{spinning ? 'Барабан крутится — удача выбирает магазин…' : 'Нажмите на центр колеса, чтобы узнать магазин недели.'}</p>
      )}

      {showResult && (
        <div className="bottom-bar">
          <div className="bottom-bar-inner">
            <PrimaryButton onClick={onStart} icon={<ArrowRight size={19} strokeWidth={2.4} />}>
              Начать планирование
            </PrimaryButton>
          </div>
        </div>
      )}
    </div>
  );
}
