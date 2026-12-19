import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  Flame,
  Heart,
  Share2,
  ChevronLeft,
  ChevronRight,
  X,
  Check,
  PartyPopper,
  Zap,
  ArrowRight,
  Lock,
  MessageCircle,
} from 'lucide-react';
import { TestCategory } from '../../types.ts';
import { getTestMeta } from './testMeta.ts';
import { computePersonalTestInsight, computePairTestComparison } from '../../utils/testInsights.ts';
import { triggerHaptic } from '../../utils/haptics.ts';
import { play8BitAudio } from '../../utils/audio8Bit.ts';

interface TestStoriesModalProps {
  test: TestCategory | null;
  userAnswers?: Record<string, any>;
  partnerAnswers?: Record<string, any>;
  isPaired: boolean;
  partnerName: string;
  onViewReport: () => void;
  onViewTestResult?: () => void;
  onClose: () => void;
}

export const TestStoriesModal: React.FC<TestStoriesModalProps> = ({
  test,
  userAnswers = {},
  partnerAnswers,
  isPaired,
  partnerName = 'Партнёр',
  onViewReport,
  onViewTestResult,
  onClose,
}) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [copiedInvite, setCopiedInvite] = useState(false);

  // Sound fanfare on open (placed before early return to satisfy Rules of Hooks)
  useEffect(() => {
    if (test) {
      play8BitAudio('fanfare');
    }
  }, [test]);

  if (!test) return null;

  const meta = getTestMeta(test);
  const effectiveAnswers =
    Object.keys(userAnswers).length > 0
      ? userAnswers
      : test.partner1Answers || test.partner2Answers || {};

  const insight = computePersonalTestInsight(test, effectiveAnswers);

  const hasPartnerAnswers =
    partnerAnswers && Object.keys(partnerAnswers).length > 0
      ? true
      : !!(test.partner1Answers && test.partner2Answers);

  const comparison = hasPartnerAnswers
    ? computePairTestComparison(
        test,
        effectiveAnswers,
        partnerAnswers || test.partner2Answers || test.partner1Answers || {},
        'Ты',
        partnerName || 'Партнёр'
      )
    : null;

  const totalSlides = comparison ? 4 : 3;

  const handleNextSlide = () => {
    triggerHaptic('light');
    play8BitAudio('pop');
    if (currentSlide < totalSlides - 1) {
      setCurrentSlide((prev) => prev + 1);
    } else {
      onClose();
    }
  };

  const handlePrevSlide = () => {
    triggerHaptic('light');
    if (currentSlide > 0) {
      setCurrentSlide((prev) => prev - 1);
    }
  };

  const handleShare = () => {
    triggerHaptic('success');
    play8BitAudio('sparkle');
    const shareText = `Наш результат в исследовании «${meta.emotionalTitle}» в Loop! Архетип: ${insight.archetype} ${insight.archetypeEmoji} 💕`;

    if (navigator.share) {
      navigator.share({
        title: 'Результаты пары в Loop',
        text: shareText,
        url: window.location.origin,
      }).catch(() => {});
    } else if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(`${shareText}\n${window.location.origin}`)
        .then(() => {
          setCopiedInvite(true);
          setTimeout(() => setCopiedInvite(false), 2500);
        })
        .catch(() => {});
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex items-center justify-center p-2 sm:p-5 select-none">
        {/* Story Modal Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 24 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-md h-[92vh] max-h-[780px] bg-[#09090B] text-white rounded-[32px] border border-[#22222A] overflow-hidden flex flex-col justify-between"
        >
          {/* Stories Progress Bars Header */}
          <div className="pt-4 px-5 z-20 space-y-3">
            <div className="flex gap-1.5 items-center">
              {Array.from({ length: totalSlides }).map((_, idx) => (
                <div
                  key={`story-bar-${idx}`}
                  className="flex-1 h-1 rounded-full overflow-hidden bg-white/15 relative"
                >
                  <motion.div
                    className="h-full bg-[#E63956] rounded-full"
                    initial={false}
                    animate={{
                      width: idx < currentSlide ? '100%' : idx === currentSlide ? '100%' : '0%',
                      opacity: idx <= currentSlide ? 1 : 0,
                    }}
                    transition={{ duration: idx === currentSlide ? 0.3 : 0.15 }}
                  />
                </div>
              ))}
            </div>

            {/* Header Info */}
            <div className="flex items-center justify-between text-xs text-white/80">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#1B1B21] flex items-center justify-center text-xs">
                  {meta.categoryIcon}
                </span>
                <span className="font-semibold tracking-tight text-white/90">
                  {meta.emotionalTitle}
                </span>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-[#1B1B21] hover:bg-[#24242C] text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Invisible Touch Tap Zones for Story Navigation */}
          <div className="absolute inset-y-16 inset-x-0 flex z-10">
            <div
              className="w-1/3 h-full cursor-pointer"
              onClick={handlePrevSlide}
              title="Предыдущий слайд"
            />
            <div
              className="w-2/3 h-full cursor-pointer"
              onClick={handleNextSlide}
              title="Следующий слайд"
            />
          </div>

          {/* Slide Content Body */}
          <div className="px-6 py-4 flex-1 flex flex-col justify-center items-center text-center relative z-20 pointer-events-none">
            <AnimatePresence mode="wait">
              {/* SLIDE 0: Personal Archetype Badge */}
              {currentSlide === 0 && (
                <motion.div
                  key="slide-archetype"
                  initial={{ opacity: 0, scale: 0.9, y: 15 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: -15 }}
                  transition={{ duration: 0.28 }}
                  className="space-y-6 w-full max-w-sm pointer-events-auto"
                >
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#12211D] text-[#8AD1BE] border border-[#244038] text-xs font-semibold">
                    <Sparkles className="w-3.5 h-3.5 text-[#5EA693]" />
                    <span>+{insight.xpEarned} XP союза начислено</span>
                  </div>

                  {/* Flat Archetype Emblem */}
                  <div className="relative mx-auto w-24 h-24 rounded-3xl bg-[#221116] border border-[#441F2A] flex items-center justify-center text-5xl">
                    {insight.archetypeEmoji}
                  </div>

                  <div className="space-y-2">
                    <span className="text-[11px] font-semibold uppercase tracking-widest text-[#F47282]">
                      Твой психологический архетип
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight leading-tight">
                      «{insight.archetype}»
                    </h2>
                    <p className="text-xs font-medium text-white/70">
                      {insight.topTrait}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#131317] border border-[#22222A] text-left text-xs leading-relaxed text-white/90">
                    {insight.insight}
                  </div>
                </motion.div>
              )}

              {/* SLIDE 1: Partner Cheat Sheet */}
              {currentSlide === 1 && (
                <motion.div
                  key="slide-cheatsheet"
                  initial={{ opacity: 0, scale: 0.9, y: 15 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: -15 }}
                  transition={{ duration: 0.28 }}
                  className="space-y-5 w-full max-w-sm pointer-events-auto"
                >
                  <div className="w-16 h-16 rounded-2xl bg-[#21181C] border border-[#3B2A31] flex items-center justify-center mx-auto text-3xl">
                    💡
                  </div>

                  <div className="space-y-1">
                    <span className="text-[11px] font-semibold uppercase tracking-widest text-[#C49AA9]">
                      Секретный ключ к сердцу
                    </span>
                    <h2 className="text-2xl font-semibold text-white tracking-tight">
                      Памятка для {partnerName}
                    </h2>
                    <p className="text-xs text-white/60">
                      Как лучше всего проявлять любовь и поддержку
                    </p>
                  </div>

                  <div className="p-5 rounded-2xl bg-[#131317] border border-[#22222A] text-left text-sm leading-relaxed text-white/95 space-y-3">
                    <p>{insight.partnerTip}</p>
                    <div className="pt-3 border-t border-[#22222A] text-xs text-[#F47282] font-semibold flex items-center gap-1.5">
                      <Heart className="w-3.5 h-3.5 fill-current" />
                      <span>{partnerName} увидит эту подсказку в своём отчёте</span>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* SLIDE 2: Pair Synergy & 100% Matches (if partner answers exist) */}
              {currentSlide === 2 && comparison && (
                <motion.div
                  key="slide-synergy"
                  initial={{ opacity: 0, scale: 0.9, y: 15 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: -15 }}
                  transition={{ duration: 0.28 }}
                  className="space-y-5 w-full max-w-sm pointer-events-auto"
                >
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#221116] text-[#F47282] border border-[#441F2A] text-xs font-semibold">
                    <PartyPopper className="w-3.5 h-3.5" />
                    <span>Синхронизация ответов союза</span>
                  </div>

                  <div className="relative mx-auto w-20 h-20 rounded-2xl bg-[#221116] border border-[#441F2A] flex items-center justify-center text-4xl">
                    {comparison.coupleBadgeEmoji}
                  </div>

                  <div className="space-y-1">
                    <div className="text-3xl font-semibold text-[#F47282] tabular-nums">
                      {comparison.synergyScore}% Совпадение
                    </div>
                    <h3 className="text-xl font-semibold text-white">
                      «{comparison.coupleBadge}»
                    </h3>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#131317] border border-[#22222A] text-left text-xs leading-relaxed text-white/90 space-y-2">
                    <p className="font-medium">{comparison.synergySummary}</p>
                    <div className="text-[11px] font-semibold text-[#8AD1BE] flex items-center gap-1 pt-1 border-t border-[#22222A]">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                      <span>{comparison.matchesCount} из {comparison.totalQuestions} ответов совпали на 100%!</span>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* SLIDE 2 (Fallback if partner hasn't answered yet) */}
              {currentSlide === 2 && !comparison && (
                <motion.div
                  key="slide-waiting"
                  initial={{ opacity: 0, scale: 0.9, y: 15 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: -15 }}
                  transition={{ duration: 0.28 }}
                  className="space-y-5 w-full max-w-sm pointer-events-auto"
                >
                  <div className="w-16 h-16 rounded-2xl bg-[#241016] border border-[#4A1F2C] flex items-center justify-center mx-auto text-3xl">
                    💌
                  </div>

                  <div className="space-y-2">
                    <h2 className="text-2xl font-semibold text-white tracking-tight">
                      Ты сделал(а) первый шаг!
                    </h2>
                    <p className="text-xs text-white/70 max-w-xs leading-relaxed">
                      {isPaired
                        ? `Теперь очередь ${partnerName}! Как только ${partnerName} ответит, вам откроется совместный радар и суперсилы союза.`
                        : 'Пригласите партнёра в Loop, чтобы открыть совместную синергию и сравнить ответы!'}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#131317] border border-[#22222A] text-left text-xs text-white/90 space-y-2">
                    <div className="font-semibold flex items-center gap-1.5 text-[#C49AA9]">
                      <Lock className="w-3.5 h-3.5" />
                      <span>Ответы запечатаны</span>
                    </div>
                    <p className="text-white/70 leading-relaxed">
                      Партнёр не увидит твоих выборов до тех пор, пока не завершит тест сам. Это исключает предвзятость!
                    </p>
                  </div>
                </motion.div>
              )}

              {/* FINAL SLIDE: Action & Share Card */}
              {currentSlide === totalSlides - 1 && (
                <motion.div
                  key="slide-final"
                  initial={{ opacity: 0, scale: 0.9, y: 15 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: -15 }}
                  transition={{ duration: 0.28 }}
                  className="space-y-5 w-full max-w-sm pointer-events-auto"
                >
                  <div className="w-16 h-16 rounded-2xl bg-[#221116] border border-[#441F2A] flex items-center justify-center mx-auto text-3xl">
                    🎉
                  </div>

                  <div className="space-y-1">
                    <h2 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight">
                      Готово на сегодня!
                    </h2>
                    <p className="text-xs text-white/70">
                      Исследование завершено и сохранено в дневник отношений
                    </p>
                  </div>

                  {/* Shareable Aesthetic Preview Card */}
                  <div className="p-4 rounded-2xl bg-[#131317] border border-[#22222A] text-left space-y-2">
                    <div className="flex items-center justify-between text-xs text-white/70">
                      <span>Loop • {meta.emotionalTitle}</span>
                      <span className="font-semibold text-[#8AD1BE]">Синхронизировано</span>
                    </div>
                    <div className="text-lg font-semibold text-white">
                      {insight.archetypeEmoji} «{insight.archetype}»
                    </div>
                    <p className="text-xs text-white/80 line-clamp-2">
                      {insight.topTrait}
                    </p>
                  </div>

                  <div className="space-y-2.5 pt-2">
                    <button
                      type="button"
                      onClick={handleShare}
                      className="w-full min-h-[44px] py-3.5 px-4 rounded-xl bg-[#E63956] hover:bg-[#F24C68] text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-colors cursor-pointer"
                    >
                      <Share2 className="w-4 h-4" />
                      <span>{copiedInvite ? 'Ссылка скопирована! 💕' : 'Поделиться с любимым(ой)'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onViewReport();
                      }}
                      className="w-full min-h-[44px] py-3 px-4 rounded-xl bg-[#8C1D38] hover:bg-[#A32443] text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <span>Открыть всю аналитику союза</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Footer Controls & Slide Navigation Buttons */}
          <div className="p-5 z-20 flex items-center justify-between border-t border-white/10">
            <button
              type="button"
              onClick={handlePrevSlide}
              disabled={currentSlide === 0}
              className="px-3 py-2 rounded-xl text-xs font-semibold text-white/60 hover:text-white disabled:opacity-20 cursor-pointer transition-colors flex items-center gap-1"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Назад</span>
            </button>

            <span className="text-[11px] font-bold text-white/40">
              {currentSlide + 1} из {totalSlides}
            </span>

            <button
              type="button"
              onClick={handleNextSlide}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-white/15 hover:bg-white/25 active:scale-95 transition-all cursor-pointer flex items-center gap-1"
            >
              <span>{currentSlide === totalSlides - 1 ? 'Завершить' : 'Далее'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
