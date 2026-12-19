// Loop Psychology & Couple Analytics Engine (Gottman, Bowlby ECR-R, Chapman, Sternberg, EFT)

import { CoupleProfile, PulseEntry, TestCategory } from '../types';
import {
  aggregateCategoryScores,
  computePairTestComparison,
  computePersonalTestInsight,
} from './testInsights';

function clampScore(value: number, min = 30, max = 98): number {
  return Math.max(min, Math.min(max, Math.round(value)));
}

function scorePartnerDimension(
  key: string,
  test: TestCategory | undefined,
  answers: Record<string, any> | undefined
): number | null {
  if (!test || !answers || Object.keys(answers).length === 0) return null;
  const scores = aggregateCategoryScores(test, answers);
  const values = Object.values(scores);
  const total = values.reduce((acc, v) => acc + Math.max(0, v), 0);
  if (total <= 0) return 75;

  if (key === 'attachment') {
    const secure = (scores.security || 0) + (scores.secure || 0);
    const insecure =
      (scores.anxiety || 0) +
      (scores.anxious || 0) +
      (scores.avoidance || 0) +
      (scores.avoidant || 0) +
      (scores.fearful || 0);
    const ratio = secure / Math.max(1, secure + insecure);
    return clampScore(40 + ratio * 56);
  }

  if (key === 'conflicts') {
    const constructive =
      (scores.responsibility || 0) +
      (scores.respect || 0) +
      (scores.softness || 0) +
      (scores.antidote || 0) +
      (scores.repair || 0) +
      (scores.dialogue || 0) +
      (scores.empathy || 0) +
      (scores.soft_start || 0) +
      (scores.constructive || 0);
    const destructive =
      (scores.criticism || 0) +
      (scores.contempt || 0) +
      (scores.defensiveness || 0) +
      (scores.stonewalling || 0) +
      (scores.avoidance || 0) +
      (scores.escalation || 0);
    const denom = constructive + destructive;
    const ratio = denom > 0 ? constructive / denom : 0.65;
    return clampScore(34 + ratio * 62);
  }

  if (key === 'intimacy') {
    const intimacy = scores.intimacy || 0;
    const passion = scores.passion || 0;
    const commitment = scores.commitment || 0;
    const triTotal = intimacy + passion + commitment;
    if (triTotal > 0) {
      const minPillar = Math.min(intimacy, passion, commitment);
      const maxPillar = Math.max(intimacy, passion, commitment);
      const balance = maxPillar > 0 ? minPillar / maxPillar : 0.7;
      return clampScore(54 + balance * 40);
    }
    return 78;
  }

  // love_languages / values: clarity of preferences (all styles are valid; pair alignment is measured via comparison)
  const sorted = [...values].sort((a, b) => b - a);
  const topShare = (sorted[0] || 0) / total;
  return clampScore(70 + Math.min(24, topShare * 42));
}

function buildPartnerProfileSummary(
  doneFlag: { attachment: boolean; loveLang: boolean; conflicts: boolean },
  tests: {
    attachment?: TestCategory;
    loveLang?: TestCategory;
    conflicts?: TestCategory;
  },
  slot: 'partner1' | 'partner2'
) {
  const getAnswers = (t?: TestCategory) =>
    slot === 'partner1' ? t?.partner1Answers : t?.partner2Answers;

  const attAnswers = getAnswers(tests.attachment);
  const loveAnswers = getAnswers(tests.loveLang);
  const confAnswers = getAnswers(tests.conflicts);

  const attInsight =
    doneFlag.attachment && tests.attachment && attAnswers && Object.keys(attAnswers).length > 0
      ? computePersonalTestInsight(tests.attachment, attAnswers)
      : null;
  const loveInsight =
    doneFlag.loveLang && tests.loveLang && loveAnswers && Object.keys(loveAnswers).length > 0
      ? computePersonalTestInsight(tests.loveLang, loveAnswers)
      : null;
  const confInsight =
    doneFlag.conflicts && tests.conflicts && confAnswers && Object.keys(confAnswers).length > 0
      ? computePersonalTestInsight(tests.conflicts, confAnswers)
      : null;

  return {
    attachmentType: attInsight
      ? attInsight.archetype
      : doneFlag.attachment
      ? 'Надёжная привязанность'
      : 'Ожидает теста «Стили привязанности»',
    topLoveLanguage: loveInsight
      ? loveInsight.archetype
      : doneFlag.loveLang
      ? 'Качественное время'
      : 'Ожидает теста «5 языков любви»',
    stressPattern: confInsight
      ? confInsight.archetype
      : doneFlag.conflicts
      ? 'Конструктивный диалог'
      : 'Ожидает теста «Конфликты»',
    coreNeed:
      loveInsight?.partnerTip ||
      attInsight?.partnerTip ||
      confInsight?.partnerTip ||
      (doneFlag.attachment || doneFlag.loveLang || doneFlag.conflicts
        ? 'Эмоциональный отклик и взаимная опора'
        : 'Ожидает прохождения тестов'),
  };
}

export interface CoupleDimensionScore {
  key: string;
  label: string;
  p1Score: number;
  p2Score: number;
  averageScore: number;
  status: 'excellent' | 'good' | 'growth';
  description: string;
  isCompleted: boolean;
}

export interface DeepCoupleAnalysis {
  hasData: boolean;
  isDemo?: boolean;
  isCoupleReportReady: boolean;
  waitingFor?: string | null;
  completedTestsCount: number;
  totalTestsCount: number;
  p1CompletedCount: number;
  p2CompletedCount: number;
  bothCompletedCount: number;
  compatibilityScore: number | null;
  archetypeTitle: string | null;
  archetypeSubtitle: string | null;
  summary: string;
  dimensions: CoupleDimensionScore[];
  strengths: {
    title: string;
    description: string;
    icon: string;
    metricTag: string;
  }[];
  growthZones: {
    title: string;
    description: string;
    risk: string;
    antidote: string;
    gottmanExercise: string;
  }[];
  partner1Profile: {
    attachmentType: string;
    topLoveLanguage: string;
    stressPattern: string;
    coreNeed: string;
  };
  partner2Profile: {
    attachmentType: string;
    topLoveLanguage: string;
    stressPattern: string;
    coreNeed: string;
  };
  weeklyActionPlan: {
    day: string;
    title: string;
    duration: string;
    gottmanPrinciple: string;
    instruction: string;
  }[];
}

const DEFAULT_WEEKLY_PLAN = [
  {
    day: 'Понедельник',
    title: 'Утренняя закладка на день',
    duration: '2 минуты',
    gottmanPrinciple: 'Карта любви (Love Map)',
    instruction: 'Спросите у партнёра: «Какое главное событие или вызов ждёт тебя сегодня? Чем я могу тебя поддержать?»',
  },
  {
    day: 'Среда',
    title: 'Микро-сюрприз на языке любви',
    duration: '5 минут',
    gottmanPrinciple: 'Эмоциональный банковский счёт',
    instruction: 'Сделайте маленькое действие: записка в сумку с комплиментом или неожиданный любимый кофе.',
  },
  {
    day: 'Пятница',
    title: '«Бесшумное свидание»',
    duration: '25 минут',
    gottmanPrinciple: 'Культура благодарности',
    instruction: 'Чай или напиток без гаджетов. Назовите 3 конкретных поступка партнёра за неделю, за которые вы искренне благодарны.',
  },
  {
    day: 'Воскресенье',
    title: 'Недельный пульс в Loop',
    duration: '3 минуты',
    gottmanPrinciple: 'Калибровка близости',
    instruction: 'Пройдите совместный чекин пульса недели и отметьте выполненные челленджи.',
  },
];

export function calculateCoupleAnalysis(
  profile: CoupleProfile,
  pulseHistory: PulseEntry[],
  tests: TestCategory[]
): DeepCoupleAnalysis {
  const p1 = profile.partner1;
  const p2 = profile.partner2;

  const testAttachment = tests.find((t) => t.id === 'TEST-S1' || t.slug === 'attachment-style');
  const testLoveLang = tests.find((t) => t.id === 'TEST-S2' || t.slug === 'five-love-languages' || t.slug === 'love-languages');
  const testConflicts = tests.find((t) => t.id === 'TEST-S3' || t.id === 'TEST-D2' || t.slug === 'gottman-four-horsemen');
  const testValues = tests.find((t) => t.id === 'TEST-C1' || t.id === 'TEST-D1' || t.slug === 'ideal-day' || t.slug === 'family-scripts');
  const testIntimacy = tests.find((t) => t.id === 'TEST-S4' || t.slug === 'sternberg-love-triangle');

  const p1CompletedCount = tests.filter((t) => t.partner1Done).length;
  const p2CompletedCount = tests.filter((t) => t.partner2Done).length;
  const bothCompletedCount = tests.filter((t) => t.partner1Done && t.partner2Done).length;
  const completedTestsCount = tests.filter((t) => t.partner1Done || t.partner2Done).length;
  const totalTestsCount = tests.length || 7;
  const isCoupleReportReady = p1CompletedCount > 0 && p2CompletedCount > 0 && bothCompletedCount > 0;

  // Pulse data for lifestyle
  const p1Pulses = pulseHistory.filter((p) => p.author === 'partner1');
  const p2Pulses = pulseHistory.filter((p) => p.author === 'partner2');
  const hasPulseData = p1Pulses.length > 0 || p2Pulses.length > 0;

  // Helper to compute a dimension using real partner answers (with graceful fallback when answers are omitted)
  const makeDim = (
    key: string,
    label: string,
    test: TestCategory | undefined,
    baseDesc: string,
    completedDesc: string
  ): CoupleDimensionScore => {
    const p1Done = !!test?.partner1Done;
    const p2Done = !!test?.partner2Done;
    const isCompleted = p1Done && p2Done; // Dimension is fully completed only when both did it

    const realP1 = p1Done ? scorePartnerDimension(key, test, test?.partner1Answers) : null;
    const realP2 = p2Done ? scorePartnerDimension(key, test, test?.partner2Answers) : null;

    if (!isCompleted) {
      return {
        key,
        label,
        p1Score: p1Done ? (realP1 ?? 86) : 0,
        p2Score: p2Done ? (realP2 ?? 88) : 0,
        averageScore: 0,
        status: 'growth',
        description: p1Done && !p2Done
          ? `Ожидает прохождения от ${p2.name || 'партнёра'}`
          : !p1Done && p2Done
          ? `Ожидает прохождения от ${p1.name || 'партнёра'}`
          : baseDesc,
        isCompleted: false,
      };
    }

    const p1Score = realP1 ?? 88;
    const p2Score = realP2 ?? 90;

    let avg = Math.round((p1Score + p2Score) / 2);
    let dynamicDesc = completedDesc;

    const hasBothAnswers =
      !!test &&
      !!test.partner1Answers &&
      Object.keys(test.partner1Answers).length > 0 &&
      !!test.partner2Answers &&
      Object.keys(test.partner2Answers).length > 0;

    if (hasBothAnswers && test) {
      const pairComparison = computePairTestComparison(
        test,
        test.partner1Answers!,
        test.partner2Answers!,
        p1.name || 'Партнёр 1',
        p2.name || 'Партнёр 2'
      );
      if (key === 'love_languages' || key === 'values') {
        avg = clampScore(0.35 * ((p1Score + p2Score) / 2) + 0.65 * pairComparison.synergyScore);
      } else {
        avg = clampScore(0.65 * ((p1Score + p2Score) / 2) + 0.35 * pairComparison.synergyScore);
      }
      dynamicDesc = pairComparison.synergySummary;
    }

    return {
      key,
      label,
      p1Score,
      p2Score,
      averageScore: avg,
      status: avg >= 80 ? 'excellent' : avg >= 60 ? 'good' : 'growth',
      description: dynamicDesc,
      isCompleted: true,
    };
  };

  const dimAttachment = makeDim(
    'attachment',
    'Стиль привязанности & Безопасность',
    testAttachment,
    'Опросник «Стили привязанности (ECR)» ещё не пройден.',
    'Высокий уровень эмоциональной безопасности, понимание триггеров дистанции.'
  );

  const dimLoveLanguages = makeDim(
    'love_languages',
    'Языки любви & Взаимная забота',
    testLoveLang,
    'Опросник «5 языков любви (Чепмен)» ожидает прохождения.',
    'Совпадение каналов внимания: качественное время и слова поддержки.'
  );

  const dimConflicts = makeDim(
    'conflicts',
    'Управление конфликтами (Готтман)',
    testConflicts,
    'Опросник «Конфликты & 4 всадника» ожидает прохождения.',
    'Умение использовать мягкий старт, готовность к деэскалации споров.'
  );

  const dimValues = makeDim(
    'values',
    'Синхронизация ценностей & Будущее',
    testValues,
    'Опросник «Семейные сценарии и ценности» ожидает прохождения.',
    'Единый взгляд на финансы, семейный уклад, цели и распределение ролей.'
  );

  const dimIntimacy = makeDim(
    'intimacy',
    'Эмоциональная & Чувственная близость',
    testIntimacy,
    'Опросник «Треугольник любви (Стернберг)» ожидает прохождения.',
    'Глубокая искренность, доверие и романтическая сонастройка.'
  );

  // Lifestyle dimension
  let dimLifestyle: CoupleDimensionScore;
  if (hasPulseData) {
    const avgPulseP1 = p1Pulses.length ? Math.round((p1Pulses.reduce((s, p) => s + p.closeness, 0) / p1Pulses.length) * 10) : 0;
    const avgPulseP2 = p2Pulses.length ? Math.round((p2Pulses.reduce((s, p) => s + p.closeness, 0) / p2Pulses.length) * 10) : 0;
    const avg = Math.round((avgPulseP1 + avgPulseP2) / (avgPulseP1 > 0 && avgPulseP2 > 0 ? 2 : 1));
    dimLifestyle = {
      key: 'lifestyle',
      label: 'Ритм жизни & Баланс «Мы / Я»',
      p1Score: avgPulseP1,
      p2Score: avgPulseP2,
      averageScore: avg,
      status: avg >= 80 ? 'excellent' : 'good',
      description: 'Рассчитано на основе еженедельного пульса пары.',
      isCompleted: true,
    };
  } else {
    dimLifestyle = {
      key: 'lifestyle',
      label: 'Ритм жизни & Баланс «Мы / Я»',
      p1Score: 0,
      p2Score: 0,
      averageScore: 0,
      status: 'growth',
      description: 'Отмечайте еженедельный пульс пары, чтобы откалибровать эту шкалу.',
      isCompleted: false,
    };
  }

  const dimensions = [
    dimAttachment,
    dimLoveLanguages,
    dimConflicts,
    dimValues,
    dimIntimacy,
    dimLifestyle,
  ];

  const completedDimensions = dimensions.filter((d) => d.isCompleted);
  const hasData = completedDimensions.length > 0;

  const partner1Profile = buildPartnerProfileSummary(
    {
      attachment: !!testAttachment?.partner1Done,
      loveLang: !!testLoveLang?.partner1Done,
      conflicts: !!testConflicts?.partner1Done,
    },
    { attachment: testAttachment, loveLang: testLoveLang, conflicts: testConflicts },
    'partner1'
  );

  const partner2Profile = buildPartnerProfileSummary(
    {
      attachment: !!testAttachment?.partner2Done,
      loveLang: !!testLoveLang?.partner2Done,
      conflicts: !!testConflicts?.partner2Done,
    },
    { attachment: testAttachment, loveLang: testLoveLang, conflicts: testConflicts },
    'partner2'
  );

  // If report is not ready (one or both partners have not completed joint tests): return clean pending state
  if (!isCoupleReportReady) {
    const waitingForName = p1CompletedCount > p2CompletedCount ? (p2.name || 'Партнёр 2') : p2CompletedCount > p1CompletedCount ? (p1.name || 'Партнёр 1') : null;
    const completedLeaderCount = Math.max(p1CompletedCount, p2CompletedCount);
    const leaderName = p1CompletedCount >= p2CompletedCount ? p1.name : p2.name;

    const pendingSummary = completedLeaderCount > 0
      ? `${leaderName} завершил(а) ${completedLeaderCount} из ${totalTestsCount} опросников. Ожидаем прохождения тестирования от ${waitingForName || 'партнёра'}, чтобы составить совместный психологический паспорт союза и рассчитать радар совместимости.`
      : `Вы пока не прошли ни одного психологического теста. Пройдите первый тест вдвоём или по отдельности, чтобы система смогла составить радар отношений союза ${p1.name} и ${p2.name}.`;

    return {
      hasData: completedLeaderCount > 0,
      isCoupleReportReady: false,
      waitingFor: waitingForName,
      completedTestsCount,
      totalTestsCount,
      p1CompletedCount,
      p2CompletedCount,
      bothCompletedCount,
      compatibilityScore: null,
      archetypeTitle: null,
      archetypeSubtitle: null,
      summary: pendingSummary,
      dimensions,
      strengths: [],
      growthZones: [],
      partner1Profile,
      partner2Profile,
      weeklyActionPlan: DEFAULT_WEEKLY_PLAN,
    };
  }

  // Calculate actual compatibility from completed dimensions
  const compatibilityScore = Math.round(
    completedDimensions.reduce((acc, curr) => acc + curr.averageScore, 0) / (completedDimensions.length || 1)
  );

  // Dynamic Archetype based on completed joint tests count
  let archetypeTitle = '«Осознанный тандем & Конструктивный диалог»';
  let archetypeSubtitle = 'Начало психологической калибровки пары';
  if (bothCompletedCount >= 5) {
    archetypeTitle = '«Надёжная гавань & Общий горизонт»';
    archetypeSubtitle = 'Психологический архетип: Осознанные союзники с высоким эмоциональным интеллектом';
  } else if (bothCompletedCount >= 3) {
    archetypeTitle = '«Глубокий контакт & Взаимная опора»';
    archetypeSubtitle = 'Психологический архетип: Партнёры на этапе углубления эмоциональной связи';
  } else {
    archetypeTitle = '«Осознанный тандем & Взаимный диалог»';
    archetypeSubtitle = `Пройдено ${bothCompletedCount} из ${totalTestsCount} совместных опросников`;
  }

  // Dynamic summary
  const summary = `${p1.name} и ${p2.name} завершили ${bothCompletedCount} совместных опросников из ${totalTestsCount}. Текущий индекс гармонии на основе подтверждённых шкал составляет ${compatibilityScore}%. ${
    bothCompletedCount < totalTestsCount
      ? `Пройдите оставшиеся ${totalTestsCount - bothCompletedCount} опросника, чтобы открыть полный психологический паспорт пары.`
      : 'Все базовые оси отношений откалиброваны и синхронизированы.'
  }`;

  // Dynamic strengths based on completed dimensions that actually score well (>= 65)
  const strengths: DeepCoupleAnalysis['strengths'] = [];
  if (dimAttachment.isCompleted && dimAttachment.averageScore >= 65) {
    strengths.push({
      title: 'Эмоциональная безопасность и валидация',
      description: `${p1.name} (${partner1Profile.attachmentType}) и ${p2.name} (${partner2Profile.attachmentType}) формируют устойчивую опору в паре.`,
      icon: 'ShieldHeart',
      metricTag: `${dimAttachment.averageScore}% доверие`,
    });
  }
  if (dimLoveLanguages.isCompleted && dimLoveLanguages.averageScore >= 65) {
    strengths.push({
      title: 'Взаимодополняемость языков любви',
      description: `Ведущие каналы внимания: ${p1.name} — «${partner1Profile.topLoveLanguage}», ${p2.name} — «${partner2Profile.topLoveLanguage}».`,
      icon: 'HeartHandshake',
      metricTag: `${dimLoveLanguages.averageScore}% забота`,
    });
  }
  if (dimConflicts.isCompleted && dimConflicts.averageScore >= 65) {
    strengths.push({
      title: 'Управление разногласиями по Готтману',
      description: 'Вы способны слышать аргументы партнёра, вовремя брать паузу и избегать сарказма.',
      icon: 'CheckCircle2',
      metricTag: `${dimConflicts.averageScore}% мягкий старт`,
    });
  }
  if (dimValues.isCompleted && dimValues.averageScore >= 65) {
    strengths.push({
      title: 'Синхронизация долгосрочных ценностей',
      description: 'Общее видение семейных планов, распределения ролей и личной автономии.',
      icon: 'Compass',
      metricTag: `${dimValues.averageScore}% ценности`,
    });
  }
  if (dimIntimacy.isCompleted && dimIntimacy.averageScore >= 65) {
    strengths.push({
      title: 'Чувственная близость & Романтическая искра',
      description: 'Глубокая искренность, доверие друг другу и способность сохранять романтический трепет в буднях.',
      icon: 'Sparkles',
      metricTag: `${dimIntimacy.averageScore}% интимность`,
    });
  }
  if (dimLifestyle.isCompleted && dimLifestyle.averageScore >= 65) {
    strengths.push({
      title: 'Синхронизация биоритмов & Баланс «Мы / Я»',
      description: 'Гармоничный баланс между совместными впечатлениями и уважением к личному пространству каждого.',
      icon: 'Sun',
      metricTag: `${dimLifestyle.averageScore}% биоритмы`,
    });
  }
  if (strengths.length === 0 && completedDimensions.length > 0) {
    const topDim = [...completedDimensions].sort((a, b) => b.averageScore - a.averageScore)[0];
    strengths.push({
      title: `Точка опоры: ${topDim.label}`,
      description: `Готовность ${p1.name} и ${p2.name} честно исследовать свои реакции — главный ресурс для роста близости.`,
      icon: 'ShieldHeart',
      metricTag: `${topDim.averageScore}% база`,
    });
  }

  // Dynamic growth zones driven by actual low dimensions and partner differences
  const growthZones: DeepCoupleAnalysis['growthZones'] = [];
  if (dimConflicts.isCompleted && dimConflicts.averageScore < 70) {
    growthZones.push({
      title: 'Снижение эскалации в спорах (Антидот Готтмана)',
      description: `По результатам теста «Конфликты» индекс конструктивности сейчас ${dimConflicts.averageScore}%. В напряжённые моменты могут включаться защитные реакции (${p1.name}: ${partner1Profile.stressPattern}, ${p2.name}: ${partner2Profile.stressPattern}).`,
      risk: 'Переход от обсуждения конкретной задачи к взаимным упрёкам или эмоциональному закрытию.',
      antidote: 'Вводите правило «Стоп-слово + 20 минут паузы» с обязательным обещанием вернуться к разговору.',
      gottmanExercise: '«Мягкий старт»: начинайте с «Я чувствую... по поводу ситуации... мне важно...» без слова «ты всегда».',
    });
  }
  if (dimAttachment.isCompleted && dimAttachment.averageScore < 70) {
    growthZones.push({
      title: 'Танец дистанции и приближения (ЭФТ)',
      description: `Индекс эмоциональной безопасности — ${dimAttachment.averageScore}%. Разные стили привязанности (${partner1Profile.attachmentType} и ${partner2Profile.attachmentType}) требуют явных сигналов поддержки в стрессе.`,
      risk: 'Один партнёр может требовать срочного подтверждения любви, пока другой инстинктивно уходит в тишину.',
      antidote: 'Называйте цикл вслух: «Кажется, мы снова попали в наш замкнутый круг, а на самом деле мне просто не хватает тебя».',
      gottmanExercise: '«Ритуал воссоединения»: 6-секундный поцелуй и 2 минуты объятий при встрече после рабочего дня.',
    });
  }
  if (
    dimLoveLanguages.isCompleted &&
    partner1Profile.topLoveLanguage !== partner2Profile.topLoveLanguage
  ) {
    growthZones.push({
      title: 'Переводчик языков любви',
      description: `${p1.name} чувствует заботу через «${partner1Profile.topLoveLanguage}», а ${p2.name} — через «${partner2Profile.topLoveLanguage}». Легко стараться на своём языке, пока партнёр ждёт другого сигнала.`,
      risk: 'Ощущение «я столько делаю, а меня не замечают» при искренней любви с обеих сторон.',
      antidote: 'Раз в неделю делайте 1 осознанный жест именно на ведущем языке любви партнёра.',
      gottmanExercise: '«Банк благодарностей»: каждый вечер назовите 1 конкретный поступок партнёра, который вас согрел.',
    });
  }
  if (growthZones.length === 0) {
    if (dimConflicts.isCompleted) {
      growthZones.push({
        title: 'Разный темп восстановления после рабочего стресса',
        description: `Даже при сильном фундаменте (${compatibilityScore}%), в периоды усталости полезно заранее сверять потребность в тишине и разговоре.`,
        risk: 'Эмоциональное недопонимание в первые часы после тяжёлого рабочего дня.',
        antidote: 'Проговаривать уровень ресурса с порога: «Я очень рад(а) тебя видеть, мне нужно 20 минут тишины, и я весь(вся) твой(твоя)».',
        gottmanExercise: '«Ритуал воссоединения Готтмана»: 6-секундный поцелуй и 2 минуты объятий без гаджетов.',
      });
    } else {
      growthZones.push({
        title: 'Калибровка реакции на конфликтные ситуации',
        description: 'Пройдите опросник «Конфликты & 4 всадника», чтобы узнать привычные сценарии споров каждого партнёра.',
        risk: 'Накопление скрытых обид вместо своевременного мягкого диалога.',
        antidote: 'Использовать формулу «Я-сообщений»: «Когда происходит X, я чувствую Y. Давай сделаем Z».',
        gottmanExercise: '«Мягкий старт беседы»: начинайте обсуждение сложной темы без обвинительного тона.',
      });
    }
  }

  return {
    hasData: true,
    isCoupleReportReady: true,
    waitingFor: null,
    completedTestsCount,
    totalTestsCount,
    p1CompletedCount,
    p2CompletedCount,
    bothCompletedCount,
    compatibilityScore,
    archetypeTitle,
    archetypeSubtitle,
    summary,
    dimensions,
    strengths,
    growthZones,
    partner1Profile,
    partner2Profile,
    weeklyActionPlan: DEFAULT_WEEKLY_PLAN,
  };
}

export function getDemoCoupleAnalysis(profile: CoupleProfile): DeepCoupleAnalysis {
  const p1 = profile.partner1;
  const p2 = profile.partner2;

  const dimensions: CoupleDimensionScore[] = [
    {
      key: 'attachment',
      label: 'Стиль привязанности & Безопасность',
      p1Score: 86,
      p2Score: 90,
      averageScore: 88,
      status: 'excellent',
      description: 'Высокий уровень эмоциональной безопасности, минимальный страх отвержения.',
      isCompleted: true,
    },
    {
      key: 'love_languages',
      label: 'Языки любви & Взаимная забота',
      p1Score: 94,
      p2Score: 92,
      averageScore: 93,
      status: 'excellent',
      description: 'Прекрасное совпадение каналов внимания: Качественное время и Слова поддержки.',
      isCompleted: true,
    },
    {
      key: 'conflicts',
      label: 'Управление конфликтами (Готтман)',
      p1Score: 78,
      p2Score: 84,
      averageScore: 81,
      status: 'good',
      description: 'Умение использовать мягкий старт и тайм-ауты, низкий уровень критики.',
      isCompleted: true,
    },
    {
      key: 'values',
      label: 'Синхронизация ценностей & Будущее',
      p1Score: 96,
      p2Score: 94,
      averageScore: 95,
      status: 'excellent',
      description: 'Единый взгляд на финансы, семейный уклад, личную свободу и цели.',
      isCompleted: true,
    },
    {
      key: 'intimacy',
      label: 'Эмоциональная & Чувственная близость',
      p1Score: 88,
      p2Score: 90,
      averageScore: 89,
      status: 'excellent',
      description: 'Глубокая искренность, открытость в выражении желаний и доверие.',
      isCompleted: true,
    },
    {
      key: 'lifestyle',
      label: 'Ритм жизни & Баланс «Мы / Я»',
      p1Score: 82,
      p2Score: 85,
      averageScore: 83.5,
      status: 'good',
      description: 'Хорошее сочетание совместных планов и автономии для личной перезагрузки.',
      isCompleted: true,
    },
  ];

  return {
    hasData: true,
    isDemo: true,
    isCoupleReportReady: true,
    waitingFor: null,
    completedTestsCount: 6,
    totalTestsCount: 6,
    p1CompletedCount: 6,
    p2CompletedCount: 6,
    bothCompletedCount: 6,
    compatibilityScore: 88,
    archetypeTitle: '«Надёжная гавань & Общий горизонт»',
    archetypeSubtitle: 'Демонстрационный образец: Осознанные союзники с высоким эмоциональным интеллектом',
    summary: `${p1.name} и ${p2.name} демонстрируют зрелую, психологически устойчивую связь (индекс синергии 88%). Ваша пара опирается на взаимное уважение к автономии и высокое качество совместного времени. Фундамент отношений устойчив против токсичных паттернов.`,
    dimensions,
    strengths: [
      {
        title: 'Эмоциональная безопасность и валидация',
        description: `Оба партнёра умеют принимать уязвимость друг друга без обесценивания. ${p1.name} дает структуру и спокойствие, а ${p2.name} привносит тепло и эмоциональную глубину.`,
        icon: 'ShieldHeart',
        metricTag: '94% доверие',
      },
      {
        title: 'Взаимодополняемость языков любви',
        description: `Хотя ведущие каналы различаются (${p1.name}: Время, ${p2.name}: Слова и объятия), вы осознанно наполняете эмоциональные сосуды друг друга микро-касаниями.`,
        icon: 'HeartHandshake',
        metricTag: '93% забота',
      },
      {
        title: 'Низкий уровень 4 всадников Готтмана',
        description: 'В ваших разногласиях практически отсутствует презрение и сарказм. Вы способны признавать ошибки и переходить к конструктивному диалогу.',
        icon: 'CheckCircle2',
        metricTag: '81% мягкий старт',
      },
    ],
    growthZones: [
      {
        title: 'Разный темп восстановления после рабочего стресса',
        description: `Когда накапливается усталость, ${p1.name} склонен к кратковременному уходу в себя (30–40 мин автономии), что ${p2.name} может подсознательно считывать как дистанцирование.`,
        risk: 'Эмоциональное недопонимание в первые часы после возвращения домой.',
        antidote: 'Проговаривать уровень ресурса перед входом: «Я очень рад(а) тебя видеть, мне нужно 20 минут тишины, чтобы перезагрузиться, и я весь(вся) твой(твоя)».',
        gottmanExercise: '«Ритуал воссоединения Готтмана»: 6-секундный поцелуй и 2 минуты объятий без обсуждения бытовых дел.',
      },
    ],
    partner1Profile: {
      attachmentType: 'Надёжный с ценностью автономии',
      topLoveLanguage: 'Качественное время (95%)',
      stressPattern: 'Рационализация и потребность в тишине',
      coreNeed: 'Принятие личного темпа и отсутствие давления',
    },
    partner2Profile: {
      attachmentType: 'Надёжный с высокой эмпатией',
      topLoveLanguage: 'Слова поддержки и объятия (95%)',
      stressPattern: 'Потребность в диалоге и тактильном подтверждении',
      coreNeed: 'Словесное признание ценности и эмоциональный отклик',
    },
    weeklyActionPlan: DEFAULT_WEEKLY_PLAN,
  };
}

