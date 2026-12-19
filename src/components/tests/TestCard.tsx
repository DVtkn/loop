import React from 'react';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { TestCategory } from '../../types.ts';
import { getTestMeta } from './testMeta.ts';

export interface TestCardStatus {
  state: string;
  label: string;
  sublabel: string;
  isComplete: boolean;
  actionText: string;
}

export function resolveTestStatus(
  test: Partial<TestCategory>,
  partnerName: string = 'Партнёр'
): TestCardStatus {
  const isMyDone =
    test.isCompletedByMe !== undefined
      ? !!test.isCompletedByMe
      : !!test.partner1Done;
  const isPartnerDone =
    test.isCompletedByPartner !== undefined
      ? !!test.isCompletedByPartner
      : !!test.partner2Done;

  if (isMyDone && isPartnerDone) {
    return {
      state: 'BOTH_DONE',
      label: 'Оба завершили',
      sublabel: 'Смотреть инсайты',
      isComplete: true,
      actionText: 'Результаты →',
    };
  }
  if (isMyDone && !isPartnerDone) {
    return {
      state: 'WAITING_PARTNER',
      label: 'Вы прошли',
      sublabel: `Ждём ${partnerName}`,
      isComplete: false,
      actionText: 'Ответы →',
    };
  }
  if (!isMyDone && isPartnerDone) {
    return {
      state: 'PARTNER_READY',
      label: `${partnerName} прошёл(ла)`,
      sublabel: 'Пройдите для сравнения',
      isComplete: false,
      actionText: 'Пройти исследование',
    };
  }
  return {
    state: 'NOT_STARTED',
    label: 'Ещё не проходили',
    sublabel: `${test.estimatedMinutes || 5} минут`,
    isComplete: false,
    actionText: 'Пройти исследование',
  };
}

export interface TestCardProps {
  test: TestCategory;
  onClick?: () => void;
  status?: TestCardStatus;
}

export const TestCard: React.FC<TestCardProps> = ({ test, onClick = () => {}, status }) => {
  const meta = getTestMeta(test);
  const activeStatus = status || resolveTestStatus(test);

  return (
    <div
      onClick={onClick}
      className={`p-4 sm:p-5 rounded-[20px] border transition-colors cursor-pointer group space-y-3 ${
        activeStatus.state === 'PARTNER_READY'
          ? 'bg-[var(--surface-blush)] border-[var(--surface-blush-border)]'
          : activeStatus.state === 'BOTH_DONE'
          ? 'bg-[var(--sage-tint)]/60 border-[var(--sage-border)]'
          : 'bg-[var(--surface-solid)] border-[var(--divider)] hover:bg-[var(--surface-hover)]/50'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 text-[12px] text-[var(--text-3)]">
            <span className="font-medium text-[var(--text-2)]">
              {meta.categoryLabel}
            </span>
            <span>·</span>
            <span className="tabular-nums">
              {meta.estimatedMinutes} мин
            </span>
          </div>

          <h4 className="text-[15px] sm:text-base font-semibold text-[var(--text)] group-hover:text-[var(--accent)] transition-colors leading-snug">
            {meta.emotionalTitle}
          </h4>

          <div className="text-[12px] text-[var(--text-2)] font-normal">{meta.tagline}</div>
        </div>

        {/* Status Badge */}
        <div className="shrink-0 text-right">
          {activeStatus.state === 'BOTH_DONE' ? (
            <div className="px-2.5 py-1 rounded-full bg-[var(--sage-tint)] text-[var(--sage-text)] text-[11px] font-semibold flex items-center gap-1 border border-[var(--sage-border)]">
              <CheckCircle2 className="w-3.5 h-3.5 stroke-[2]" />
              <span>{activeStatus.label}</span>
            </div>
          ) : activeStatus.state === 'WAITING_PARTNER' ? (
            <div className="px-2.5 py-1 rounded-full bg-[var(--taupe-tint)] text-[var(--taupe)] text-[11px] font-semibold border border-[var(--taupe-border)]">
              {activeStatus.label}
            </div>
          ) : activeStatus.state === 'PARTNER_READY' ? (
            <div className="px-2.5 py-1 rounded-full bg-[var(--surface-solid)] text-[var(--accent)] text-[11px] font-semibold border border-[var(--surface-blush-border)] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
              <span>{activeStatus.label}</span>
            </div>
          ) : (
            <div className="text-[11px] text-[var(--stone)] font-medium bg-[var(--stone-tint)] border border-[var(--stone-border)] px-2.5 py-1 rounded-full">
              {activeStatus.label}
            </div>
          )}
        </div>
      </div>

      <p className="text-[13px] text-[var(--text-2)] leading-relaxed font-normal">
        {meta.discoveryText}
      </p>

      <div className="pt-2.5 border-t border-[var(--divider)] flex items-center justify-between gap-2 text-[12px]">
        <span className="text-[var(--text-3)] font-normal">{activeStatus.sublabel}</span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onClick();
          }}
          className={`px-3.5 py-2 min-h-[36px] rounded-xl font-semibold flex items-center gap-1 cursor-pointer transition-colors active:scale-[0.98] ${
            activeStatus.state === 'PARTNER_READY'
              ? 'bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white'
              : activeStatus.state === 'BOTH_DONE'
              ? 'bg-[var(--burgundy)] hover:bg-[var(--burgundy-hover)] text-white'
              : 'text-[var(--accent)] hover:bg-[var(--surface-blush)]'
          }`}
        >
          <span>{activeStatus.actionText.replace(/\s*→\s*$/, '')}</span>
          <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" />
        </button>
      </div>
    </div>
  );
};

