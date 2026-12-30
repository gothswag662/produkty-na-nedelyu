import { useEffect, useRef, useState } from 'react';
import { Check, Sparkles } from 'lucide-react';
import { findStore } from '../data/demo';
import type { StoreId } from '../types';
import { LogoMark } from '../components/ui';

const STEPS = [
  'Смотрим, что уже есть дома',
  'Подбираем рецепты под вкусы и бюджет',
  'Сверяем цены в магазине',
  'Собираем меню и список покупок',
];

interface GeneratingScreenProps {
  storeId: StoreId;
  budget: number;
  hold?: boolean;
  onDone: () => void;
}

export function GeneratingScreen({ storeId, budget, hold = false, onDone }: GeneratingScreenProps) {
  const [done, setDone] = useState(0);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;
  const store = findStore(storeId);

  useEffect(() => {
    const timers: number[] = STEPS.map((_, index) =>
      window.setTimeout(() => setDone(index + 1), 450 + index * 520),
    );
    if (!hold) {
      timers.push(window.setTimeout(() => onDoneRef.current(), 2800));
    }
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [hold]);

  return (
    <div className="screen generating-screen">
      <div className="generating-top">
        <LogoMark size={28} />
      </div>

      <div className="generating-center">
        <div className="gen-orb" aria-hidden="true">
          <span className="gen-ring gen-ring--1" />
          <span className="gen-ring gen-ring--2" />
          <span className="gen-orbit">
            <span className="gen-orbit-dot" />
          </span>
          <span className="gen-core">
            <LogoMark size={58} />
          </span>
        </div>

        <span className="eyebrow">
          <Sparkles size={13} strokeWidth={2.4} />
          Почти готово
        </span>
        <h1 className="generating-title">Собираем меню</h1>
        <p className="generating-sub">
          {store.name} · бюджет {budget.toLocaleString('ru-RU')} ₽
        </p>

        <div className="glass-card gen-checklist">
          {STEPS.map((label, index) => {
            const isDone = index < done;
            const isActive = index === done && done < STEPS.length;
            return (
              <div
                key={label}
                className={`gen-step ${isDone ? 'is-done' : ''} ${isActive ? 'is-active' : ''}`}
              >
                <span className="gen-step-icon">
                  {isDone ? (
                    <Check size={13} strokeWidth={3.2} />
                  ) : isActive ? (
                    <span className="mini-spinner" />
                  ) : (
                    <span className="gen-pending-dot" />
                  )}
                </span>
                <span>{label}</span>
              </div>
            );
          })}
        </div>
      </div>

      <p className="generating-foot">Обычно занимает пару секунд</p>
    </div>
  );
}
