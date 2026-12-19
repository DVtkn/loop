import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Flame, ChevronRight, X, Heart, Award, ShieldCheck, Zap } from 'lucide-react';
import { triggerHaptic } from '../../utils/haptics.ts';
import { formatRussianPlural } from './PartnerStatusCard.tsx';

interface CompatibilityAndStreakProps {
  hasCompatibilityData: boolean;
  compatibilityPercent: number;
  compatibilityStatus: string;
  streakDaysCount: number;
  onOpenPassport: () => void;
  onOpenTests: () => void;
}

export const CompatibilityAndStreak: React.FC<CompatibilityAndStreakProps> = ({
  hasCompatibilityData,
  compatibilityPercent,
  compatibilityStatus,
  streakDaysCount,
  onOpenPassport,
  onOpenTests,
}) => {
  const [showStreakModal, setShowStreakModal] = useState<boolean>(false);

  // Dynamic Flame Tier calculation (plain text, zero emoji)
  const getStreakTier = (days: number) => {
    if (days >= 30) return { label: 'Месяц подряд', next: 100, color: 'text-[var(--text)]', bg: 'bg-[var(--surface-2)]', fill: '' };
    if (days >= 7) return { label: 'Неделя подряд', next: 30, color: 'text-[var(--text)]', bg: 'bg-[var(--surface-2)]', fill: '' };
    if (days >= 3) return { label: 'Стабильный ритм', next: 7, color: 'text-[var(--text)]', bg: 'bg-[var(--surface-2)]', fill: '' };
    if (days >= 1) return { label: 'Серия открыта', next: 3, color: 'text-[var(--text)]', bg: 'bg-[var(--surface-2)]', fill: '' };
    return { label: 'Начните сегодня', next: 1, color: 'text-[var(--text-3)]', bg: 'bg-[var(--surface-2)]', fill: '' };
  };

  const currentTier = getStreakTier(streakDaysCount);

  return (
    <>
      <section id="block-2-compatibility-and-streak" className="grid grid-cols-2 gap-3">
        {/* Превью совместимости */}
        <button
          type="button"
          onClick={() => {
            triggerHaptic('light');
            if (hasCompatibilityData) {
              onOpenPassport();
            } else {
              onOpenTests();
            }
          }}
          className="p-4 rounded-2xl bg-[var(--surface-solid)] border border-[var(--divider)] hover:bg-[var(--surface-2)] flex items-center justify-between gap-2 transition-colors active:scale-[0.98] cursor-pointer text-left select-none"
          title={hasCompatibilityData ? 'Перейти в Паспорт пары' : 'Пройти первый тест для расчёта совместимости'}
        >
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="w-9 h-9 rounded-[10px] bg-[var(--surface-2)] text-[var(--text-2)] flex items-center justify-center shrink-0">
              <Heart className="w-[17px] h-[17px] stroke-[1.5]" />
            </div>
            <div className="min-w-0">
              <div className="text-[15px] font-semibold text-[var(--text)] leading-tight tabular-nums flex items-center gap-1.5">
                <span>
                  {hasCompatibilityData ? `${compatibilityPercent}%` : 'Тесты'}
                </span>
                {hasCompatibilityData && (
                  <span className="text-[12px] text-[var(--text-3)] font-normal hidden sm:inline">
                    Паспорт
                  </span>
                )}
              </div>
              <div className="text-[12px] text-[var(--text-3)] font-normal leading-snug mt-0.5 truncate">
                {hasCompatibilityData ? compatibilityStatus : 'Открыть разбор'}
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 stroke-[1.5] text-[var(--text-3)] shrink-0" />
        </button>

        {/* Стрик активности пары */}
        <button
          type="button"
          onClick={() => {
            triggerHaptic('selection');
            setShowStreakModal(true);
          }}
          className="p-4 rounded-2xl bg-[var(--surface-solid)] border border-[var(--divider)] hover:bg-[var(--surface-2)] flex items-center justify-between gap-2 transition-colors active:scale-[0.98] text-left select-none cursor-pointer"
          title="Узнать о серии пары"
        >
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="w-9 h-9 rounded-[10px] bg-[var(--surface-2)] text-[var(--text-2)] flex items-center justify-center shrink-0">
              <Flame className={`w-[17px] h-[17px] stroke-[1.5] ${streakDaysCount > 0 ? 'text-[var(--accent)]' : ''}`} />
            </div>
            <div className="min-w-0">
              <div className="text-[15px] font-semibold text-[var(--text)] leading-tight tabular-nums">
                {streakDaysCount > 0
                  ? `${streakDaysCount} ${formatRussianPlural(streakDaysCount, 'день', 'дня', 'дней')}`
                  : '0 дней'}
              </div>
              <div className="text-[12px] text-[var(--text-3)] font-normal leading-snug mt-0.5 truncate">
                {currentTier.label}
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 stroke-[1.5] text-[var(--text-3)] shrink-0" />
        </button>
      </section>

      {/* Streak Info Modal */}
      {showStreakModal && (
        <div className="fixed inset-0 z-[100] flex flex-col justify-end sm:justify-center items-center">
          <div
            onClick={() => setShowStreakModal(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity animate-fadeIn"
          />

          <div className="relative z-10 w-full max-w-md bg-[var(--surface-solid)] rounded-t-[28px] sm:rounded-3xl p-5 sm:p-6 border border-[var(--divider)] space-y-4 animate-slideUp pb-[max(1.25rem,calc(env(safe-area-inset-bottom,0px)+1rem))]">
            <div className="w-10 h-1 rounded-full bg-[var(--divider)] mx-auto sm:hidden mb-1 shrink-0" />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-[var(--surface-blush)] border border-[var(--surface-blush-border)] text-[var(--accent)] flex items-center justify-center">
                  <Flame className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-[var(--text)]">Огонь союза (Стрик)</h3>
                  <p className="text-xs text-[var(--text-2)]">Дни непрерывной близости пары</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowStreakModal(false)}
                className="w-11 h-11 rounded-full bg-[var(--stone-tint)] text-[var(--text-2)] hover:text-[var(--text)] flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Streak Counter Hero */}
            <div className="p-4 rounded-2xl bg-[var(--surface-blush)] border border-[var(--surface-blush-border)] text-center space-y-1">
              <div className="text-3xl font-semibold text-[var(--text)] tracking-tight tabular-nums">
                {streakDaysCount} {formatRussianPlural(streakDaysCount, 'день', 'дня', 'дней')}
              </div>
              <div className="text-xs font-semibold text-[var(--accent)]">
                {currentTier.label}
              </div>
              <p className="text-xs text-[var(--text-2)] pt-1 max-w-xs mx-auto">
                {streakDaysCount > 0
                  ? 'Вы поддерживаете огонёк ваших отношений активными касаниями каждый день!'
                  : 'Отправьте касание, ответьте на вопрос дня или покормите питомца, чтобы зажечь первую искру!'}
              </p>
            </div>

            {/* Rules and Milestones */}
            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-xl bg-[var(--sage-tint)] border border-[var(--sage-border)] flex items-center gap-3">
                <ShieldCheck className="w-4 h-4 text-[var(--sage-text)] shrink-0" />
                <span className="text-[var(--text-2)]">
                  Стрик защищён, пока <strong className="text-[var(--text)]">хотя бы один из вас</strong> совершает действие в Loop раз в 24 часа.
                </span>
              </div>
              <div className="p-3 rounded-xl bg-[var(--taupe-tint)] border border-[var(--taupe-border)] flex items-center gap-3">
                <Zap className="w-4 h-4 text-[var(--taupe)] shrink-0" />
                <span className="text-[var(--text-2)]">
                  Каждый день стрика даёт бонусные <strong className="text-[var(--text)]">+15 XP</strong> на развитие питомца и ранга союза.
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowStreakModal(false)}
              className="w-full min-h-[44px] py-3 px-4 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-semibold text-sm transition-colors active:scale-[0.98] cursor-pointer"
            >
              Понятно, сохраняем стрик
            </button>
          </div>
        </div>
      )}
    </>
  );
};
