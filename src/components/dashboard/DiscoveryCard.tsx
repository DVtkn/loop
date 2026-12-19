import React, { useState } from 'react';
import { Sparkles, ChevronRight, RefreshCw, Flower2, Clock, MessageCircleHeart, Dices, Bot, Calendar } from 'lucide-react';
import { triggerHaptic } from '../../utils/haptics.ts';

export interface DiscoveryFeature {
  id: string;
  badge: string;
  title: string;
  description: string;
  cta: string;
  iconBg: string;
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
    iconBg: 'bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-md shadow-rose-500/30',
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
    iconBg: 'bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-md shadow-orange-500/30',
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
    iconBg: 'bg-gradient-to-br from-violet-500 to-indigo-600 text-white shadow-md shadow-violet-500/30',
    accentText: 'text-violet-600 dark:text-violet-400',
    icon: Clock,
    action: 'capsules',
  },
  {
    id: 'deep-talk',
    badge: 'Для вечера',
    title: 'Deep Talk карточки',
    description: 'Глубокие вопросы для сближения без телефонов — с подсказкой, как лучше обсудить и отправить в чат.',
    cta: 'Вытянуть карточку',
    iconBg: 'bg-gradient-to-br from-fuchsia-500 to-purple-600 text-white shadow-md shadow-fuchsia-500/30',
    accentText: 'text-purple-600 dark:text-purple-400',
    icon: MessageCircleHeart,
    action: 'deeptalk',
  },
  {
    id: 'owl-mediator',
    badge: 'ИИ-психолог',
    title: 'Сова в общем чате',
    description: 'Переключите чат в режим «Вместе» и нажмите «Позвать Сову» — ИИ бережно поможет договориться.',
    cta: 'Открыть чат пары',
    iconBg: 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/30',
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
    iconBg: 'bg-gradient-to-br from-blue-500 to-cyan-600 text-white shadow-md shadow-blue-500/30',
    accentText: 'text-blue-600 dark:text-blue-400',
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
      className="p-4 sm:p-5 rounded-3xl bg-gradient-to-br from-white via-[#FFF7F5] to-[#FFF0F6] dark:from-[var(--surface-solid)] dark:via-rose-950/20 dark:to-purple-950/25 border border-[var(--surface-blush-border)] hover:border-[var(--accent)]/60 shadow-[var(--card-shadow)] hover:shadow-[var(--card-shadow-hover)] flex flex-col justify-between gap-3.5 transition-all cursor-pointer group select-none relative overflow-hidden"
    >
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--surface-2)] border border-[var(--divider)] text-[11px] font-semibold text-[var(--text-2)]">
            <Sparkles className="w-3 h-3 text-[var(--accent)]" />
            <span>Попробуйте · {feature.badge}</span>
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
          <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${feature.iconBg}`}>
            <Icon className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-bold text-[var(--text)] leading-snug">
              {feature.title}
            </h3>
            <p className="text-xs text-[var(--text-2)] leading-relaxed mt-1">
              {feature.description}
            </p>
          </div>
        </div>
      </div>

      <div className="pt-2 border-t border-[var(--divider)] flex items-center justify-between text-xs">
        <span className="font-semibold flex items-center gap-1 text-[var(--accent)]">
          {feature.cta}
        </span>
        <span className="w-7 h-7 rounded-full bg-[var(--surface-2)] flex items-center justify-center text-[var(--text-2)] group-hover:translate-x-0.5 transition-transform">
          <ChevronRight className="w-4 h-4" />
        </span>
      </div>
    </section>
  );
};
