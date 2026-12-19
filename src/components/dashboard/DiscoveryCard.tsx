import React, { useState } from 'react';
import { Sparkles, ChevronRight, RefreshCw, Flower2, Clock, MessageCircleHeart, Dices, Bot, Calendar } from 'lucide-react';
import { triggerHaptic } from '../../utils/haptics.ts';

export interface DiscoveryFeature {
  id: string;
  badge: string;
  title: string;
  description: string;
  cta: string;
  gradient: string;
  accentText: string;
  icon: React.ComponentType<{ className?: string }>;
  action: 'care' | 'capsules' | 'deeptalk' | 'roulette' | 'owl_together' | 'schedule';
}

const DISCOVERY_FEATURES: DiscoveryFeature[] = [
  {
    id: 'care-base',
    badge: 'Фишка Loop',
    title: 'Книга заботы пары',
    description: 'Сохраните любимые цветы, маленькие хотелки и вишлист — партнёр всегда будет знать, чем вас порадовать.',
    cta: 'Открыть Книгу заботы',
    gradient: 'from-rose-500/10 via-pink-500/5 to-transparent',
    accentText: 'text-rose-600 dark:text-rose-400',
    icon: Flower2,
    action: 'care',
  },
  {
    id: 'household-roulette',
    badge: 'Без споров',
    title: 'Рулетка честного быта',
    description: 'Не можете решить, кто моет посуду или готовит ужин? Крутите рулетку и решайте быт весело.',
    cta: 'Крутить рулетку',
    gradient: 'from-amber-500/10 via-orange-500/5 to-transparent',
    accentText: 'text-amber-600 dark:text-amber-400',
    icon: Dices,
    action: 'roulette',
  },
  {
    id: 'time-capsules',
    badge: 'На будущее',
    title: 'Капсулы времени',
    description: 'Напишите письмо или обещание друг другу, которое откроется только в важную дату.',
    cta: 'Создать капсулу',
    gradient: 'from-indigo-500/10 via-purple-500/5 to-transparent',
    accentText: 'text-indigo-600 dark:text-indigo-400',
    icon: Clock,
    action: 'capsules',
  },
  {
    id: 'deep-talk',
    badge: 'Для вечера',
    title: 'Deep Talk карточки',
    description: 'Глубокие вопросы для сближения без телефонов — с подсказкой, как лучше обсудить и отправить в чат.',
    cta: 'Вытянуть карточку',
    gradient: 'from-violet-500/10 via-fuchsia-500/5 to-transparent',
    accentText: 'text-violet-600 dark:text-violet-400',
    icon: MessageCircleHeart,
    action: 'deeptalk',
  },
  {
    id: 'owl-mediator',
    badge: 'ИИ-психолог',
    title: 'Сова в общем чате',
    description: 'Переключите чат в режим «Вместе» и нажмите «Позвать Сову» — ИИ бережно поможет договориться.',
    cta: 'Открыть чат пары',
    gradient: 'from-emerald-500/10 via-teal-500/5 to-transparent',
    accentText: 'text-emerald-600 dark:text-emerald-400',
    icon: Bot,
    action: 'owl_together',
  },
  {
    id: 'schedule-gaps',
    badge: 'Умный ритм',
    title: 'Поиск общего времени',
    description: 'Добавьте дела на день — Loop сам найдёт свободные окна, когда вы оба можете провести вечер вместе.',
    cta: 'Открыть расписание',
    gradient: 'from-sky-500/10 via-blue-500/5 to-transparent',
    accentText: 'text-sky-600 dark:text-sky-400',
    icon: Calendar,
    action: 'schedule',
  },
];

interface DiscoveryCardProps {
  onAction: (action: DiscoveryFeature['action']) => void;
}

export const DiscoveryCard: React.FC<DiscoveryCardProps> = ({ onAction }) => {
  const [index, setIndex] = useState<number>(() => new Date().getDate() % DISCOVERY_FEATURES.length);
  const feature = DISCOVERY_FEATURES[index];
  const Icon = feature.icon;

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    triggerHaptic('light');
    setIndex((prev) => (prev + 1) % DISCOVERY_FEATURES.length);
  };

  return (
    <section
      id="block-discovery-card"
      onClick={() => {
        triggerHaptic('selection');
        onAction(feature.action);
      }}
      className={`p-4 sm:p-5 rounded-[28px] bg-gradient-to-br from-[var(--surface-solid)] ${feature.gradient} border border-[var(--card-border)] hover:border-[var(--accent)]/35 shadow-[var(--card-shadow)] hover:shadow-[var(--card-shadow-hover)] flex flex-col justify-between gap-3.5 transition-all cursor-pointer group select-none relative overflow-hidden`}
    >
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--surface-2)] border border-[var(--divider)] text-[11px] font-bold ${feature.accentText}`}>
            <Sparkles className="w-3 h-3" />
            <span>Открытие дня · {feature.badge}</span>
          </div>

          <button
            type="button"
            onClick={handleNext}
            title="Показать другую функцию"
            aria-label="Показать другую функцию"
            className="w-9 h-9 rounded-full bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--divider)] flex items-center justify-center text-[var(--text-2)] hover:text-[var(--text)] transition-colors cursor-pointer shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-start gap-3">
          <div className={`w-10 h-10 rounded-2xl bg-[var(--surface-2)] border border-[var(--divider)] flex items-center justify-center shrink-0 ${feature.accentText}`}>
            <Icon className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-extrabold text-[var(--text)] leading-snug">
              {feature.title}
            </h3>
            <p className="text-xs text-[var(--text-2)] leading-relaxed mt-1">
              {feature.description}
            </p>
          </div>
        </div>
      </div>

      <div className="pt-2 border-t border-[var(--divider)] flex items-center justify-between text-xs">
        <span className={`font-bold flex items-center gap-1 ${feature.accentText}`}>
          {feature.cta}
        </span>
        <span className="w-7 h-7 rounded-full bg-[var(--surface-2)] flex items-center justify-center text-[var(--text-2)] group-hover:translate-x-0.5 transition-transform">
          <ChevronRight className="w-4 h-4" />
        </span>
      </div>
    </section>
  );
};
