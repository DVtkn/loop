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
      iconStyle: 'bg-[var(--surface-solid)] text-[var(--text-2)] border border-[var(--divider)]',
      cardBg: 'bg-[var(--surface-2)]/65 border-[var(--divider)]',
      labelColor: 'text-[var(--text-3)]',
      tipBg: 'bg-[var(--surface-solid)] border-[var(--divider)]',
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
      iconStyle: 'bg-[var(--surface-solid)] text-[var(--text-2)] border border-[var(--divider)]',
      cardBg: 'bg-[var(--surface-2)]/65 border-[var(--divider)]',
      labelColor: 'text-[var(--text-3)]',
      tipBg: 'bg-[var(--surface-solid)] border-[var(--divider)]',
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
      iconStyle: 'bg-[var(--surface-solid)] text-[var(--text-2)] border border-[var(--divider)]',
      cardBg: 'bg-[var(--surface-2)]/65 border-[var(--divider)]',
      labelColor: 'text-[var(--text-3)]',
      tipBg: 'bg-[var(--surface-solid)] border-[var(--divider)]',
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
      iconStyle: 'bg-[var(--surface-solid)] text-[var(--text-2)] border border-[var(--divider)]',
      cardBg: 'bg-[var(--surface-2)]/65 border-[var(--divider)]',
      labelColor: 'text-[var(--text-3)]',
      tipBg: 'bg-[var(--surface-solid)] border-[var(--divider)]',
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
    <section className="p-5 sm:p-6 rounded-[20px] bg-[var(--surface-solid)] border border-[var(--divider)] shadow-[var(--card-shadow)] space-y-5">
      {/* Header and Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <span className="text-[12px] font-medium text-[var(--text-3)]">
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
        <div className="bg-[var(--surface-2)] p-1 rounded-[10px] flex items-center shrink-0 border border-[var(--divider)] self-start sm:self-auto">
          <button
            type="button"
            onClick={() => {
              triggerHaptic('selection');
              setViewTarget('aboutPartner');
            }}
            className={`px-3 py-1.5 rounded-lg text-[12px] transition-colors cursor-pointer ${
              isAboutPartner
                ? 'bg-[var(--surface-solid)] text-[var(--text)] font-medium border border-[var(--divider)]'
                : 'text-[var(--text-2)] hover:text-[var(--text)] font-normal border border-transparent'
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
            className={`px-3 py-1.5 rounded-lg text-[12px] transition-colors cursor-pointer ${
              !isAboutPartner
                ? 'bg-[var(--surface-solid)] text-[var(--text)] font-medium border border-[var(--divider)]'
                : 'text-[var(--text-2)] hover:text-[var(--text)] font-normal border border-transparent'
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
              className={`p-4 rounded-[14px] border flex flex-col justify-between gap-3 ${card.cardBg}`}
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
                          <Check className="w-3.5 h-3.5 text-[var(--sage-text)]" />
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
                        <Check className="w-3.5 h-3.5 text-[var(--sage-text)]" />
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
                <div className={`p-3 rounded-[10px] border-l-2 border-l-[var(--accent)] border border-[var(--divider)] space-y-0.5 ${card.tipBg}`}>
                  <div className="text-[11px] font-semibold text-[var(--accent)]">{card.tipTitle}</div>
                  <p className="text-[12px] text-[var(--text)] leading-relaxed font-normal">{card.tipText}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
