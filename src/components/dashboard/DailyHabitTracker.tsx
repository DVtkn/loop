import React from 'react';
import { motion } from 'motion/react';
import { Heart, MessageCircle, Sparkles, Check, Flame } from 'lucide-react';
import { triggerHaptic } from '../../utils/haptics.ts';

interface DailyHabitTrackerProps {
  hasHugSent: boolean;
  hasQuestionAnswered: boolean;
  hasPetCared: boolean;
  streakDays: number;
  onOpenQuestion: () => void;
  onOpenPet: () => void;
  onSendHug: () => void;
}

export const DailyHabitTracker: React.FC<DailyHabitTrackerProps> = ({
  hasHugSent,
  hasQuestionAnswered,
  hasPetCared,
  streakDays,
  onOpenQuestion,
  onOpenPet,
  onSendHug,
}) => {
  const completedCount = (hasHugSent ? 1 : 0) + (hasQuestionAnswered ? 1 : 0) + (hasPetCared ? 1 : 0);
  const isAllCompleted = completedCount === 3;
  const progressPercent = Math.round((completedCount / 3) * 100);

  const habits = [
    {
      id: 'hug',
      label: 'Касание',
      done: hasHugSent,
      icon: Heart,
      action: onSendHug,
      color: 'text-rose-500',
      bgDone: 'bg-[var(--accent)] border-[var(--accent)] text-white font-bold shadow-xs',
      bgIdle: 'bg-[#FFE8EE] hover:bg-[#FFD9E3] dark:bg-rose-950/35 dark:hover:bg-rose-950/50 border-rose-300/70 dark:border-rose-500/30 text-rose-700 dark:text-rose-200',
    },
    {
      id: 'question',
      label: 'Вопрос',
      done: hasQuestionAnswered,
      icon: MessageCircle,
      action: onOpenQuestion,
      color: 'text-amber-600 dark:text-amber-400',
      bgDone: 'bg-orange-500 border-orange-500 text-white font-bold shadow-xs',
      bgIdle: 'bg-[#FFF4DC] hover:bg-[#FFE8B8] dark:bg-amber-950/35 dark:hover:bg-amber-950/50 border-amber-300/75 dark:border-amber-500/30 text-amber-800 dark:text-amber-200',
    },
    {
      id: 'pet',
      label: 'Питомец',
      done: hasPetCared,
      icon: Sparkles,
      action: onOpenPet,
      color: 'text-emerald-600 dark:text-emerald-400',
      bgDone: 'bg-emerald-600 border-emerald-600 text-white font-bold shadow-xs',
      bgIdle: 'bg-[#E3FCEF] hover:bg-[#C6F6D5] dark:bg-emerald-950/35 dark:hover:bg-emerald-950/50 border-emerald-300/75 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-200',
    },
  ];

  return (
    <section
      id="block-daily-habit-tracker"
      className="p-4 rounded-3xl bg-[var(--surface-solid)] border border-[var(--divider)] shadow-[var(--card-shadow)] flex flex-col gap-3 select-none"
    >
      {/* Top Header: Title & Progress Bar */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-xl bg-[var(--accent)] text-white flex items-center justify-center shrink-0">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          </div>
          <h4 className="text-xs sm:text-sm font-bold text-[var(--text)] leading-tight flex items-center gap-1.5">
            <span>Ритуал дня</span>
            <span className="text-xs font-bold text-[var(--accent)] tabular-nums">
              {completedCount}/3
            </span>
          </h4>
        </div>

        {/* Right side: Streak and Progress Bar */}
        <div className="flex items-center gap-2">
          {isAllCompleted ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-600 text-white font-bold text-[11px]">
              <Check className="w-3 h-3 stroke-[2.8]" aria-hidden="true" />
              <span>Выполнено</span>
            </span>
          ) : (
            <div className="w-16 sm:w-20 h-2.5 rounded-full bg-[var(--surface-2)] overflow-hidden border border-[var(--divider)]">
              <div
                className="h-full bg-[var(--accent)] rounded-full transition-all duration-500"
                style={{ width: `${Math.max(progressPercent, 8)}%` }}
              />
            </div>
          )}

          {streakDays > 0 && (
            <div className="flex items-center gap-1 text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-500/12 px-2 py-0.5 rounded-full tabular-nums">
              <Flame className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
              <span>{streakDays}</span>
            </div>
          )}
        </div>
      </div>

      {/* 3 Interactive Habit Pills */}
      <div className="grid grid-cols-3 gap-2">
        {habits.map((h) => {
          const Icon = h.icon;
          return (
            <motion.button
              key={h.id}
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                triggerHaptic('light');
                h.action();
              }}
              className={`min-h-[42px] py-2 px-2.5 rounded-2xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-2xs ${
                h.done ? h.bgDone : h.bgIdle
              }`}
            >
              <div className="w-4 h-4 rounded-full flex items-center justify-center shrink-0">
                {h.done ? (
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                ) : (
                  <Icon className={`w-3.5 h-3.5 ${h.color}`} />
                )}
              </div>
              <span className="truncate">{h.label}</span>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
};
