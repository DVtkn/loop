import React, { useState, useEffect, useContext, useRef } from 'react';
import { Check, Sparkles, Calendar, Clock } from 'lucide-react';
import { triggerHaptic } from '../../utils/haptics';
import { safeGetStorage, safeSetStorage, getUserStorageKey } from '../../utils/safeStorage';
import { CoupleContext } from '../../context/CoupleContext';

interface WeeklyPlanTask {
  id: string;
  day: string;
  title: string;
  duration: string;
  description: string;
  xp: number;
}

const DEFAULT_TASKS: WeeklyPlanTask[] = [
  {
    id: 'plan_mon',
    day: 'Пн',
    title: 'Утренний вопрос поддержки',
    duration: '2 мин',
    description: '«Какое главное событие ждёт тебя сегодня? Чем я могу поддержать тебя?»',
    xp: 10,
  },
  {
    id: 'plan_wed',
    day: 'Ср',
    title: 'Микро-сюрприз на языке любви',
    duration: '5 мин',
    description: 'Нежная записка в сумку, комплимент или любимый напиток без повода.',
    xp: 15,
  },
  {
    id: 'plan_fri',
    day: 'Пт',
    title: '«Бесшумное свидание» без телефонов',
    duration: '25 мин',
    description: 'Чай при свечах. Назовите 3 конкретных поступка партнёра за неделю с благодарностью.',
    xp: 25,
  },
  {
    id: 'plan_sun',
    day: 'Вс',
    title: 'Сверка пульса пары в Loop',
    duration: '3 мин',
    description: 'Отметьте чекин в приложении и обсудите, что подарило больше всего тепла.',
    xp: 20,
  },
];

interface WeeklyPlanChecklistProps {
  onTaskComplete?: (task: WeeklyPlanTask) => void;
}

export const WeeklyPlanChecklist: React.FC<WeeklyPlanChecklistProps> = ({
  onTaskComplete,
}) => {
  const coupleCtx = useContext(CoupleContext);
  const storageKey = getUserStorageKey('loop_weekly_plan_completed', coupleCtx?.currentUser?.login);
  const loadedKeyRef = useRef<string>(storageKey);

  const awardedKey = getUserStorageKey('loop_weekly_plan_awarded', coupleCtx?.currentUser?.login);

  const [completedTaskIds, setCompletedTaskIds] = useState<string[]>(() => {
    const saved = safeGetStorage<string[]>(storageKey, []);
    return Array.isArray(saved) ? saved : [];
  });
  const [awardedTaskIds, setAwardedTaskIds] = useState<string[]>(() => {
    const saved = safeGetStorage<string[]>(awardedKey, []);
    return Array.isArray(saved) ? saved : [];
  });

  useEffect(() => {
    if (loadedKeyRef.current !== storageKey) {
      loadedKeyRef.current = storageKey;
      const saved = safeGetStorage<string[]>(storageKey, []);
      setCompletedTaskIds(Array.isArray(saved) ? saved : []);
      const savedAwarded = safeGetStorage<string[]>(awardedKey, []);
      setAwardedTaskIds(Array.isArray(savedAwarded) ? savedAwarded : []);
      return;
    }
    safeSetStorage(storageKey, completedTaskIds);
  }, [completedTaskIds, storageKey, awardedKey]);

  const toggleTask = (task: WeeklyPlanTask) => {
    triggerHaptic('selection');
    const isDone = completedTaskIds.includes(task.id);
    if (isDone) {
      setCompletedTaskIds((prev) => prev.filter((id) => id !== task.id));
    } else {
      triggerHaptic('success');
      setCompletedTaskIds((prev) => [...prev, task.id]);
      if (onTaskComplete && !awardedTaskIds.includes(task.id)) {
        const nextAwarded = [...awardedTaskIds, task.id];
        setAwardedTaskIds(nextAwarded);
        safeSetStorage(awardedKey, nextAwarded);
        onTaskComplete(task);
      }
    }
  };

  const completedCount = completedTaskIds.length;
  const totalCount = DEFAULT_TASKS.length;

  return (
    <div className="p-5 sm:p-6 rounded-[28px] bg-[var(--surface)] border border-[var(--divider)] shadow-2xs space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-rose-500" />
            <h4 className="font-extrabold text-sm sm:text-base text-[var(--text)]">
              Интерактивный план работы на неделю
            </h4>
          </div>
          <p className="text-xs text-[var(--text-3)]">
            Отмечайте выполненные ритуалы для прокачки гармонии союза
          </p>
        </div>

        <span className="px-2.5 py-1 rounded-full bg-rose-500/10 text-rose-500 text-[11px] font-black border border-rose-500/20 shrink-0">
          {completedCount}/{totalCount} закрыто
        </span>
      </div>

      {/* Progress Line */}
      <div className="w-full h-1.5 rounded-full bg-[var(--stone-tint)] overflow-hidden">
        <div
          className="h-full bg-[var(--sage)] transition-all duration-500 rounded-full"
          style={{ width: `${(completedCount / totalCount) * 100}%` }}
        />
      </div>

      {/* Checklist items */}
      <div className="space-y-2.5 pt-1">
        {DEFAULT_TASKS.map((t) => {
          const isDone = completedTaskIds.includes(t.id);
          return (
            <div
              key={t.id}
              onClick={() => toggleTask(t)}
              className={`p-3.5 rounded-2xl border transition-colors cursor-pointer flex items-start gap-3 select-none ${
                isDone
                  ? 'bg-[var(--sage-tint)] border-[var(--sage-border)]'
                  : 'bg-[var(--stone-tint)] border-[var(--stone-border)] hover:bg-[var(--surface-hover)]'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 mt-0.5 transition-colors ${
                  isDone
                    ? 'bg-[var(--sage)] text-white'
                    : 'border-2 border-[var(--divider)] text-transparent'
                }`}
              >
                {isDone && <Check className="w-3.5 h-3.5 stroke-[3]" />}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold text-[var(--accent)]">{t.day}:</span>
                    <span
                      className={`text-xs font-semibold transition-all ${
                        isDone ? 'line-through text-[var(--sage-text)]' : 'text-[var(--text)]'
                      }`}
                    >
                      {t.title}
                    </span>
                    <span className="text-[10px] text-[var(--text-3)] font-medium">
                      ({t.duration})
                    </span>
                  </div>
                  <span className="text-[10px] font-semibold text-[var(--burgundy)] dark:text-[var(--coral)] bg-[var(--burgundy-tint)] border border-[var(--burgundy-border)] px-2 py-0.5 rounded-full shrink-0 tabular-nums">
                    +{t.xp} XP
                  </span>
                </div>
                <p className="text-[11px] text-[var(--text-2)] mt-0.5 leading-relaxed font-normal">
                  {t.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
