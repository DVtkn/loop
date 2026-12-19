import React from 'react';
import { Activity, Heart, CheckCircle2, Sparkles, Calendar, ChevronRight } from 'lucide-react';
import { triggerHaptic } from '../../utils/haptics.ts';

interface FeedItem {
  id?: string;
  author?: string;
  type?: string;
  title: string;
  subtitle?: string;
  timeAgo?: string;
}

interface UpcomingDate {
  status?: string;
  chosenDate?: string;
  chosenTime?: string;
  chosenLocation?: string;
  invitationNote?: string;
}

interface PairEventsFeedProps {
  isPaired: boolean;
  feedItems: FeedItem[];
  questionAnswer?: string | null;
  scheduleSummary: {
    badge: string;
    badgeClass: string;
    title: string;
    subtitle: string;
  };
  upcomingDate?: UpcomingDate;
  onOpenSchedule: () => void;
  onOpenDates: () => void;
}

export const PairEventsFeed: React.FC<PairEventsFeedProps> = ({
  isPaired,
  feedItems,
  questionAnswer,
  scheduleSummary,
  upcomingDate,
  onOpenSchedule,
  onOpenDates,
}) => {
  return (
    <div className="space-y-4">
      {/* 1. Feed / Recent Event */}
      <section className="space-y-2">
        <div className="p-4 sm:p-5 rounded-[20px] bg-[var(--surface-solid)] border border-[var(--divider)] shadow-[var(--card-shadow)] space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 stroke-[1.75] text-[var(--text-3)]" />
              <h4 className="text-[13px] font-medium text-[var(--text-2)]">
                {isPaired ? 'События пары сегодня' : 'События сегодня'}
              </h4>
            </div>
            <span className="text-[12px] text-[var(--text-3)] font-normal">
              {feedItems.length > 0 ? feedItems[0].timeAgo || 'Недавно' : 'Сегодня'}
            </span>
          </div>

          {feedItems.length > 0 ? (
            <div className="flex items-start gap-3 p-3 rounded-[12px] bg-[var(--surface-2)]/70 border border-[var(--divider)]">
              <div className="w-8 h-8 rounded-[10px] bg-[var(--surface-blush)] text-[var(--accent)] flex items-center justify-center shrink-0 mt-0.5">
                <Heart className="w-4 h-4 fill-[var(--accent)]" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium text-[var(--text)] leading-snug">{feedItems[0].title}</p>
                <p className="text-[12px] text-[var(--text-2)] mt-0.5 line-clamp-2">{feedItems[0].subtitle}</p>
              </div>
            </div>
          ) : questionAnswer ? (
            <div className="flex items-start gap-3 p-3 rounded-[12px] bg-[var(--sage-tint)] border border-[var(--sage-border)]">
              <div className="w-8 h-8 rounded-[10px] bg-[var(--surface-solid)] text-[var(--sage-text)] border border-[var(--sage-border)] flex items-center justify-center shrink-0 mt-0.5">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium text-[var(--text)] leading-snug">Ответ на вопрос дня сохранён</p>
                <p className="text-[12px] text-[var(--text-2)] mt-0.5 line-clamp-2">«{questionAnswer}»</p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2.5 p-3 rounded-[12px] bg-[var(--surface-2)]/50 border border-[var(--divider)] text-[var(--text-3)]">
              <Sparkles className="w-4 h-4 stroke-[1.5] shrink-0" />
              <span className="text-[13px] font-normal">Сегодня пока без общих событий</span>
            </div>
          )}
        </div>
      </section>

      {/* 2. Our Plans / Schedule Synchronization */}
      <section
        onClick={() => {
          triggerHaptic('light');
          onOpenSchedule();
        }}
        className="p-4 sm:p-5 rounded-[20px] bg-[var(--surface-solid)] border border-[var(--divider)] shadow-[var(--card-shadow)] hover:shadow-[var(--card-shadow-hover)] flex items-center justify-between gap-3 transition-all cursor-pointer group select-none"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-[12px] bg-[var(--surface-2)] text-[var(--text-2)] flex items-center justify-center shrink-0">
            <Calendar className="w-[18px] h-[18px] stroke-[1.75]" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h4 className="text-[14px] font-semibold text-[var(--text)] leading-tight">{scheduleSummary.title}</h4>
              <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${scheduleSummary.badgeClass}`}>
                {scheduleSummary.badge}
              </span>
            </div>
            <p className="text-[12px] text-[var(--text-2)] mt-0.5 line-clamp-1">{scheduleSummary.subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-1 text-[12px] font-medium text-[var(--text-2)] group-hover:text-[var(--text)] transition-colors shrink-0">
          <span className="hidden sm:inline">Открыть</span>
          <ChevronRight className="w-4 h-4 stroke-[1.75] text-[var(--text-3)]" />
        </div>
      </section>

      {/* 3. Next Planned Date (if any) */}
      {upcomingDate && (
        <section
          onClick={onOpenDates}
          className="p-4 sm:p-5 rounded-[20px] bg-[var(--surface-solid)] border border-[var(--divider)] shadow-[var(--card-shadow)] hover:shadow-[var(--card-shadow-hover)] flex items-center justify-between gap-3 transition-all cursor-pointer group select-none"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-[12px] bg-[var(--surface-blush)] text-[var(--accent)] flex items-center justify-center shrink-0">
              <Calendar className="w-[18px] h-[18px] stroke-[1.75]" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h4 className="text-[14px] font-semibold text-[var(--text)] leading-tight">Ближайшее свидание</h4>
                <span className="text-[11px] font-semibold text-[var(--accent)] bg-[var(--surface-blush)] border border-[var(--surface-blush-border)] px-2 py-0.5 rounded-full">
                  {upcomingDate.status === 'CONFIRMED' ? 'Подтверждено' : 'Запланировано'}
                </span>
              </div>
              <p className="text-[12px] text-[var(--text-2)] mt-0.5">
                {upcomingDate.chosenDate
                  ? `${upcomingDate.chosenDate}${upcomingDate.chosenTime ? ` в ${upcomingDate.chosenTime}` : ''} · `
                  : ''}
                {upcomingDate.chosenLocation || upcomingDate.invitationNote || 'Особенный вечер для двоих'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 text-[12px] font-medium text-[var(--text-2)] group-hover:text-[var(--text)] transition-colors shrink-0">
            <span className="hidden sm:inline">Открыть</span>
            <ChevronRight className="w-4 h-4 stroke-[1.75] text-[var(--text-3)]" />
          </div>
        </section>
      )}
    </div>
  );
};
