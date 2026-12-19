import React, { useState, useMemo } from 'react';
import { Sparkles, AlertTriangle, ShieldCheck } from 'lucide-react';
import { DeepCoupleAnalysis } from '../../utils/psychologyEngine';
import { DimensionCard, DimensionData } from './DimensionCard';
import { PracticeModal, PracticeInfo } from './PracticeModal';
import { WeeklyPlanChecklist } from './WeeklyPlanChecklist';
import { triggerHaptic } from '../../utils/haptics';
import { useCouple } from '../../context/CoupleContext';
import { calculateRadarMetrics } from '../radar/radarUtils';

interface AnalyticsBreakdownProps {
  analysis: DeepCoupleAnalysis;
  onStartTest?: (testId: string) => void;
}

export const AnalyticsBreakdown: React.FC<AnalyticsBreakdownProps> = ({
  analysis,
  onStartTest,
}) => {
  const {
    coupleProfile,
    tests,
    pulseHistory,
    challenges,
    smallCravings,
    moodHistory,
    dateInvites,
    loveTaps,
    dailyQuiz,
    addCoupleXP,
    triggerConfetti,
  } = useCouple();
  const [filterType, setFilterType] = useState<'all' | 'growth' | 'strength'>('all');
  const [activePractice, setActivePractice] = useState<PracticeInfo | null>(null);

  const p1Name = coupleProfile?.partner1?.name || 'Партнёр 1';
  const p2Name = coupleProfile?.partner2?.name || 'Партнёр 2';

  // Construct comprehensive 6 dimensions dynamically from real radar metrics & couple analysis
  const dimensionsData: DimensionData[] = useMemo(() => {
    const radar = calculateRadarMetrics({
      coupleProfile,
      pulseHistory: pulseHistory || [],
      tests: tests || [],
      challenges: challenges || [],
      smallCravings: smallCravings || [],
      moodHistory: moodHistory || [],
      dateInvites: dateInvites || [],
      loveTaps: loveTaps || [],
      dailyQuiz,
    });
    const byKey = Object.fromEntries(radar.map((m) => [m.key, m]));
    const fallbackBase = analysis?.compatibilityScore || 0;

    const getScores = (key: string) => {
      const m = byKey[key];
      const avg = m ? m.avgScore : fallbackBase;
      const p1 = m ? m.p1Score : avg;
      const p2 = m ? m.p2Score : avg;
      const isStrength = avg >= 75;
      const status: 'growth' | 'strength' = isStrength ? 'strength' : 'growth';
      const statusLabel =
        avg === 0
          ? '⏳ Пройдите тест для расчёта'
          : isStrength
          ? '🟢 Зона силы (Синхронный резонанс)'
          : '⚠️ Точка роста (Зона внимания)';
      return { score: avg, partner1Score: p1, partner2Score: p2, status, statusLabel, insight: m?.insight };
    };

    const comm = getScores('communication');
    const close = getScores('closeness');
    const trust = getScores('trust');
    const values = getScores('values');
    const intimacy = getScores('intimacy');
    const lifestyle = getScores('lifestyle');

    return [
      {
        id: 'conflicts',
        title: 'Управление конфликтами (Готтман)',
        sphere: 'Общение',
        score: comm.score,
        partner1Score: comm.partner1Score,
        partner2Score: comm.partner2Score,
        status: comm.status,
        statusLabel: comm.statusLabel,
        p1Label: p1Name,
        p2Label: p2Name,
        diagnostic:
          comm.score === 0
            ? 'Пройдите тест «Четыре всадника Готтмана», чтобы увидеть реальный индекс конструктивности диалога и персональные рекомендации.'
            : comm.insight || `Индекс конструктивного диалога пары — ${comm.score}%. ${p1Name} (${comm.partner1Score}%) и ${p2Name} (${comm.partner2Score}%).`,
        howToBoost: [
          'Правило 20 минут: При первых признаках напряжения брать тайм-аут на 20 минут до нормализации состояния.',
          'Фраза-антидот: «Я очень люблю тебя. Я сейчас эмоционально перегружен(а), давай сделаем паузу 20 минут и вернёмся к разговору».',
          'Мягкий старт беседы: Начинайте сложные темы с «Я чувствую..., когда...» вместо обвинений.',
        ],
        practice: {
          id: 'soft-start',
          title: 'Мягкий старт беседы',
          duration: '3 минуты',
          description: 'Сядьте рядом и отключите телефоны на 3 минуты. Партнёр 1 формулирует текущее пожелание по формуле: «Я чувствую [эмоция], когда происходит [факт]. Мне бы помогло, если бы мы [действие]». Партнёр 2 повторяет услышанное своими словами без оправданий.',
          xp: 20,
          dimensionTitle: 'Управление конфликтами',
        },
      },
      {
        id: 'love_languages',
        title: 'Языки любви & Взаимная забота',
        sphere: 'Близость',
        score: close.score,
        partner1Score: close.partner1Score,
        partner2Score: close.partner2Score,
        status: close.status,
        statusLabel: close.statusLabel,
        p1Label: p1Name,
        p2Label: p2Name,
        diagnostic:
          close.score === 0
            ? 'Пройдите тест «Пять языков любви», чтобы определить ведущие каналы заботы для каждого из вас.'
            : close.insight || `Эмоциональная близость пары — ${close.score}%. ${p1Name}: ${coupleProfile?.partner1?.loveLanguage || 'не определён'}, ${p2Name}: ${coupleProfile?.partner2?.loveLanguage || 'не определён'}.`,
        howToBoost: [
          'Ежедневный депозит: Совершать минимум одно осознанное микро-действие на ведущем языке партнёра.',
          'Слова валидации: Замечать и проговаривать вслух: «Я вижу, сколько сил ты вложил(а) в это, спасибо тебе».',
          'Чистое присутствие: 15 минут в день контакта глазами без смартфонов и фонового телевизора.',
        ],
        practice: {
          id: 'love-note',
          title: 'Микро-сюрприз на языке любви',
          duration: '3 минуты',
          description: 'Напишите короткую нежную записку или сообщение со словами искреннего восхищения конкретным поступком партнёра за последние 24 часа.',
          xp: 15,
          dimensionTitle: 'Языки любви',
        },
      },
      {
        id: 'attachment',
        title: 'Стиль привязанности & Безопасность',
        sphere: 'Доверие',
        score: trust.score,
        partner1Score: trust.partner1Score,
        partner2Score: trust.partner2Score,
        status: trust.status,
        statusLabel: trust.statusLabel,
        p1Label: p1Name,
        p2Label: p2Name,
        diagnostic:
          trust.score === 0
            ? 'Пройдите тест «Стили привязанности», чтобы измерить уровень эмоциональной безопасности вашего союза.'
            : trust.insight || `Индекс доверия и безопасности — ${trust.score}%.`,
        howToBoost: [
          'Ритуал воссоединения Готтмана: 6-секундный осознанный поцелуй и крепкое объятие при встрече после рабочего дня.',
          'Упреждающая весточка: Короткое сообщение «Думаю о тебе» в течение насыщенного дня.',
        ],
        practice: {
          id: 'six-sec-kiss',
          title: '6-секундный поцелуй воссоединения',
          duration: '1 минута',
          description: 'Джон Готтман доказал: поцелуй длительностью не менее 6 секунд снижает уровень кортизола и активирует окситоцин, переключая мозг в режим близости и безопасности.',
          xp: 20,
          dimensionTitle: 'Стиль привязанности',
        },
      },
      {
        id: 'values',
        title: 'Синхронизация ценностей & Будущее',
        sphere: 'Ценности',
        score: values.score,
        partner1Score: values.partner1Score,
        partner2Score: values.partner2Score,
        status: values.status,
        statusLabel: values.statusLabel,
        p1Label: p1Name,
        p2Label: p2Name,
        diagnostic:
          values.score === 0
            ? 'Пройдите тест «Идеальный совместный день», чтобы увидеть совпадение жизненных ориентиров и планов.'
            : values.insight || `Созвучие ценностей союза — ${values.score}%.`,
        howToBoost: [
          'Совет союза: 20-минутная ежемесячная сверка финансовых и семейных целей за чашкой чая.',
          'Правило личной автономии: Чёткое разделение общих накоплений и личных трат без отчётности.',
        ],
        practice: {
          id: 'dream-sync',
          title: 'Сверка карты общих мечтаний',
          duration: '5 минут',
          description: 'Назовите по одной мечте на ближайшие полгода, которую вы хотите реализовать именно вдвоём.',
          xp: 20,
          dimensionTitle: 'Синхронизация ценностей',
        },
      },
      {
        id: 'intimacy',
        title: 'Эмоциональная & Чувственная близость',
        sphere: 'Интимность',
        score: intimacy.score,
        partner1Score: intimacy.partner1Score,
        partner2Score: intimacy.partner2Score,
        status: intimacy.status,
        statusLabel: intimacy.statusLabel,
        p1Label: p1Name,
        p2Label: p2Name,
        diagnostic:
          intimacy.score === 0
            ? 'Пройдите исследование «Баланс страсти и тепла», чтобы исследовать совпадение романтических желаний и ритмов.'
            : intimacy.insight || `Чувственная гармония пары — ${intimacy.score}%.`,
        howToBoost: [
          'Дневной флирт: Отправить нежное или интригующее сообщение в середине дня.',
          'Смена декораций: Регулярные свидания вне привычного домашнего пространства.',
        ],
        practice: {
          id: 'eye-contact',
          title: '2 минуты контакта глазами',
          duration: '2 минуты',
          description: 'Сядьте напротив друг друга, возьмитесь за руки и 2 минуты молча смотрите друг другу в глаза с лёгкой улыбкой.',
          xp: 20,
          dimensionTitle: 'Эмоциональная близость',
        },
      },
      {
        id: 'lifestyle',
        title: 'Ритм жизни & Баланс «Мы / Я»',
        sphere: 'Быт',
        score: lifestyle.score,
        partner1Score: lifestyle.partner1Score,
        partner2Score: lifestyle.partner2Score,
        status: lifestyle.status,
        statusLabel: lifestyle.statusLabel,
        p1Label: p1Name,
        p2Label: p2Name,
        diagnostic:
          lifestyle.score === 0
            ? 'Пройдите исследование «Семейные сценарии и быт», чтобы оценить синхронизацию повседневного уклада.'
            : lifestyle.insight || `Синхронизация быта и ритма жизни — ${lifestyle.score}%.`,
        howToBoost: [
          'День личного ресурса: У каждого партнёра есть право на вечер своих увлечений без обид.',
          'Священное совместное время: Один вечер в неделю, полностью защищённый от рабочих звонков и бытовых споров.',
        ],
        practice: {
          id: 'sync-rhythm',
          title: 'Сверка пульса недели',
          duration: '3 минуты',
          description: 'Обсудите уровень энергии по 10-балльной шкале и распределите бытовые задачи на неделю с учётом нагрузки каждого.',
          xp: 15,
          dimensionTitle: 'Ритм жизни',
        },
      },
    ];
  }, [
    tests,
    coupleProfile,
    pulseHistory,
    challenges,
    smallCravings,
    moodHistory,
    dateInvites,
    loveTaps,
    dailyQuiz,
    analysis?.compatibilityScore,
    p1Name,
    p2Name,
  ]);

  const filteredDimensions = useMemo(() => {
    if (filterType === 'growth') {
      return dimensionsData.filter((d) => d.status === 'growth');
    }
    if (filterType === 'strength') {
      return dimensionsData.filter((d) => d.status === 'strength');
    }
    return dimensionsData;
  }, [dimensionsData, filterType]);

  const growthCount = dimensionsData.filter((d) => d.status === 'growth').length;
  const strengthCount = dimensionsData.filter((d) => d.status === 'strength').length;

  const handlePracticeComplete = (xp: number, title: string) => {
    addCoupleXP(xp, `Практика: ${title}`);
    triggerConfetti();
  };

  const handleWeeklyTaskComplete = (task: any) => {
    addCoupleXP(task.xp, `Недельный план: ${task.title}`);
    triggerConfetti();
  };

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
        <button
          type="button"
          onClick={() => {
            triggerHaptic('selection');
            setFilterType('all');
          }}
          className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
            filterType === 'all'
              ? 'bg-rose-500 text-white shadow-2xs'
              : 'bg-[var(--surface-2)] text-[var(--text-2)] hover:text-[var(--text)] border border-[var(--divider)]'
          }`}
        >
          <span>Все сферы ({dimensionsData.length})</span>
        </button>

        <button
          type="button"
          onClick={() => {
            triggerHaptic('selection');
            setFilterType('growth');
          }}
          className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
            filterType === 'growth'
              ? 'bg-rose-500 text-white shadow-2xs'
              : 'bg-[var(--surface-2)] text-amber-600 dark:text-amber-400 hover:text-[var(--text)] border border-[var(--divider)]'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>{growthCount} точки роста</span>
        </button>

        <button
          type="button"
          onClick={() => {
            triggerHaptic('selection');
            setFilterType('strength');
          }}
          className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
            filterType === 'strength'
              ? 'bg-rose-500 text-white shadow-2xs'
              : 'bg-[var(--surface-2)] text-emerald-600 dark:text-emerald-400 hover:text-[var(--text)] border border-[var(--divider)]'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>{strengthCount} зоны силы</span>
        </button>
      </div>

      {/* Dimension Cards List */}
      <div className="space-y-3">
        {filteredDimensions.map((dim, idx) => (
          <DimensionCard
            key={dim.id}
            dimension={dim}
            defaultExpanded={idx === 0}
            onOpenPractice={(prac) => setActivePractice(prac)}
          />
        ))}
      </div>

      {/* Interactive Weekly Plan Checklist */}
      <WeeklyPlanChecklist onTaskComplete={handleWeeklyTaskComplete} />

      {/* Interactive Practice Modal */}
      <PracticeModal
        practice={activePractice}
        onClose={() => setActivePractice(null)}
        onComplete={handlePracticeComplete}
      />
    </div>
  );
};
