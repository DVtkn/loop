import React from 'react';
import { ChevronRight, UserPlus, CalendarHeart, Heart, Sparkles, Battery, Flame } from 'lucide-react';
import { ColoredAvatar } from '../ColoredIcon.tsx';
import {
  getBatteryTier,
  getContextualCareSuggestion,
  findCarePresetByKey,
} from '../../utils/careBatteryEngine.ts';

export function formatRussianPlural(n: number, one: string, two: string, five: string): string {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return two;
  return five;
}

export function isMoodRecent(updatedAt?: string): boolean {
  if (!updatedAt) return false;
  try {
    const d = new Date(updatedAt);
    if (isNaN(d.getTime())) return false;
    const now = new Date();
    const isSameDay = d.toDateString() === now.toDateString();
    const isWithin24Hours = now.getTime() - d.getTime() < 24 * 3600 * 1000;
    return isSameDay || isWithin24Hours;
  } catch {
    return false;
  }
}

export function formatDaysTogetherDetailed(startDateStr?: string): string | null {
  if (!startDateStr || !startDateStr.trim()) {
    return null;
  }
  try {
    const start = new Date(startDateStr);
    const now = new Date();
    if (isNaN(start.getTime())) return null;
    if (now < start) return '1 день вместе';

    let years = now.getFullYear() - start.getFullYear();
    let months = now.getMonth() - start.getMonth();
    let days = now.getDate() - start.getDate();

    if (days < 0) {
      months -= 1;
      const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
      days += prevMonth.getDate();
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }

    const parts: string[] = [];
    if (years > 0) {
      parts.push(`${years} ${formatRussianPlural(years, 'год', 'года', 'лет')}`);
    }
    if (months > 0) {
      parts.push(`${months} ${formatRussianPlural(months, 'месяц', 'месяца', 'месяцев')}`);
    }
    if (days > 0 || parts.length === 0) {
      parts.push(`${days} ${formatRussianPlural(days, 'день', 'дня', 'дней')}`);
    }

    return `${parts.join(' ')} вместе`;
  } catch {
    return null;
  }
}

export function getPartnerStatusDetails(partner: {
  name?: string;
  lastActiveAt?: string;
  gender?: string;
  login?: string;
}): {
  isOnline: boolean;
  statusText: string;
  badgeText: string;
} {
  if (!partner.lastActiveAt) {
    return {
      isOnline: false,
      statusText: 'Не в сети',
      badgeText: 'Офлайн',
    };
  }

  try {
    const last = new Date(partner.lastActiveAt);
    const now = new Date();
    if (isNaN(last.getTime())) {
      return {
        isOnline: false,
        statusText: 'Не в сети',
        badgeText: 'Офлайн',
      };
    }
    const diffMs = Math.max(0, now.getTime() - last.getTime());
    const diffSecs = Math.floor(diffMs / 1000);
    const diffMins = Math.floor(diffMs / 60000);
    const isFemale = partner.gender === 'female';

    // В сети, если последняя активность была в течение 3 минут (180 секунд)
    if (diffSecs <= 180) {
      return {
        isOnline: true,
        statusText: 'В сети',
        badgeText: 'В сети',
      };
    }

    if (diffMins < 60) {
      const displayMins = Math.max(1, diffMins);
      return {
        isOnline: false,
        statusText: `${isFemale ? 'Была' : 'Был'} ${displayMins} ${formatRussianPlural(displayMins, 'минуту', 'минуты', 'минут')} назад`,
        badgeText: `${displayMins}м назад`,
      };
    }

    const isToday = last.toDateString() === now.toDateString();
    const time = last.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    if (isToday) {
      return {
        isOnline: false,
        statusText: `${isFemale ? 'Была' : 'Был'} сегодня в ${time}`,
        badgeText: time,
      };
    }

    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    if (last.toDateString() === yesterday.toDateString()) {
      return {
        isOnline: false,
        statusText: `${isFemale ? 'Была' : 'Был'} вчера в ${time}`,
        badgeText: 'Вчера',
      };
    }

    return {
      isOnline: false,
      statusText: `${isFemale ? 'Была' : 'Был'} ${last.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}`,
      badgeText: 'Офлайн',
    };
  } catch {
    return {
      isOnline: false,
      statusText: 'Не в сети',
      badgeText: 'Офлайн',
    };
  }
}

interface PartnerStatusCardProps {
  isPaired: boolean;
  partnerName: string;
  safeOtherPartner: any;
  myPartner?: any;
  streakDaysCount?: number;
  partnerStatusInfo: {
    isOnline: boolean;
    statusText: string;
    badgeText: string;
  };
  coupleStartDate?: string;
  onOpenDetails: () => void;
  onGoToProfile: () => void;
  onSetStartDate?: () => void;
  onOpenMyStatus?: () => void;
  footer?: React.ReactNode;
}

export const PartnerStatusCard: React.FC<PartnerStatusCardProps> = ({
  isPaired,
  partnerName,
  safeOtherPartner,
  myPartner,
  streakDaysCount = 0,
  partnerStatusInfo,
  coupleStartDate,
  onOpenDetails,
  onGoToProfile,
  onSetStartDate,
  onOpenMyStatus,
  footer,
}) => {
  if (!isPaired) {
    return (
      <section
        id="block-1-partner-status-empty"
        onClick={onGoToProfile}
        className="p-4 sm:p-5 rounded-[22px] bg-[var(--surface-blush)] border border-dashed border-[var(--surface-blush-border)] flex items-center justify-between gap-3 transition-colors hover:border-[var(--accent)]/60 cursor-pointer group select-none"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-12 h-12 rounded-full bg-[var(--surface-solid)] text-[var(--accent)] flex items-center justify-center shrink-0 border border-[var(--surface-blush-border)]">
            <UserPlus className="w-6 h-6" />
          </div>
          <div className="min-w-0 flex-1 space-y-0.5">
            <div className="font-bold text-sm sm:text-base text-[var(--text)] leading-tight">Пригласить половинку</div>
            <div className="text-xs sm:text-sm text-[var(--text-2)] font-medium">
              Свяжите аккаунты для совместных тестов и вопросов дня
            </div>
          </div>
        </div>
        <ChevronRight className="w-5 h-5 text-[var(--text-3)] group-hover:text-[var(--accent)] transition-transform group-hover:translate-x-0.5 shrink-0" />
      </section>
    );
  }

  const formattedDays = formatDaysTogetherDetailed(coupleStartDate);
  const isPartnerMoodRecent = isMoodRecent(safeOtherPartner?.currentMood?.updatedAt);
  const isPartnerMoodSet = !!(safeOtherPartner?.currentMood?.label && isPartnerMoodRecent);
  const partnerEnergy =
    isPartnerMoodRecent && typeof safeOtherPartner?.currentMood?.energyLevel === 'number'
      ? safeOtherPartner.currentMood.energyLevel
      : undefined;
  const partnerCarePreset =
    isPartnerMoodRecent && safeOtherPartner?.currentMood?.careMode
      ? findCarePresetByKey(safeOtherPartner.currentMood.careMode)
      : undefined;

  const partnerBatteryTier = partnerEnergy !== undefined ? getBatteryTier(partnerEnergy) : null;
  const careSuggestion =
    partnerEnergy !== undefined
      ? getContextualCareSuggestion(
          partnerEnergy,
          safeOtherPartner?.currentMood?.careMode,
          partnerName
        )
      : null;

  const isMyMoodRecent = isMoodRecent(myPartner?.currentMood?.updatedAt);
  const myEnergy =
    isMyMoodRecent && typeof myPartner?.currentMood?.energyLevel === 'number'
      ? myPartner.currentMood.energyLevel
      : undefined;
  const myBatteryTier = myEnergy !== undefined ? getBatteryTier(myEnergy) : null;
  const myName = myPartner?.name || 'Я';

  return (
    <section
      id="block-1-partner-status"
      onClick={onOpenDetails}
      className="p-3 sm:p-5 rounded-[18px] sm:rounded-[22px] bg-[var(--surface-blush)] border border-[var(--surface-blush-border)] flex flex-col gap-2.5 sm:gap-3.5 transition-colors cursor-pointer group select-none relative"
    >
      {/* Row 1: Avatars + Partner Name/Status/Days + Compact Streak & Chevron (never overlaps on mobile) */}
      <div className="flex items-center justify-between gap-2.5 sm:gap-3 w-full z-10">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
          {/* Couple Joy: Twin Connected Avatars */}
          <div className="flex items-center shrink-0 relative">
            <div
              className="relative z-10 cursor-pointer active:scale-95 transition-transform"
              onClick={(e) => {
                if (onOpenMyStatus) {
                  e.stopPropagation();
                  onOpenMyStatus();
                }
              }}
              title="Нажмите, чтобы настроить свой заряд и настроение"
            >
              <ColoredAvatar
                avatar={myPartner?.avatar || 'heart'}
                name={myName}
                size="md"
                className="!w-9 !h-9 sm:!w-11 sm:!h-11 !rounded-xl sm:!rounded-2xl"
              />
              {myBatteryTier && (
                <span
                  className="absolute -top-1 -left-1 px-1 py-0.5 rounded-full text-[8px] font-bold border border-[var(--sage-border)] bg-[var(--sage-tint)] text-[var(--sage-text)] ring-1 ring-[var(--surface-solid)]"
                >
                  {myBatteryTier.icon}
                </span>
              )}
            </div>

            <div className="relative -mx-1.5 sm:-mx-2 z-20 flex items-center justify-center w-5 h-5 sm:w-7 sm:h-7 rounded-full bg-[var(--surface-solid)] border border-[var(--surface-blush-border)] text-[var(--accent)]">
              <Heart className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 fill-[var(--accent)]" aria-hidden="true" />
            </div>

            <div className="relative z-10">
              <ColoredAvatar
                avatar={safeOtherPartner.avatar || 'heart'}
                name={partnerName}
                size="md"
                className="!w-9 !h-9 sm:!w-11 sm:!h-11 !rounded-xl sm:!rounded-2xl"
              />
              <span
                className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full ring-2 ring-[var(--surface-blush)] ${
                  partnerStatusInfo.isOnline ? 'bg-[var(--sage)]' : 'bg-[var(--text-3)]'
                }`}
              />
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="font-semibold text-[15px] sm:text-lg text-[var(--text)] tracking-tight truncate shrink-0 max-w-[55%]">
                {partnerName}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-medium min-w-0">
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                    partnerStatusInfo.isOnline ? 'bg-[var(--sage)]' : 'bg-[var(--text-3)]'
                  }`}
                />
                <span className={`truncate ${partnerStatusInfo.isOnline ? 'text-[var(--sage-text)] font-medium' : 'text-[var(--text-3)]'}`}>
                  {partnerStatusInfo.statusText}
                </span>
              </span>
            </div>

            {formattedDays ? (
              <p className="text-[11px] sm:text-xs text-[var(--text-2)] font-medium mt-0.5 truncate">
                {formattedDays}
              </p>
            ) : (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSetStartDate?.();
                }}
                className="inline-flex items-center gap-1 text-[11px] sm:text-xs text-[var(--accent)] hover:underline font-semibold cursor-pointer mt-0.5"
              >
                <CalendarHeart className="w-3 h-3" />
                <span>Указать дату союза</span>
              </button>
            )}
          </div>
        </div>

        {/* Right Compact Badges: Streak + Details Chevron */}
        <div className="flex items-center gap-1.5 shrink-0 z-10">
          {streakDaysCount > 0 && (
            <div className="flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-[var(--burgundy-tint)] text-[var(--accent)] font-semibold text-[11px] sm:text-[12px] tabular-nums border border-[var(--surface-blush-border)] whitespace-nowrap">
              <Flame className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[var(--accent)] stroke-[2]" aria-hidden="true" />
              <span>{streakDaysCount} дн.</span>
            </div>
          )}

          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[var(--surface-solid)] text-[var(--text-3)] group-hover:text-[var(--text)] border border-[var(--surface-blush-border)] flex items-center justify-center transition-colors shrink-0">
            <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[1.75]" />
          </div>
        </div>
      </div>

      {/* Row 2: Compact Energy / Mood Chips Strip (clean wrapping, never crowds header) */}
      {(onOpenMyStatus || partnerBatteryTier || partnerCarePreset || isPartnerMoodSet) && (
        <div className="flex items-center gap-1.5 flex-wrap z-10">
          {onOpenMyStatus && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenMyStatus();
              }}
              className="inline-flex items-center gap-1.5 text-[11px] sm:text-[12px] font-semibold text-[var(--sage-text)] bg-[var(--sage-tint)] hover:opacity-90 px-2.5 py-1 rounded-full border border-[var(--sage-border)] transition-opacity cursor-pointer active:scale-[0.98]"
              title="Указать мой заряд и настроение"
            >
              <Battery className="w-3.5 h-3.5 text-[var(--sage)] stroke-[2]" aria-hidden="true" />
              <span className="tabular-nums">
                {myEnergy !== undefined ? `${myEnergy}%` : 'Указать мой заряд'}
              </span>
            </button>
          )}

          {partnerBatteryTier && partnerEnergy !== undefined && (
            <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold px-2.5 py-1 rounded-full bg-[var(--sage-tint)] text-[var(--sage-text)] border border-[var(--sage-border)]">
              <span>{partnerBatteryTier.icon}</span>
              <span className="tabular-nums">{partnerEnergy}%</span>
              <span className="opacity-85 font-medium">{partnerBatteryTier.label}</span>
            </span>
          )}

          {partnerCarePreset && (
            <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-medium text-[var(--text-2)] bg-[var(--surface-solid)] px-2.5 py-1 rounded-full border border-[var(--surface-blush-border)]">
              <span>{partnerCarePreset.icon}</span>
              <span>{partnerCarePreset.label}</span>
            </span>
          )}

          {isPartnerMoodSet && (
            <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs text-[var(--text)] font-medium bg-[var(--surface-solid)] px-2.5 py-1 rounded-full border border-[var(--surface-blush-border)]">
              <span>{safeOtherPartner.currentMood.emoji || '✨'}</span>
              <span className="text-[var(--accent)] font-semibold">{safeOtherPartner.currentMood.label}</span>
            </span>
          )}
        </div>
      )}

      {/* Contextual Care Advice Banner */}
      {careSuggestion && (
        <div className="w-full p-2 sm:p-3 rounded-xl sm:rounded-2xl flex items-center justify-between gap-2 text-[11px] sm:text-xs bg-[var(--surface-solid)] border border-[var(--surface-blush-border)] text-[var(--text)] z-10">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-sm sm:text-base shrink-0">{careSuggestion.actionIcon}</span>
            <div className="min-w-0">
              <span className="font-semibold mr-1.5">Совет заботы: {careSuggestion.headline}.</span>
              <span className="text-[var(--text-2)]">{careSuggestion.advice}</span>
            </div>
          </div>
          <span className="text-xs font-semibold text-[var(--accent)] shrink-0 hidden sm:inline-flex items-center gap-1">
            <span>{careSuggestion.actionLabel}</span>
            <span>→</span>
          </span>
        </div>
      )}

      {/* Integrated Primary Action CTA Slot (Bright Cherry Red Hug Button) */}
      {footer && (
        <div
          className="z-20"
          onClick={(e) => e.stopPropagation()}
        >
          {footer}
        </div>
      )}
    </section>
  );
};

