import { TestCategory } from '../types.ts';

export interface PersonalTestInsight {
  archetype: string;
  archetypeEmoji: string;
  topTrait: string;
  insight: string;
  partnerTip: string;
  xpEarned: number;
}

export interface PairTestComparison {
  synergyScore: number;
  coupleBadge: string;
  coupleBadgeEmoji: string;
  synergySummary: string;
  matchesCount: number;
  totalQuestions: number;
  differencesInsight: string;
  questionComparisons: {
    questionId: string;
    questionText: string;
    p1Label: string;
    p2Label: string;
    isExactMatch: boolean;
    harmonyTip: string;
  }[];
}

/**
 * Aggregate categoryScores defined on selected options in questionBank.ts
 */
export function aggregateCategoryScores(
  test: TestCategory,
  answers: Record<string, any>
): Record<string, number> {
  const totals: Record<string, number> = {};
  if (!test?.questions || !answers) return totals;

  for (const q of test.questions) {
    const val = answers[q.id];
    if (val === undefined || val === null) continue;

    if (typeof val === 'object') {
      for (const [k, pts] of Object.entries(val)) {
        const num = Number(pts);
        if (Number.isFinite(num)) {
          totals[k] = (totals[k] || 0) + num;
        }
      }
      continue;
    }

    const opt = q.options?.find((o) => String(o.value) === String(val));
    if (opt?.categoryScores) {
      for (const [k, pts] of Object.entries(opt.categoryScores)) {
        totals[k] = (totals[k] || 0) + Number(pts || 0);
      }
    }
  }
  return totals;
}

function getTopKey(scores: Record<string, number>, fallback: string): string {
  const entries = Object.entries(scores);
  if (entries.length === 0) return fallback;
  entries.sort((a, b) => b[1] - a[1]);
  return entries[0][0];
}

export function computePersonalTestInsight(
  test: TestCategory,
  answers: Record<string, any>
): PersonalTestInsight {
  const testId = test.id;
  const scores = aggregateCategoryScores(test, answers || {});
  const valuesList = Object.values(answers || {}).map((v) =>
    typeof v === 'object' && v !== null ? JSON.stringify(v) : String(v)
  );
  const rawStr = valuesList.join(' ').toLowerCase();

  // 1. TEST-S2: Пять языков любви (Гэри Чепмен)
  if (testId === 'TEST-S2' || test.slug === 'five-love-languages') {
    const langScores: Record<string, number> = {
      words: scores.words || 0,
      time: scores.time || 0,
      acts: scores.acts || 0,
      touch: scores.touch || 0,
      gifts: scores.gifts || 0,
    };

    Object.values(answers || {}).forEach((val) => {
      if (typeof val === 'object' && val !== null) {
        langScores.words += Number(val.words || 0);
        langScores.time += Number(val.time || 0);
        langScores.acts += Number(val.acts || 0);
        langScores.touch += Number(val.touch || 0);
        langScores.gifts += Number(val.gifts || 0);
      } else {
        const s = String(val).toLowerCase();
        if (s.includes('words')) langScores.words += 5;
        if (s.includes('time')) langScores.time += 5;
        if (s.includes('acts')) langScores.acts += 5;
        if (s.includes('touch')) langScores.touch += 5;
        if (s.includes('gifts')) langScores.gifts += 5;
      }
    });

    const sorted = Object.entries(langScores).sort((a, b) => b[1] - a[1]);
    const winner = sorted[0]?.[1] > 0 ? sorted[0][0] : 'time';
    const second = sorted[1]?.[1] > 0 ? sorted[1][0] : null;
    const labels: Record<string, string> = {
      words: 'Слова поддержки',
      time: 'Качественное время',
      acts: 'Помощь и дела',
      touch: 'Прикосновения',
      gifts: 'Подарки и знаки внимания',
    };
    const secondaryNote = second ? ` (второй канал: ${labels[second]})` : '';

    const map: Record<string, Omit<PersonalTestInsight, 'xpEarned'>> = {
      words: {
        archetype: 'Слова поддержки',
        archetypeEmoji: '💬',
        topTrait: `Слова признания${secondaryNote}`,
        insight: 'Искренние комплименты, благодарность и тёплые слова наполняют вас сильнее всего. Критика и резкий тон ранят особенно глубоко.',
        partnerTip: 'Чаще проговаривайте вслух, за что вы цените партнёра — даже короткое сообщение днём меняет настроение.',
      },
      time: {
        archetype: 'Качественное время',
        archetypeEmoji: '⏳',
        topTrait: `Нераздельное внимание${secondaryNote}`,
        insight: 'Главный признак любви для вас — живое присутствие рядом без телефонов, отвлечений и спешки.',
        partnerTip: 'Выделяйте хотя бы 20 минут вечером только друг для друга — без экранов и рабочих чатов.',
      },
      acts: {
        archetype: 'Помощь и забота на деле',
        archetypeEmoji: '🤝',
        topTrait: `Забота в действиях${secondaryNote}`,
        insight: 'Любовь для вас ощущается в конкретных поступках: когда партнёр берёт на себя часть забот без напоминаний.',
        partnerTip: 'Сделайте за партнёра то, что обычно его утомляет — это прозвучит громче любых слов.',
      },
      touch: {
        archetype: 'Прикосновения и тепло',
        archetypeEmoji: '🫂',
        topTrait: `Тактильная близость${secondaryNote}`,
        insight: 'Объятия, прикосновения за руку и физическая близость мгновенно возвращают вам чувство спокойствия и опоры.',
        partnerTip: 'Обнимайте партнёра при встрече не меньше 6 секунд — это реально снижает уровень стресса.',
      },
      gifts: {
        archetype: 'Знаки внимания',
        archetypeEmoji: '🎁',
        topTrait: `Внимательные сюрпризы${secondaryNote}`,
        insight: 'Дело не в цене подарка, а в том, что о вас подумали заранее и запомнили маленькую деталь.',
        partnerTip: 'Записывайте мелкие хотелки партнёра в Книгу заботы и радуйте неожиданными сюрпризами без повода.',
      },
    };

    return { ...(map[winner] || map.time), xpEarned: 100 };
  }

  // 2. TEST-S1: Стили привязанности (ECR-R)
  if (testId === 'TEST-S1' || test.slug === 'attachment-style') {
    let secure = (scores.security || 0) + (scores.secure || 0);
    let anxious = (scores.anxiety || 0) + (scores.anxious || 0);
    let avoidant = (scores.avoidance || 0) + (scores.avoidant || 0);

    if (rawStr.includes('direct_talk') || rawStr.includes('open_talk') || rawStr.includes('mutual_respect') || rawStr.includes('daily_warmth') || rawStr.includes('welcome_closeness') || rawStr.includes('trust_calm')) {
      secure += 4;
    }
    if (rawStr.includes('anxiety_check') || rawStr.includes('immediate_contact') || rawStr.includes('daily_pings') || rawStr.includes('fear_distance') || rawStr.includes('need_reassurance')) {
      anxious += 4;
    }
    if (rawStr.includes('avoidant_pullback') || rawStr.includes('need_solitude') || rawStr.includes('need_timeout') || rawStr.includes('enjoy_autonomy') || rawStr.includes('need_private_space') || rawStr.includes('withdraw')) {
      avoidant += 4;
    }

    if (anxious >= 12 && anxious >= avoidant && anxious >= secure * 0.65) {
      return {
        archetype: 'Ищущий близости (тревожный паттерн)',
        archetypeEmoji: '💗',
        topTrait: 'Высокая чувствительность к дистанции',
        insight: 'Вам важно чувствовать предсказуемую эмоциональную связь. Паузы и недосказанность партнёра могут вызывать тревогу и желание срочно прояснить отношения.',
        partnerTip: 'Если нужно время на перезагрузку, всегда обозначайте срок возврата: «Мне нужно 20 минут, и я вернусь к тебе».',
        xpEarned: 100,
      };
    }
    if (avoidant >= 12 && avoidant > anxious && avoidant >= secure * 0.65) {
      return {
        archetype: 'Ценящий автономию (избегающий паттерн)',
        archetypeEmoji: '🌿',
        topTrait: 'Потребность в личном пространстве',
        insight: 'В напряжении вы восстанавливаетесь через тишину и самостоятельность. Давление в момент усталости заставляет вас закрываться ещё сильнее.',
        partnerTip: 'Не воспринимайте потребность партнёра в паузе как холодность — проговаривайте, когда вам комфортно вернуться к разговору.',
        xpEarned: 100,
      };
    }
    return {
      archetype: 'Надёжная привязанность',
      archetypeEmoji: '🛡️',
      topTrait: 'Устойчивость и открытость диалогу',
      insight: 'Вам комфортно и в глубокой близости, и в личной автономии. Вы способны говорить о своих чувствах прямо, без манипуляций и ухода в обиду.',
      partnerTip: 'Ваше спокойствие — сильная опора для пары. Помогайте партнёру чувствовать безопасность, называя свои чувства открыто.',
      xpEarned: 100,
    };
  }

  // 3. TEST-S3: Четыре всадника Готтмана (Конфликты)
  if (testId === 'TEST-S3' || test.slug === 'gottman-four-horsemen') {
    let soft =
      (scores.responsibility || 0) +
      (scores.respect || 0) +
      (scores.softness || 0) +
      (scores.soft_startup || 0) +
      (scores.repair || 0) +
      (scores.constructiveness || 0);
    let defensive =
      (scores.defensiveness || 0) +
      (scores.criticism || 0) +
      (scores.contempt || 0);
    let stonewall =
      (scores.stonewalling || 0) +
      (scores.avoidance || 0);

    if (rawStr.includes('soft_startup') || rawStr.includes('empathy_validation') || rawStr.includes('debrief_together') || rawStr.includes('repair_embrace') || rawStr.includes('gottman_break')) soft += 4;
    if (rawStr.includes('defensiveness') || rawStr.includes('mirror_snark') || rawStr.includes('bottle_up') || rawStr.includes('criticism')) defensive += 6;
    if (rawStr.includes('stonewall_shield') || rawStr.includes('shut_down') || rawStr.includes('silent_fix')) stonewall += 6;

    if (defensive >= 6 && defensive >= stonewall && defensive >= soft * 0.45) {
      return {
        archetype: 'Стиль защиты и контраргументов',
        archetypeEmoji: '⚡',
        topTrait: 'Реакция на критику через оборону',
        insight: 'В споре вам хочется немедленно объяснить свою правоту. По Готтману защита часто мешает партнёру почувствовать, что его боль услышали.',
        partnerTip: 'Попробуйте антидот: сначала признайте хотя бы 10% правоты партнёра, и только потом озвучивайте свой взгляд.',
        xpEarned: 100,
      };
    }
    if (stonewall >= 6 && stonewall > defensive && stonewall >= soft * 0.45) {
      return {
        archetype: 'Замирание и уход в тишину',
        archetypeEmoji: '🌊',
        topTrait: 'Эмоциональная перегрузка в споре',
        insight: 'Когда разговор накаляется, ваша нервная система перегружается и хочется замолчать или уйти. Партнёр может ошибочно считать это равнодушием.',
        partnerTip: 'Используйте правило 20 минут: скажите «Я перегружен(а), давай сделаем паузу 20 минут и вернёмся спокойно».',
        xpEarned: 100,
      };
    }
    return {
      archetype: 'Мастер мягкого старта',
      archetypeEmoji: '🕊️',
      topTrait: 'Конструктивный диалог и примирение',
      insight: 'Вы умеете замечать напряжение на раннем этапе, переводить претензии в Я-высказывания и вовремя восстанавливать контакт.',
      partnerTip: 'Продолжайте закреплять привычку короткого «разбора полётов» после спора, когда эмоции уже утихли.',
      xpEarned: 100,
    };
  }

  // 4. TEST-S4: Баланс страсти и тепла (Интимность)
  if (testId === 'TEST-S4' || test.slug === 'intimacy-passion') {
    const top = getTopKey(scores, rawStr.includes('spontaneous') ? 'passion' : rawStr.includes('emotional') ? 'intimacy' : 'commitment');
    if (top === 'passion' || rawStr.includes('spontaneous') || rawStr.includes('novelty')) {
      return {
        archetype: 'Искра и спонтанность',
        archetypeEmoji: '🔥',
        topTrait: 'Новизна, флирт и живая страсть',
        insight: 'Для вас важны эффект новизны, смена обстановки и игривый флирт в течение дня — бытовая предсказуемость быстро гасит интерес.',
        partnerTip: 'Устраивайте неожиданные свидания вне дома и оставляйте лёгкие намёки в переписке ещё днём.',
        xpEarned: 100,
      };
    }
    if (top === 'commitment' || rawStr.includes('solid_commitment') || rawStr.includes('stability')) {
      return {
        archetype: 'Глубокое доверие и опора',
        archetypeEmoji: '🤍',
        topTrait: 'Близость через эмоциональную безопасность',
        insight: 'Ваша чувственность раскрывается там, где есть полное доверие, спокойствие и ощущение надёжности партнёра.',
        partnerTip: 'Начинайте сближение с душевного разговора и нежных прикосновений без спешки.',
        xpEarned: 100,
      };
    }
    return {
      archetype: 'Тёплая эмоциональная близость',
      archetypeEmoji: '❤️',
      topTrait: 'Соединение нежности и притяжения',
      insight: 'Для вас физическое притяжение неразрывно связано с эмоциональным контактом и вниманием в обычные будни.',
      partnerTip: 'Обсуждайте свои желания в спокойной обстановке — открытость усиливает взаимное притяжение.',
      xpEarned: 100,
    };
  }

  // 5. TEST-C1: Идеальный совместный день (Ритм и досуг)
  if (testId === 'TEST-C1' || test.slug === 'ideal-day') {
    const isCozy = rawStr.includes('home') || rawStr.includes('cozy') || rawStr.includes('wellness') || rawStr.includes('relax');
    const isActive = rawStr.includes('sport') || rawStr.includes('nature') || rawStr.includes('culture') || rawStr.includes('friends');
    if (isCozy && !isActive) {
      return {
        archetype: 'Хранитель домашнего уюта',
        archetypeEmoji: '☕',
        topTrait: 'Восстановление в спокойной атмосфере',
        insight: 'Идеальный выходной для вас — неспешное утро, вкусная еда, кино или прогулка без плотного графика.',
        partnerTip: 'Если партнёр любит активность, чередуйте формат: один выходной на выезде, второй — дома вдвоём.',
        xpEarned: 100,
      };
    }
    if (isActive && !isCozy) {
      return {
        archetype: 'Искатель новых впечатлений',
        archetypeEmoji: '🧭',
        topTrait: 'Сближение через совместные события',
        insight: 'Новые места, поездки и живые эмоции заряжают вас и создают самые яркие общие воспоминания.',
        partnerTip: 'Планируйте совместные вылазки заранее, оставляя партнёру время на спокойный отдых после них.',
        xpEarned: 100,
      };
    }
    return {
      archetype: 'Гибкий баланс ритмов',
      archetypeEmoji: '⚖️',
      topTrait: 'Гармония между активностью и отдыхом',
      insight: 'Вам одинаково хорошо и в новом ресторане, и в тихом вечере дома — главное, чтобы это было осознанное время вдвоём.',
      partnerTip: 'Договаривайтесь в пятницу вечером, какого формата — тихого или активного — хочется на этих выходных.',
      xpEarned: 100,
    };
  }

  // 6. TEST-D1: Семейные сценарии и быт
  if (testId === 'TEST-D1' || test.slug === 'family-scenarios') {
    const isCommon = rawStr.includes('common') || rawStr.includes('shared') || rawStr.includes('traditions');
    const isSplit = rawStr.includes('split') || rawStr.includes('separate') || rawStr.includes('autonomy');
    if (isSplit && !isCommon) {
      return {
        archetype: 'Партнёрство и личная автономия',
        archetypeEmoji: '🏛️',
        topTrait: 'Чёткие границы в бюджете и быту',
        insight: 'Вам важно, чтобы у каждого оставалась финансовая и личная свобода при понятных договорённостях об общих расходах.',
        partnerTip: 'Зафиксируйте прозрачное правило «общего котла» на базовые траты и личного бюджета без отчётности.',
        xpEarned: 100,
      };
    }
    return {
      archetype: 'Общий дом и семейные традиции',
      archetypeEmoji: '🏡',
      topTrait: 'Единая команда в быту и планах',
      insight: 'Общие цели, семейные ритуалы и ощущение «мы в одной лодке» создают для вас прочный фундамент.',
      partnerTip: 'Проводите короткую сверку планов и бытовых задач раз в неделю, чтобы не копилась скрытая усталость.',
      xpEarned: 100,
    };
  }

  // 7. TEST-D2: Стратегии в конфликте (Томас–Килманн)
  if (testId === 'TEST-D2' || test.slug === 'conflict-resolution') {
    if (rawStr.includes('competing')) {
      return {
        archetype: 'Прямота и настойчивость',
        archetypeEmoji: '🎯',
        topTrait: 'Чёткое отстаивание позиции',
        insight: 'Вы не боитесь острых тем и готовы быстро принимать решения, но в паре важно оставлять место и для взгляда партнёра.',
        partnerTip: 'Заканчивайте свой аргумент вопросом: «А как эта ситуация ощущается с твоей стороны?»',
        xpEarned: 100,
      };
    }
    if (rawStr.includes('avoiding') || rawStr.includes('accommodating')) {
      return {
        archetype: 'Сглаживание углов',
        archetypeEmoji: '🍃',
        topTrait: 'Сохранение мира ценой своих желаний',
        insight: 'Вам проще уступить или перевести тему, чем спорить. Риск — накопить внутреннюю усталость от невысказанных просьб.',
        partnerTip: 'Практикуйте маленькие честные просьбы каждый день, чтобы ваши потребности не оставались в тени.',
        xpEarned: 100,
      };
    }
    return {
      archetype: 'Сотрудничество и поиск win-win',
      archetypeEmoji: '🤝',
      topTrait: 'Решение задач вместе против проблемы',
      insight: 'Вы ищете вариант, который уважает интересы обоих, а не просто делит уступки пополам.',
      partnerTip: 'Формулируйте разногласия как общую задачу: «Мы вдвоём против проблемы, а не друг против друга».',
      xpEarned: 100,
    };
  }

  // 8. TEST-PT & any other test: Темперамент и ресурс
  const topScoreKey = getTopKey(scores, 'balance');
  const isIntrovert = rawStr.includes('quiet') || rawStr.includes('solo') || rawStr.includes('calm') || rawStr.includes('introvert');
  if (isIntrovert) {
    return {
      archetype: 'Глубокий и спокойный ритм',
      archetypeEmoji: '🌙',
      topTrait: 'Восстановление в тишине и качестве контакта',
      insight: 'После насыщенного дня вам важнее тихий разговор с близким человеком, чем шумная компания.',
      partnerTip: 'Берегите свою социальную батарейку и заранее предупреждайте партнёра, когда нужен тихий вечер.',
      xpEarned: 100,
    };
  }
  return {
    archetype: 'Открытый и живой темперамент',
    archetypeEmoji: '☀️',
    topTrait: `Ведущий фокус: ${topScoreKey === 'balance' ? 'гармоничный ритм' : topScoreKey}`,
    insight: 'Ваши ответы показывают живой интерес к совместному развитию и открытость к диалогу с партнёром.',
    partnerTip: 'Обсудите результаты этого теста за чашкой чая — сверка ожиданий сближает сильнее любых догадок.',
    xpEarned: 100,
  };
}

function formatTradeOffSummary(q: any, alloc: Record<string, number>): string {
  const entries = Object.entries(alloc || {})
    .map(([k, v]) => [k, Number(v) || 0] as const)
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1]);
  if (entries.length === 0) return 'Не распределено';
  const topItems = entries.slice(0, 2).map(([k, v]) => {
    const item = q.tradeOffItems?.find((it: any) => it.id === k);
    const shortLabel = item?.label ? item.label.split(' ')[0] : k;
    return `${shortLabel} (${v})`;
  });
  return topItems.join(', ');
}

function computeTradeOffSimilarity(a: Record<string, number>, b: Record<string, number>): number {
  const keys = Array.from(new Set([...Object.keys(a || {}), ...Object.keys(b || {})]));
  if (keys.length === 0) return 0.5;
  let diffSum = 0;
  let totalSum = 0;
  for (const k of keys) {
    const va = Number(a?.[k]) || 0;
    const vb = Number(b?.[k]) || 0;
    diffSum += Math.abs(va - vb);
    totalSum += va + vb;
  }
  if (totalSum === 0) return 0.5;
  return Math.max(0, 1 - diffSum / totalSum);
}

export function computePairTestComparison(
  test: TestCategory,
  p1Answers: Record<string, any>,
  p2Answers: Record<string, any>,
  p1Name: string,
  p2Name: string
): PairTestComparison {
  const questions = test.questions || [];
  let exactMatchesCount = 0;
  let similarityAccum = 0;
  let answeredBothCount = 0;

  const questionComparisons = questions.map((q) => {
    const a1 = p1Answers?.[q.id];
    const a2 = p2Answers?.[q.id];

    let p1Label = 'Нет ответа';
    let p2Label = 'Нет ответа';
    let isExactMatch = false;
    let qSimilarity = 0;

    if (q.type === 'trade_off' && typeof a1 === 'object' && typeof a2 === 'object' && a1 && a2) {
      answeredBothCount++;
      p1Label = formatTradeOffSummary(q, a1);
      p2Label = formatTradeOffSummary(q, a2);
      qSimilarity = computeTradeOffSimilarity(a1, a2);
      isExactMatch = qSimilarity >= 0.7;
      if (isExactMatch) exactMatchesCount++;
      similarityAccum += qSimilarity;
    } else {
      const opt1 = q.options?.find((o) => String(o.value) === String(a1));
      const opt2 = q.options?.find((o) => String(o.value) === String(a2));
      p1Label = opt1 ? opt1.label : a1 !== undefined ? String(a1) : 'Нет ответа';
      p2Label = opt2 ? opt2.label : a2 !== undefined ? String(a2) : 'Нет ответа';

      if (a1 !== undefined && a2 !== undefined) {
        answeredBothCount++;
        isExactMatch = String(a1) === String(a2);
        if (isExactMatch) {
          exactMatchesCount++;
          qSimilarity = 1;
        } else {
          // Check if both options share the same scaleId -> partial alignment (0.45)
          qSimilarity = opt1?.scaleId && opt1.scaleId === opt2?.scaleId ? 0.45 : 0.15;
        }
        similarityAccum += qSimilarity;
      }
    }

    const harmonyTip = isExactMatch
      ? `Вы оба смотрите на это одинаково — сильная точка опоры для ${p1Name} и ${p2Name}.`
      : `Обсудите за 2 минуты: почему для ${p1Name} важно «${p1Label.slice(0, 35)}», а для ${p2Name} — «${p2Label.slice(0, 35)}»?`;

    return {
      questionId: q.id,
      questionText: q.text,
      p1Label,
      p2Label,
      isExactMatch,
      harmonyTip,
    };
  });

  const total = questions.length || 1;
  const effectiveDenom = answeredBothCount || total;
  // Real, honest synergy score (0–100%, no artificial 75% floor)
  const synergyScore = Math.min(100, Math.max(0, Math.round((similarityAccum / effectiveDenom) * 100)));

  let coupleBadge = 'Разные, но интересные';
  let coupleBadgeEmoji = '🧭';
  let synergySummary = `У вас ${exactMatchesCount} из ${total} точных совпадений — различия показывают, где важно договориться заранее.`;
  let differencesInsight = `Разные ответы — не проблема, а карта того, как ${p1Name} и ${p2Name} могут лучше понимать друг друга.`;

  if (synergyScore >= 80) {
    coupleBadge = 'На одной волне';
    coupleBadgeEmoji = '✨';
    synergySummary = `Высокое совпадение (${synergyScore}%): вы интуитивно чувствуете и понимаете друг друга в этой сфере.`;
    differencesInsight = exactMatchesCount === total
      ? 'Полное совпадение по всем вопросам — отличная опора для пары.'
      : 'Небольшие различия делают вашу динамику живой и дополняют друг друга.';
  } else if (synergyScore >= 55) {
    coupleBadge = 'Хороший баланс';
    coupleBadgeEmoji = '🤝';
    synergySummary = `Совпадение ${synergyScore}%: у вас прочная общая база и несколько интересных отличий для обсуждения.`;
    differencesInsight = 'Посмотрите карточки с разными ответами ниже — один короткий разговор снимет лишние догадки.';
  }

  return {
    synergyScore,
    coupleBadge,
    coupleBadgeEmoji,
    synergySummary,
    matchesCount: exactMatchesCount,
    totalQuestions: total,
    differencesInsight,
    questionComparisons,
  };
}
