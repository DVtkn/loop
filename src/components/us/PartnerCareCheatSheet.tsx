import React, { useState } from 'react';
import {
  Heart,
  Shield,
  MessageCircle,
  Smile,
  Copy,
  Check,
  Send,
} from 'lucide-react';
import { triggerHaptic } from '../../utils/haptics.ts';
import { CoupleProfile, PartnerId, TestCategory } from '../../types.ts';
import { DeepCoupleAnalysis } from '../../utils/psychologyEngine.ts';
import { useCouple } from '../../context/CoupleContext.tsx';

interface PartnerCareCheatSheetProps {
  currentPartnerId: PartnerId;
  coupleProfile: CoupleProfile;
  analysis: DeepCoupleAnalysis;
  tests: TestCategory[];
}

export const PartnerCareCheatSheet: React.FC<PartnerCareCheatSheetProps> = ({
  currentPartnerId,
  coupleProfile,
  analysis,
}) => {
  const { currentUser, sendPartnerMessage, triggerConfetti, flowerPreferences, smallCravings } = useCouple();
  const isPaired = Boolean(currentUser?.partnerLogin);
  const [viewTarget, setViewTarget] = useState<'aboutPartner' | 'aboutMe'>(isPaired ? 'aboutPartner' : 'aboutMe');
  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const [sentSection, setSentSection] = useState<string | null>(null);

  const isPartner1 = currentPartnerId === 'partner1';
  const myProfile = isPartner1 ? coupleProfile.partner1 : coupleProfile.partner2;
  const partnerProfile = isPartner1 ? coupleProfile.partner2 : coupleProfile.partner1;

  // Guard against stale/self name ever appearing as partner name
  const rawPartnerName = partnerProfile?.name?.trim() || '';
  const myName = (currentUser?.name || myProfile?.name || '').trim();
  const isInvalidPartnerName =
    !rawPartnerName ||
    rawPartnerName === 'Партнёр не подключён' ||
    rawPartnerName === 'Партнёр 1' ||
    rawPartnerName === 'Партнёр 2' ||
    (myName && rawPartnerName.toLowerCase() === myName.toLowerCase() && (partnerProfile?.login || '').toLowerCase() === (currentUser?.login || '').toLowerCase());

  const partnerName = isInvalidPartnerName
    ? (currentUser?.partnerLogin ? `@${currentUser.partnerLogin}` : 'партнёра')
    : rawPartnerName;

  const subjectPsych =
    viewTarget === 'aboutPartner'
      ? (isPartner1 ? analysis.partner2Profile : analysis.partner1Profile)
      : (isPartner1 ? analysis.partner1Profile : analysis.partner2Profile);

  const otherPartnerId: PartnerId = isPartner1 ? 'partner2' : 'partner1';
  const targetId: PartnerId = viewTarget === 'aboutPartner' ? otherPartnerId : currentPartnerId;
  const targetFlowers = flowerPreferences?.[targetId]?.favoriteFlowers?.filter(Boolean) || [];
  const targetCravings = (smallCravings || [])
    .filter((c) => !c.fulfilled && (viewTarget === 'aboutPartner' ? c.addedBy === otherPartnerId : c.addedBy === currentPartnerId))
    .slice(0, 2)
    .map((c) => c.title);

  const isAboutPartner = viewTarget === 'aboutPartner';

  const cards = [
    {
      key: 'love',
      icon: Heart,
      iconStyle: 'bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-sm shadow-rose-500/30',
      cardBg: 'bg-gradient-to-br from-rose-50/95 to-pink-50/70 dark:from-rose-950/35 dark:to-pink-950/20 border-rose-200/90 dark:border-rose-500/25',
      labelColor: 'text-rose-600 dark:text-rose-300',
      tipBg: 'bg-white/90 dark:bg-rose-950/40 border-rose-200/80 dark:border-rose-500/25',
      label: subjectPsych.topLoveLanguage && !subjectPsych.topLoveLanguage.includes('Ожидает')
        ? subjectPsych.topLoveLanguage
        : 'Язык любви',
      title: isAboutPartner ? 'Как проявить тепло' : 'Как я чувствую заботу',
      body: isAboutPartner
        ? `Для ${partnerName} важнее всего живое внимание без телефона, слова поддержки и спокойное время вдвоём.`
        : 'Мне важно нераздельное внимание, искренние слова поддержки и небольшие знаки заботы в течение дня.',
      tipTitle: isAboutPartner ? 'Что сделать сегодня' : 'Что можно сказать партнёру',
      tipText: isAboutPartner
        ? 'Спросите вечером: «Что сегодня порадовало тебя больше всего?» и просто выслушайте.'
        : 'Мне очень приятно, когда мы проводим хотя бы 15 минут вечером без телефонов.',
    },
    {
      key: 'stress',
      icon: Shield,
      iconStyle: 'bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-sm shadow-blue-500/30',
      cardBg: 'bg-gradient-to-br from-sky-50/95 to-blue-50/70 dark:from-sky-950/35 dark:to-blue-950/20 border-sky-200/90 dark:border-sky-500/25',
      labelColor: 'text-sky-700 dark:text-sky-300',
      tipBg: 'bg-white/90 dark:bg-sky-950/40 border-sky-200/80 dark:border-sky-500/25',
      label: subjectPsych.stressPattern && !subjectPsych.stressPattern.includes('Ожидает')
        ? subjectPsych.stressPattern
        : 'Поддержка в стрессе',
      title: isAboutPartner ? 'Когда устал или на взводе' : 'Когда я устаю',
      body: isAboutPartner
        ? `Если ${partnerName} устал(а), не начинайте разговор с бытовых задач и советов — сначала дайте выдохнуть.`
        : 'Когда я перегружен(а), мне помогает немного тишины, прежде чем обсуждать дела.',
      tipTitle: isAboutPartner ? 'Что поможет' : 'Фраза для паузы',
      tipText: isAboutPartner
        ? 'Сделайте тёплый напиток и скажите: «Отдохни сколько нужно, дела подождут».'
        : 'Мне нужно 15 минут тишины, чтобы перезагрузиться, и потом я спокойно всё обсужу.',
    },
    {
      key: 'conflict',
      icon: MessageCircle,
      iconStyle: 'bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-sm shadow-violet-500/30',
      cardBg: 'bg-gradient-to-br from-violet-50/95 to-purple-50/70 dark:from-violet-950/35 dark:to-purple-950/20 border-violet-200/90 dark:border-violet-500/25',
      labelColor: 'text-violet-700 dark:text-violet-300',
      tipBg: 'bg-white/90 dark:bg-violet-950/40 border-violet-200/80 dark:border-violet-500/25',
      label: 'Мягкий старт',
      title: 'В моменты разногласий',
      body: isAboutPartner
        ? `Избегайте сарказма и фраз «ты всегда» / «ты никогда». Спокойный тон работает лучше любых аргументов.`
        : 'В сложном разговоре мне проще слышать партнёра, когда диалог начинается с чувств, а не с упрёков.',
      tipTitle: 'Спокойная фраза',
      tipText: isAboutPartner
        ? 'Я переживаю из-за этой ситуации. Давай спокойно подумаем, как сделать удобно нам обоим.'
        : 'Давай сделаем паузу на 20 минут и вернёмся к разговору без спешки.',
    },
    {
      key: 'joy',
      icon: Smile,
      iconStyle: 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm shadow-emerald-500/30',
      cardBg: 'bg-gradient-to-br from-emerald-50/95 to-teal-50/70 dark:from-emerald-950/35 dark:to-teal-950/20 border-emerald-200/90 dark:border-emerald-500/25',
      labelColor: 'text-emerald-700 dark:text-emerald-300',
      tipBg: 'bg-white/90 dark:bg-emerald-950/40 border-emerald-200/80 dark:border-emerald-500/25',
      label: 'Маленькие радости',
      title: isAboutPartner ? 'Чем порадовать без повода' : 'Что поднимает мне настроение',
      body: '',
      ideas: [
        ...(targetFlowers.length > 0 ? [`Любимые цветы: ${targetFlowers.slice(0, 3).join(', ')}`] : []),
        ...(targetCravings.length > 0 ? targetCravings : []),
        ...(targetFlowers.length === 0 && targetCravings.length === 0
          ? isAboutPartner
            ? [
                'Неожиданное объятие во время обычных дел',
                'Искренний комплимент в середине дня',
                'Любимый кофе или перекус без повода',
              ]
            : [
                'Тёплое сообщение в середине рабочего дня',
                'Любимый напиток или десерт без повода',
                'Спокойный вечер вдвоём без спешки',
              ]
          : []),
      ].slice(0, 3),
    },
  ];

  const handleCopy = (text: string, sectionKey: string) => {
    triggerHaptic('light');
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => {
          setCopiedSection(sectionKey);
          setTimeout(() => setCopiedSection(null), 2000);
        })
        .catch(() => {});
    }
  };

  const handleSendToChat = (text: string, sectionKey: string) => {
    if (!isPaired) return;
    triggerHaptic('success');
    sendPartnerMessage?.(`Заметка о заботе: ${text}`, false);
    setSentSection(sectionKey);
    triggerConfetti?.();
    setTimeout(() => setSentSection(null), 2500);
  };

  return (
    <section className="p-5 sm:p-6 rounded-3xl bg-[var(--surface-solid)] border border-[var(--divider)] shadow-[var(--card-shadow)] space-y-5">
      {/* Header and Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <span className="text-[11px] font-semibold text-[var(--text-3)] uppercase tracking-wider">
            Памятка пары
          </span>
          <h3 className="text-lg sm:text-xl font-bold text-[var(--text)] tracking-tight">
            {isAboutPartner
              ? isPaired
                ? `Как поддержать ${partnerName}`
                : 'Как поддержать партнёра'
              : 'Что важно для меня'}
          </h3>
          <p className="text-xs text-[var(--text-2)]">
            {isAboutPartner
              ? 'Короткие подсказки на основе тестов и книги заботы'
              : 'Ваши предпочтения — ими можно поделиться с партнёром в чате'}
          </p>
        </div>

        {/* Switcher: О партнёре vs Обо мне */}
        <div className="bg-[var(--surface-2)] p-1 rounded-2xl flex items-center shrink-0 border border-[var(--divider)] self-start sm:self-auto">
          <button
            type="button"
            onClick={() => {
              triggerHaptic('selection');
              setViewTarget('aboutPartner');
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              isAboutPartner
                ? 'bg-[var(--surface-solid)] text-[var(--text)] shadow-xs'
                : 'text-[var(--text-2)] hover:text-[var(--text)]'
            }`}
          >
            {isPaired ? `О ${partnerName}` : 'О партнёре'}
          </button>
          <button
            type="button"
            onClick={() => {
              triggerHaptic('selection');
              setViewTarget('aboutMe');
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              !isAboutPartner
                ? 'bg-[var(--surface-solid)] text-[var(--text)] shadow-xs'
                : 'text-[var(--text-2)] hover:text-[var(--text)]'
            }`}
          >
            Обо мне
          </button>
        </div>
      </div>

      {/* 4 Clean Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {cards.map((card) => {
          const Icon = card.icon;
          const shareText = card.ideas ? card.ideas.join('; ') : card.tipText || card.body;
          return (
            <div
              key={card.key}
              className={`p-4 rounded-2xl border flex flex-col justify-between gap-3 ${card.cardBg}`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${card.iconStyle}`}>
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <span className={`text-[11px] font-bold leading-tight ${card.labelColor}`}>
                      {card.label}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {isPaired && !isAboutPartner && (
                      <button
                        type="button"
                        onClick={() => handleSendToChat(shareText, card.key)}
                        title="Отправить партнёру в чат"
                        aria-label="Отправить партнёру в чат"
                        className="w-8 h-8 rounded-lg hover:bg-[var(--surface-solid)] flex items-center justify-center text-[var(--text-2)] hover:text-[var(--accent)] transition-colors cursor-pointer"
                      >
                        {sentSection === card.key ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Send className="w-3.5 h-3.5" />
                        )}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleCopy(shareText, card.key)}
                      title="Скопировать"
                      aria-label="Скопировать"
                      className="w-8 h-8 rounded-lg hover:bg-[var(--surface-solid)] flex items-center justify-center text-[var(--text-2)] hover:text-[var(--text)] transition-colors cursor-pointer"
                    >
                      {copiedSection === card.key ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                <h4 className="text-sm font-bold text-[var(--text)]">{card.title}</h4>

                {card.body && (
                  <p className="text-xs text-[var(--text-2)] leading-relaxed">{card.body}</p>
                )}

                {card.ideas && (
                  <ul className="space-y-1.5 pt-0.5">
                    {card.ideas.map((idea, i) => (
                      <li key={i} className="text-xs text-[var(--text-2)] flex items-start gap-2 leading-relaxed">
                        <span className="text-[var(--accent)] mt-0.5">•</span>
                        <span>{idea}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {card.tipText && (
                <div className={`p-3 rounded-xl border space-y-0.5 ${card.tipBg}`}>
                  <div className={`text-[11px] font-bold ${card.labelColor}`}>{card.tipTitle}</div>
                  <p className="text-xs text-[var(--text)] leading-relaxed font-medium">{card.tipText}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
