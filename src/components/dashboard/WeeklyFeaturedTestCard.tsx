import React, { useState } from 'react';
import { motion } from 'motion/react';
import { HeartHandshake, Sparkles, ChevronRight, CheckCircle2, Clock, Users, ArrowRight } from 'lucide-react';
import { TestCategory, PartnerId } from '../../types.ts';
import { triggerHaptic } from '../../utils/haptics.ts';
import { useCouple } from '../../context/CoupleContext.tsx';

interface WeeklyFeaturedTestCardProps {
  tests: TestCategory[];
  currentPartnerId: PartnerId;
  partnerName: string;
  onOpenTest: (test: TestCategory) => void;
  onOpenAllTests: () => void;
  onOpenPassport: () => void;
}

export const WeeklyFeaturedTestCard: React.FC<WeeklyFeaturedTestCardProps> = ({
  tests,
  currentPartnerId,
  partnerName,
  onOpenTest,
  onOpenAllTests,
  onOpenPassport,
}) => {
  const { sendTouchAction } = useCouple();
  const [reminded, setReminded] = useState(false);

  // Helper to check completion for current user and partner
  const getIsMyDone = (t: TestCategory) => {
    if (t.isCompletedByMe !== undefined) return !!t.isCompletedByMe;
    return currentPartnerId === 'partner1' ? !!t.partner1Done : !!t.partner2Done;
  };

  const getIsPartnerDone = (t: TestCategory) => {
    if (t.isCompletedByPartner !== undefined) return !!t.isCompletedByPartner;
    return currentPartnerId === 'partner1' ? !!t.partner2Done : !!t.partner1Done;
  };

  // Find the first test where either I or my partner haven't finished
  const activeTest = tests.find((t) => !(getIsMyDone(t) && getIsPartnerDone(t))) || tests[0];

  if (!activeTest) return null;

  const myDone = getIsMyDone(activeTest);
  const partnerDone = getIsPartnerDone(activeTest);
  const bothDone = myDone && partnerDone;

  const totalQuestions = activeTest.questionsCount || activeTest.questions?.length || 6;
  const estimatedMin = activeTest.estimatedMinutes || 5;

  const handleClick = () => {
    triggerHaptic('selection');
    if (bothDone) {
      onOpenPassport();
    } else if (myDone && !partnerDone) {
      if (!reminded) {
        sendTouchAction('thinking', {
          title: `Напоминание о тесте «${activeTest.title}»`,
          subtitle: 'Жду твоих ответов, чтобы открыть наш разбор 💜',
        });
        setReminded(true);
        setTimeout(() => setReminded(false), 4000);
      }
    } else {
      onOpenTest(activeTest);
    }
  };

  return (
    <section
      id="block-weekly-featured-test"
      onClick={handleClick}
      className="p-4 sm:p-5 rounded-[20px] bg-[var(--surface-solid)] border border-[var(--divider)] shadow-[var(--card-shadow)] hover:shadow-[var(--card-shadow-hover)] flex flex-col justify-between gap-3.5 transition-all cursor-pointer group select-none"
    >
      {/* Header Meta */}
      <div className="flex items-center justify-between">
        <span className="text-[12px] font-medium text-[var(--text-3)]">
          Тест недели
        </span>

        <div className="flex items-center gap-1 text-[12px] text-[var(--text-3)] font-normal tabular-nums">
          <Clock className="w-3.5 h-3.5 stroke-[1.5]" />
          <span>{estimatedMin} мин</span>
        </div>
      </div>

      {/* Test Title & Description */}
      <div className="z-10 space-y-1">
        <h3 className="text-base sm:text-lg font-black text-[var(--text)] tracking-tight leading-snug group-hover:text-[var(--accent)] transition-colors">
          {activeTest.title}
        </h3>
        <p className="text-xs text-[var(--text-2)] line-clamp-1 leading-relaxed font-medium">
          {activeTest.subtitle || activeTest.description}
        </p>
      </div>

      {/* Couple Dual Status Bar */}
      <div className="z-10 p-3 rounded-2xl bg-[var(--surface-solid)]/80 backdrop-blur-xs border border-[var(--divider)]/50 space-y-2">
        <div className="flex items-center justify-between text-xs">
          {/* My Status */}
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-[var(--text)]">Вы:</span>
            {myDone ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                <CheckCircle2 className="w-3 h-3" />
                <span>Готово</span>
              </span>
            ) : (
              <span className="inline-flex items-center text-[11px] font-semibold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full">
                Не пройдено
              </span>
            )}
          </div>

          {/* Partner Status */}
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-[var(--text)]">{partnerName}:</span>
            {partnerDone ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                <CheckCircle2 className="w-3 h-3" />
                <span>Готово</span>
              </span>
            ) : (
              <span className="inline-flex items-center text-[11px] font-semibold text-purple-600 dark:text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded-full">
                Ожидает
              </span>
            )}
          </div>
        </div>

        {/* Status Text */}
        <div className="text-[12px] text-[var(--text-3)] font-normal pt-0.5 flex items-center justify-between gap-2">
          {bothDone ? (
            <span className="text-[#16A34A] dark:text-[#4CC38A] font-medium">
              Оба завершили — разбор готов
            </span>
          ) : partnerDone && !myDone ? (
            <span className="text-[var(--accent)] font-medium">
              {partnerName} ждёт ваш ответ
            </span>
          ) : myDone && !partnerDone ? (
            <span className="text-[var(--text-2)]">
              Вы ответили, ждём {partnerName}
            </span>
          ) : (
            <span>Откройте карту близости вдвоём</span>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenAllTests();
            }}
            className="text-[var(--text-2)] hover:text-[var(--text)] font-medium text-[12px] shrink-0 cursor-pointer tabular-nums"
          >
            Все ({tests.length})
          </button>
        </div>
      </div>

      {/* Bottom CTA Button */}
      <div className="pt-0.5">
        <div
          className={`w-full py-2.5 px-4 rounded-[12px] font-medium text-[13px] flex items-center justify-between transition-colors ${
            partnerDone && !myDone
              ? 'bg-[var(--accent)] group-hover:bg-[var(--accent-hover)] text-white'
              : 'bg-[var(--surface-2)] group-hover:bg-[var(--surface-hover)] text-[var(--text)] border border-[var(--divider)]'
          }`}
        >
          <span>
            {bothDone
              ? 'Открыть радар совместимости'
              : !myDone
              ? 'Пройти тест'
              : `Напомнить ${partnerName}`}
          </span>
          <ChevronRight
            className={`w-4 h-4 stroke-[1.75] ${
              partnerDone && !myDone ? 'text-white/90' : 'text-[var(--text-3)]'
            }`}
          />
        </div>
      </div>
    </section>
  );
};
