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
    },
    {
      id: 'question',
      label: 'Вопрос',
      done: hasQuestionAnswered,
      icon: MessageCircle,
      action: onOpenQuestion,
    },
    {
      id: 'pet',
      label: 'Питомец',
      done: hasPetCared,
      icon: Sparkles,
      action: onOpenPet,
    },
  ];

  return (
    <section
      id="block-daily-habit-tracker"
      className="p-4 sm:p-5 rounded-[20px] bg-[var(--surface-solid)] border border-[var(--divider)] shadow-[var(--card-shadow)] flex flex-col gap-3.5 select-none"
    >
      {/* Top Header: Title & Progress Bar */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h4 className="text-[14px] font-medium text-[var(--text)] leading-tight flex items-center gap-2">
            <span>Ритуал дня</span>
            <span className="text-[12px] font-normal text-[var(--text-3)] tabular-nums">
              {completedCount} из 3
            </span>
          </h4>
        </div>

        {/* Right side: Streak and Progress Bar */}
        <div className="flex items-center gap-2.5">
          {isAllCompleted ? (
            <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[#16A34A] dark:text-[#4CC38A]">
              <Check className="w-3.5 h-3.5 stroke-[2]" aria-hidden="true" />
              <span>Выполнено</span>
            </span>
          ) : (
            <div className="w-16 sm:w-20 h-1.5 rounded-full bg-[var(--surface-2)] overflow-hidden">
              <div
                className="h-full bg-[var(--accent)] rounded-full transition-transform duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          )}

          {streakDays > 0 && (
            <div className="flex items-center gap-1 text-[12px] font-medium text-[var(--text-3)] tabular-nums">
              <Flame className="w-3.5 h-3.5 stroke-[1.5] text-[var(--accent)]" aria-hidden="true" />
              <span>{streakDays}</span>
            </div>
          )}
        </div>
      </div>

      {/* 3 Interactive Habit Controls */}
      <div className="grid grid-cols-3 gap-2">
        {habits.map((h) => {
          const Icon = h.icon;
          return (
            <button
              key={h.id}
              type="button"
              onClick={() => {
                triggerHaptic('light');
                h.action();
              }}
              className={`h-10 px-3 rounded-[12px] border text-[13px] font-medium flex items-center justify-center gap-1.5 transition-colors active:scale-[0.98] cursor-pointer ${
                h.done
                  ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-400'
                  : 'bg-[var(--surface-2)]/70 hover:bg-[var(--surface-hover)] border-[var(--divider)] text-[var(--text-2)] hover:text-[var(--text)]'
              }`}
            >
              <span className="w-4 h-4 flex items-center justify-center shrink-0">
                {h.done ? (
                  <Check className="w-3.5 h-3.5 stroke-[2] text-[#16A34A] dark:text-[#4CC38A]" />
                ) : (
                  <Icon className="w-3.5 h-3.5 stroke-[1.5] text-[var(--text-3)]" />
                )}
              </span>
              <span className="truncate">{h.label}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
