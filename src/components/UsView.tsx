import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Heart,
  Sparkles,
  Gift,
  CheckCircle2,
  Activity,
  Compass,
  Camera,
  ChevronRight,
  User,
  Calendar,
  Lock,
  MessageCircle,
  FileText,
  Clock,
  Layers,
  Image as ImageIcon,
  Flame,
  Award,
  Flower2,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import { useCouple } from '../context/CoupleContext';
import { PhotoArchive } from './PhotoArchive';
import { TimeCapsuleSection } from './TimeCapsuleSection';
import { triggerHaptic } from '../utils/haptics';
import { PageLayout } from './ui/PageLayout';
import { ColoredAvatar } from './ColoredIcon';
import { calculateCoupleAnalysis } from '../utils/psychologyEngine';
import { PartnerCareCheatSheet } from './us/PartnerCareCheatSheet';
import { DEEP_TALK_CARDS } from '../data/gamificationData';

export const UsView: React.FC = () => {
  const {
    currentPartnerId,
    coupleProfile,
    daysTogether,
    formattedTimeTogether,
    tests,
    pulseHistory,
    usSubTab,
    setUsSubTab,
    setActiveTab,
    currentUser,
    dateInvites,
    feedItems,
    challenges,
    toggleChallenge,
    smallCravings,
    wishlist,
    flowerPreferences,
  } = useCouple();

  const partner1 = coupleProfile.partner1;
  const partner2 = coupleProfile.partner2;
  const currentPartner = currentPartnerId === 'partner1' ? partner1 : partner2;
  const otherPartner = currentPartnerId === 'partner1' ? partner2 : partner1;
  const otherPartnerId = currentPartnerId === 'partner1' ? 'partner2' : 'partner1';

  const partnerFlowers = flowerPreferences?.[otherPartnerId]?.favoriteFlowers || [];

  const analysis = useMemo(() => {
    return calculateCoupleAnalysis(coupleProfile, pulseHistory, tests);
  }, [coupleProfile, pulseHistory, tests]);

  const completedTestsList = tests.filter((t) => t.partner1Done || t.partner2Done);
  const testsCompleted = completedTestsList.length;
  const totalDates = dateInvites.filter((i) => i.status === 'CONFIRMED').length;
  const feedCount = feedItems.length;
  const isPaired = !!currentUser?.partnerLogin;

  // Challenges stats
  const myCompletedChallenges = challenges.filter((c) =>
    currentPartnerId === 'partner1' ? c.partner1Completed : c.partner2Completed
  ).length;

  const partnerCompletedChallenges = challenges.filter((c) =>
    currentPartnerId === 'partner1' ? c.partner2Completed : c.partner1Completed
  ).length;

  // Safe days together & formatted text
  const validDays = Number.isFinite(daysTogether) && daysTogether > 0 ? daysTogether : 1;
  const displayTimeTogether = isPaired
    ? (!formattedTimeTogether || formattedTimeTogether.includes('NaN') ? `${validDays} дн. вместе` : formattedTimeTogether)
    : 'Подключите партнёра в профиле для синхронизации';

  // Next milestone calculation
  const nextMilestone = useMemo(() => {
    const d = validDays;
    if (d < 30) return { target: 30, text: '30 дней (первый месяц)', left: 30 - d };
    if (d < 50) return { target: 50, text: '50 дней вместе', left: 50 - d };
    if (d < 100) return { target: 100, text: '100 дней гармонии', left: 100 - d };
    if (d < 182) return { target: 182, text: 'Полгода союза', left: 182 - d };
    if (d < 365) return { target: 365, text: '1 Год любви', left: 365 - d };
    const nextHundreds = Math.ceil(d / 100) * 100;
    return { target: nextHundreds, text: `${nextHundreds} дней союза`, left: nextHundreds - d };
  }, [validDays]);

  // Daily deep talk teaser question
  const deepTalkTeaser = useMemo(() => {
    if (!DEEP_TALK_CARDS || DEEP_TALK_CARDS.length === 0) return null;
    const dayOfYear = Math.floor(Date.now() / 86400000);
    return DEEP_TALK_CARDS[dayOfYear % DEEP_TALK_CARDS.length];
  }, []);

  // 3 Unified Segments: 'passport' | 'challenges' | 'moments'
  const activeSubTab: 'passport' | 'challenges' | 'moments' =
    usSubTab === 'challenges'
      ? 'challenges'
      : usSubTab === 'moments' || usSubTab === 'photobook' || usSubTab === 'capsule'
      ? 'moments'
      : 'passport';

  const handleSegmentChange = (tab: 'passport' | 'challenges' | 'moments') => {
    triggerHaptic('selection');
    setUsSubTab(tab);
  };

  return (
    <PageLayout hideHeader>
      <div className="space-y-6 pb-6">
        
        {/* TOP 3-SEGMENTED SWITCHER: Паспорт | Испытания | Моменты */}
        <div className="bg-[var(--surface-2)] p-1 rounded-xl flex items-center gap-1 border border-[var(--divider)] select-none">
          <button
            type="button"
            onClick={() => handleSegmentChange('passport')}
            className={`flex-1 py-2 px-3 rounded-lg text-[13px] transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
              activeSubTab === 'passport'
                ? 'bg-[var(--surface-solid)] text-[var(--text)] font-medium border border-[var(--divider)]'
                : 'text-[var(--text-2)] hover:text-[var(--text)] font-normal border border-transparent'
            }`}
          >
            <Heart className="w-4 h-4 stroke-[1.5]" />
            <span>Паспорт</span>
          </button>
          <button
            type="button"
            onClick={() => handleSegmentChange('challenges')}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeSubTab === 'challenges'
                ? 'bg-[var(--surface-solid)] text-[var(--accent)] shadow-xs border border-[var(--accent)]/15 scale-102'
                : 'text-[var(--text-2)] hover:text-[var(--text)]'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Испытания</span>
            {challenges.length > 0 && (
              <span className={`text-[10px] font-black px-1.5 py-0.2 rounded-full ${
                activeSubTab === 'challenges' ? 'bg-[var(--accent)] text-white' : 'bg-[var(--surface-3)] text-[var(--text-2)]'
              }`}>
                {myCompletedChallenges}/{challenges.length}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => handleSegmentChange('moments')}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeSubTab === 'moments'
                ? 'bg-[var(--surface-solid)] text-[var(--accent)] shadow-xs border border-[var(--accent)]/15 scale-102'
                : 'text-[var(--text-2)] hover:text-[var(--text)]'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Моменты</span>
          </button>
        </div>

        {/* ============================================================ */}
        {/* TAB 1: ПАСПОРТ (СТАЖ + КРАТКИЙ СКОР СОВМЕСТИМОСТИ + КАРТОЧКИ) */}
        {/* ============================================================ */}
        {activeSubTab === 'passport' && (
          <div className="space-y-5">
            
            {/* 1. Core Editorial Hero: Days together & Couple presence */}
            <div className="p-5 sm:p-6 rounded-2xl bg-[var(--surface-solid)] border border-[var(--divider)] space-y-5">

              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-[12px] text-[var(--text-3)] font-medium">
                    Паспорт пары
                  </div>
                  <h1 className="text-2xl sm:text-[28px] font-semibold text-[var(--text)]">
                    {isPaired ? `${currentPartner.name} и ${otherPartner.name}` : 'Вы и партнёр'}
                  </h1>
                  <p className="text-[13px] text-[var(--text-2)] font-normal flex items-center gap-1.5">
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isPaired ? 'bg-[#16A34A] dark:bg-[#4CC38A]' : 'bg-[var(--text-3)]'
                      }`}
                    />
                    <span>{isPaired ? 'Синхронизация активна' : 'Ожидаем подключения партнёра'}</span>
                  </p>
                </div>

                {/* Overlapping Portraits with Glowing Ring & Heart Bridge */}
                <div className="relative flex items-center shrink-0">
                  <div className="flex items-center -space-x-3">
                    <div className="w-14 h-14 rounded-full ring-3 ring-[var(--surface-solid)] overflow-hidden bg-[var(--surface-2)] flex items-center justify-center shadow-xs">
                      <ColoredAvatar avatar={currentPartner.avatar || 'sparkles'} name={currentPartner.name} size="md" />
                    </div>
                    <div className="w-14 h-14 rounded-full ring-3 ring-[var(--surface-solid)] overflow-hidden bg-[var(--surface-2)] flex items-center justify-center shadow-xs">
                      <ColoredAvatar avatar={otherPartner.avatar || 'heart'} name={otherPartner.name} size="md" />
                    </div>
                  </div>
                  <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-[var(--accent)] flex items-center justify-center text-white ring-2 ring-[var(--surface-solid)] shadow-xs">
                    <Heart className="w-3 h-3 fill-white" />
                  </div>
                </div>
              </div>

              {/* Dominant Metric (One Accent Figure) */}
              <div className="pt-4 border-t border-[var(--divider)]">
                <div className="flex items-baseline gap-2.5">
                  <span className="text-4xl sm:text-5xl font-semibold text-[var(--accent)] tabular-nums leading-none">
                    {validDays}
                  </span>
                  <span className="text-base sm:text-lg font-medium text-[var(--text-2)]">
                    {isPaired ? 'дней вместе' : 'день в Loop'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 mt-2 flex-wrap">
                  <p className="text-[13px] text-[var(--text-2)] font-normal">
                    {displayTimeTogether}
                  </p>
                  {isPaired && nextMilestone && nextMilestone.left > 0 && (
                    <span className="text-[12px] font-normal text-[var(--text-3)] tabular-nums">
                      До {nextMilestone.text}: {nextMilestone.left} дн.
                    </span>
                  )}
                </div>
              </div>

              {/* Secondary stats inline */}
              <div className="flex items-center gap-4 text-[13px] text-[var(--text-2)] font-normal pt-3 border-t border-[var(--divider)] flex-wrap tabular-nums">
                <span className="flex items-center gap-1.5">
                  <Compass className="w-4 h-4 stroke-[1.5] text-[var(--text-3)]" />
                  <span><strong className="text-[var(--text)] font-medium">{testsCompleted}</strong> из {tests.length} тестов</span>
                </span>
                <span className="text-[var(--text-3)]">·</span>
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 stroke-[1.5] text-[var(--text-3)]" />
                  <span><strong className="text-[var(--text)] font-medium">{totalDates}</strong> свиданий</span>
                </span>
                <span className="text-[var(--text-3)]">·</span>
                <span className="flex items-center gap-1.5">
                  <Camera className="w-4 h-4 stroke-[1.5] text-[var(--text-3)]" />
                  <span><strong className="text-[var(--text)] font-medium">{feedCount}</strong> воспоминаний</span>
                </span>
              </div>
            </div>

            {/* 2. Couple Discovery Tests */}
            <div className="p-5 sm:p-6 rounded-3xl bg-[var(--surface-solid)] border border-[var(--divider)] space-y-4 shadow-[var(--card-shadow)] relative overflow-hidden">

              <div className="flex items-start justify-between gap-3 relative z-10">
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-2xl bg-[var(--surface-blush)] text-[var(--accent)] flex items-center justify-center shrink-0">
                      <Heart className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-[var(--text)]">
                        Тесты и совместимость
                      </h3>
                      <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                        {analysis.isCoupleReportReady && analysis.compatibilityScore ? (
                          <>
                            <span className="text-xs font-bold text-[var(--accent)] bg-[var(--surface-blush)] px-2.5 py-0.5 rounded-full">
                              {analysis.compatibilityScore}% совместимость
                            </span>
                            <span className="text-xs text-[var(--text-2)] font-medium">
                              {analysis.archetypeTitle}
                            </span>
                          </>
                        ) : analysis.hasData ? (
                          <>
                            <span className="text-xs font-semibold text-[var(--text-2)] bg-[var(--surface-2)] px-2.5 py-0.5 rounded-full">
                              Ждём партнёра
                            </span>
                            <span className="text-xs text-[var(--text-3)] font-medium">
                              {analysis.waitingFor ? `Ожидаем: ${analysis.waitingFor}` : 'Для парного отчёта'}
                            </span>
                          </>
                        ) : (
                          <>
                            <span className="text-xs font-semibold text-[var(--text-2)] bg-[var(--surface-2)] px-2.5 py-0.5 rounded-full">
                              Пока нет результатов
                            </span>
                            <span className="text-xs text-[var(--text-3)] font-medium">
                              Пройдите первый тест
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--text-2)] font-normal leading-relaxed pt-2">
                    Короткие тесты про языки любви, общение и общие ценности.
                  </p>
                </div>
              </div>

              {/* Progress bar of discovery */}
              <div className="space-y-1.5 relative z-10 pt-1">
                <div className="flex items-center justify-between text-xs font-medium text-[var(--text-2)]">
                  <span>Пройдено тестов</span>
                  <span className="font-semibold text-[var(--text)]">{testsCompleted} из {tests.length}</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-[var(--surface-2)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[var(--accent)] transition-all duration-500"
                    style={{ width: `${Math.min(100, Math.round((testsCompleted / (tests.length || 1)) * 100))}%` }}
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-[var(--divider)] flex items-center justify-between gap-3 flex-wrap relative z-10">
                <span className="text-xs font-medium text-[var(--text-3)]">
                  {testsCompleted === tests.length ? 'Все исследования пройдены 🎉' : `Осталось пройти: ${tests.length - testsCompleted}`}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic('selection');
                      setActiveTab('report');
                    }}
                    className="text-xs font-bold text-[var(--text-2)] hover:text-[var(--text)] px-3 py-2 rounded-xl hover:bg-[var(--surface-2)] transition-colors cursor-pointer"
                  >
                    Аналитика союза →
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic('selection');
                      setActiveTab('tests');
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--accent)] text-white text-xs font-black hover:bg-[var(--accent-hover)] active:scale-95 transition-all cursor-pointer shadow-xs"
                  >
                    <span>Исследовать</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* 3. Bento Hub: Главные пространства пары сразу на виду */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Card A: Книга заботы */}
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('selection');
                  setActiveTab('care');
                }}
                className="p-4 sm:p-5 rounded-3xl bg-[var(--surface-solid)] border border-[var(--divider)] hover:border-[var(--accent)]/40 flex flex-col justify-between gap-3 transition-all cursor-pointer text-left group shadow-[var(--card-shadow)] hover:shadow-[var(--card-shadow-hover)] relative overflow-hidden"
              >
                <div className="flex items-start justify-between gap-3 w-full relative z-10">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-2xl bg-amber-500/15 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400 flex items-center justify-center shrink-0">
                      <Gift className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[var(--text)] leading-tight">
                        Книга заботы
                      </div>
                      <div className="text-xs text-[var(--text-2)] mt-0.5 font-normal">
                        Цветы, хотелки и вишлист
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[var(--text-3)] group-hover:text-[var(--accent)] transition-transform group-hover:translate-x-0.5 shrink-0" />
                </div>
                <div className="w-full pt-2 border-t border-[var(--divider)] flex items-center justify-between text-xs text-[var(--text-2)] relative z-10">
                  <span className="font-medium text-[var(--text-2)] bg-[var(--surface-2)] px-2 py-0.5 rounded-lg text-[11px] truncate max-w-[140px]">
                    {partnerFlowers.length > 0 ? partnerFlowers[0] : 'Цветы партнёра'}
                  </span>
                  <span className="text-[11px] font-medium text-[var(--text-3)] shrink-0">
                    {smallCravings.length} · {wishlist.length}
                  </span>
                </div>
              </button>

              {/* Card B: Deep Talk карточки */}
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('selection');
                  setActiveTab('deeptalk');
                }}
                className="p-4 sm:p-5 rounded-3xl bg-[var(--surface-solid)] border border-[var(--divider)] hover:border-[var(--accent)]/40 flex flex-col justify-between gap-3 transition-all cursor-pointer text-left group shadow-[var(--card-shadow)] hover:shadow-[var(--card-shadow-hover)] relative overflow-hidden"
              >
                <div className="flex items-start justify-between gap-3 w-full relative z-10">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-2xl bg-violet-500/14 text-violet-600 dark:bg-violet-500/20 dark:text-violet-400 flex items-center justify-center shrink-0">
                      <MessageCircle className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[var(--text)] leading-tight">
                        Вопросы для двоих
                      </div>
                      <div className="text-xs text-[var(--text-2)] mt-0.5 font-normal">
                        Глубокие темы для вечера
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[var(--text-3)] group-hover:text-[var(--accent)] transition-transform group-hover:translate-x-0.5 shrink-0" />
                </div>
                <div className="w-full pt-2 border-t border-[var(--divider)] relative z-10">
                  <p className="text-[11px] text-[var(--text-2)] italic line-clamp-1">
                    {deepTalkTeaser ? `«${deepTalkTeaser.question}»` : 'Подборка вопросов для разговора'}
                  </p>
                </div>
              </button>

              {/* Card C: Капсулы времени и Фотоархив */}
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('selection');
                  handleSegmentChange('moments');
                }}
                className="p-4 sm:p-5 rounded-3xl bg-[var(--surface-solid)] border border-[var(--divider)] hover:border-[var(--accent)]/40 flex flex-col justify-between gap-3 transition-all cursor-pointer text-left group shadow-[var(--card-shadow)] hover:shadow-[var(--card-shadow-hover)] relative overflow-hidden"
              >
                <div className="flex items-start justify-between gap-3 w-full relative z-10">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-2xl bg-rose-500/14 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400 flex items-center justify-center shrink-0">
                      <Camera className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[var(--text)] leading-tight">
                        Капсулы и фото
                      </div>
                      <div className="text-xs text-[var(--text-2)] mt-0.5 font-normal">
                        Письма в будущее и архив
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[var(--text-3)] group-hover:text-[var(--accent)] transition-transform group-hover:translate-x-0.5 shrink-0" />
                </div>
                <div className="w-full pt-2 border-t border-[var(--divider)] flex items-center justify-between text-[11px] text-[var(--text-2)] relative z-10">
                  <span className="font-medium">Письма до важной даты</span>
                  <span className="font-semibold text-[var(--accent)]">Открыть</span>
                </div>
              </button>

              {/* Card D: Испытания недели */}
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('selection');
                  handleSegmentChange('challenges');
                }}
                className="p-4 sm:p-5 rounded-3xl bg-[var(--surface-solid)] border border-[var(--divider)] hover:border-[var(--accent)]/40 flex flex-col justify-between gap-3 transition-all cursor-pointer text-left group shadow-[var(--card-shadow)] hover:shadow-[var(--card-shadow-hover)] relative overflow-hidden"
              >
                <div className="flex items-start justify-between gap-3 w-full relative z-10">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-500/14 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400 flex items-center justify-center shrink-0">
                      <Sparkles className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[var(--text)] leading-tight">
                        Испытания недели
                      </div>
                      <div className="text-xs text-[var(--text-2)] mt-0.5 font-normal">
                        Небольшие совместные задания
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[var(--text-3)] group-hover:text-[var(--accent)] transition-transform group-hover:translate-x-0.5 shrink-0" />
                </div>
                <div className="w-full pt-2 border-t border-[var(--divider)] flex items-center justify-between text-[11px] text-[var(--text-2)] relative z-10">
                  <span className="font-medium">Прогресс недели</span>
                  <span className="font-semibold text-[var(--text)]">
                    {myCompletedChallenges} из {challenges.length}
                  </span>
                </div>
              </button>
            </div>

            {/* 4. Partner Care Cheat-Sheet (Психологическая памятка союза) */}
            <PartnerCareCheatSheet
              currentPartnerId={currentPartnerId}
              coupleProfile={coupleProfile}
              analysis={analysis}
              tests={tests}
            />

          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 2: ИСПЫТАНИЯ (СОВМЕСТНЫЕ ПРИВЫЧКИ И ЧЕЛЛЕНДЖИ НЕДЕЛИ) */}
        {/* ============================================================ */}
        {activeSubTab === 'challenges' && (
          <div className="space-y-4">
            
            {/* Week Progress Hero Banner */}
            <div className="p-5 sm:p-6 rounded-2xl bg-[var(--surface-solid)] border border-[var(--divider)] space-y-4">

              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-[12px] text-[var(--text-3)] font-medium">
                    Испытания недели
                  </div>
                  <h2 className="text-lg sm:text-xl font-semibold text-[var(--text)]">
                    Маленькие шаги к близости
                  </h2>
                  <p className="text-[13px] text-[var(--text-2)] leading-relaxed font-normal">
                    За каждое выполненное задание начисляется 50 XP в копилку пары
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-2xl sm:text-3xl font-semibold text-[var(--text)] tabular-nums">
                    +{myCompletedChallenges * 50}
                  </span>
                  <span className="block text-[12px] font-normal text-[var(--text-3)]">
                    XP за неделю
                  </span>
                </div>
              </div>

              {/* Weekly completion bar */}
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between text-[12px] font-normal text-[var(--text-2)] tabular-nums">
                  <span>Выполнено {myCompletedChallenges} из {challenges.length}</span>
                  <span className="font-medium text-[var(--text)]">
                    {Math.round((myCompletedChallenges / (challenges.length || 1)) * 100)}%
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-[var(--surface-2)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                    style={{ width: `${Math.min(100, Math.round((myCompletedChallenges / (challenges.length || 1)) * 100))}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Challenges list */}
            <div className="space-y-3">
              {challenges.map((c) => {
                const myDone =
                  currentPartnerId === 'partner1'
                    ? c.partner1Completed
                    : c.partner2Completed;
                const partnerDone =
                  currentPartnerId === 'partner1'
                    ? c.partner2Completed
                    : c.partner1Completed;

                return (
                  <div
                    key={c.id}
                    onClick={() => {
                      toggleChallenge(c.id);
                      triggerHaptic('success');
                    }}
                    className={`p-4 rounded-xl border transition-colors cursor-pointer flex items-center justify-between gap-3 active:scale-[0.99] ${
                      myDone
                        ? 'bg-[var(--surface-2)] border-[var(--divider)]'
                        : 'bg-[var(--surface-solid)] border-[var(--divider)] hover:bg-[var(--surface-2)]/60'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          myDone
                            ? 'bg-[#16A34A] dark:bg-[#4CC38A] text-white dark:text-[#161513]'
                            : 'bg-[var(--surface-2)] text-[var(--text-3)] border border-[var(--divider)]'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4 stroke-[1.75]" />
                      </div>
                      <div className="min-w-0">
                        <div
                          className={`text-[14px] font-medium ${
                            myDone
                              ? 'line-through text-[var(--text-3)]'
                              : 'text-[var(--text)]'
                          }`}
                        >
                          {c.title}
                        </div>
                        <div className="text-[12px] text-[var(--text-3)] flex items-center gap-2 mt-0.5 flex-wrap">
                          <span>{c.description || 'Совместное задание'}</span>
                          {partnerDone && (
                            <span className="text-[#16A34A] dark:text-[#4CC38A] font-medium">
                              · {otherPartner.name || 'Партнёр'} выполнил(а)
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <span
                      className={`text-[12px] font-medium tabular-nums shrink-0 ${
                        myDone
                          ? 'text-[#16A34A] dark:text-[#4CC38A]'
                          : 'text-[var(--text-3)]'
                      }`}
                    >
                      {myDone ? 'Готово' : '+50 XP'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 3: МОМЕНТЫ (= КАПСУЛА ВРЕМЕНИ + ФОТОЛЕНТА) */}
        {/* ============================================================ */}
        {activeSubTab === 'moments' && (
          <div className="space-y-6">
            {/* 1. Time Capsule Section */}
            <TimeCapsuleSection />

            {/* 2. Photo Archive & Shared Memories */}
            <PhotoArchive />
          </div>
        )}

      </div>
    </PageLayout>
  );
};
