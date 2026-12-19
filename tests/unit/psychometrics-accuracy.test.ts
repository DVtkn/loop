import { describe, it, expect } from 'vitest';
import { initialTests, createFreshCoupleProfile } from '../../src/data/questionBank';
import {
  aggregateCategoryScores,
  computePersonalTestInsight,
  computePairTestComparison,
} from '../../src/utils/testInsights';
import { calculateCoupleAnalysis } from '../../src/utils/psychologyEngine';
import { TestCategory } from '../../src/types';

function pickAnswersByCategory(test: TestCategory, targetCategory: string): Record<string, any> {
  const answers: Record<string, any> = {};
  for (const q of test.questions) {
    if (q.type === 'trade_off' && q.tradeOffItems) {
      const alloc: Record<string, number> = {};
      for (const item of q.tradeOffItems) {
        alloc[item.id] = item.id === targetCategory ? 10 : 0;
      }
      answers[q.id] = alloc;
      continue;
    }
    if (q.options && q.options.length > 0) {
      const best =
        q.options.find((opt) => (opt.categoryScores?.[targetCategory] || 0) > 0) ||
        q.options[0];
      answers[q.id] = best.value;
    }
  }
  return answers;
}

describe('Psychometrics & Closeness Engine Accuracy', () => {
  const testS1 = initialTests.find((t) => t.id === 'TEST-S1')!;
  const testS2 = initialTests.find((t) => t.id === 'TEST-S2')!;
  const testS3 = initialTests.find((t) => t.id === 'TEST-S3')!;
  const testS4 = initialTests.find((t) => t.id === 'TEST-S4')!;

  it('includes all 5 love languages (including gifts) in TEST-S2 trade-off question', () => {
    const tradeOff = testS2.questions.find((q) => q.type === 'trade_off');
    expect(tradeOff).toBeDefined();
    const ids = (tradeOff?.tradeOffItems || []).map((i) => i.id);
    expect(ids).toEqual(expect.arrayContaining(['words', 'time', 'touch', 'acts', 'gifts']));
  });

  it('produces distinct personal archetypes for different answers in TEST-S1 (Attachment)', () => {
    const secureAnswers = pickAnswersByCategory(testS1, 'security');
    const anxiousAnswers = pickAnswersByCategory(testS1, 'anxiety');
    const avoidantAnswers = pickAnswersByCategory(testS1, 'avoidance');

    const secureInsight = computePersonalTestInsight(testS1, secureAnswers);
    const anxiousInsight = computePersonalTestInsight(testS1, anxiousAnswers);
    const avoidantInsight = computePersonalTestInsight(testS1, avoidantAnswers);

    expect(secureInsight.archetype).not.toBe(anxiousInsight.archetype);
    expect(anxiousInsight.archetype).not.toBe(avoidantInsight.archetype);
    expect(secureInsight.archetype).not.toBe(avoidantInsight.archetype);
    expect(secureInsight.xpEarned).toBe(100);
  });

  it('detects all 5 love languages including gifts in TEST-S2', () => {
    const wordsInsight = computePersonalTestInsight(testS2, pickAnswersByCategory(testS2, 'words'));
    const giftsInsight = computePersonalTestInsight(testS2, pickAnswersByCategory(testS2, 'gifts'));
    const touchInsight = computePersonalTestInsight(testS2, pickAnswersByCategory(testS2, 'touch'));

    expect(wordsInsight.archetype).not.toBe(giftsInsight.archetype);
    expect(giftsInsight.archetype).not.toBe(touchInsight.archetype);
    expect(giftsInsight.archetype.toLowerCase()).toContain('вниман');
  });

  it('honestly distinguishes constructive repair from Gottman Horsemen in TEST-S3', () => {
    const healthyAnswers = pickAnswersByCategory(testS3, 'responsibility');
    const horsemenAnswers: Record<string, string> = {
      'q-s3-1': 'bottle_up',
      'q-s3-2': 'defensiveness',
      'q-s3-3': 'push_forward',
      'q-s3-4': 'mirror_snark',
      'q-s3-5': 'await_partner_step',
    };

    const healthyInsight = computePersonalTestInsight(testS3, healthyAnswers);
    const horsemenInsight = computePersonalTestInsight(testS3, horsemenAnswers);

    expect(healthyInsight.archetype).not.toBe(horsemenInsight.archetype);
    expect(aggregateCategoryScores(testS3, horsemenAnswers).criticism).toBeGreaterThan(0);
    expect(aggregateCategoryScores(testS3, horsemenAnswers).defensiveness).toBeGreaterThan(0);
  });

  it('does not enforce an artificial 75% synergy floor when partners diverge completely', () => {
    const p1Answers: Record<string, any> = {};
    const p2Answers: Record<string, any> = {};

    for (const q of testS2.questions) {
      if (q.type === 'trade_off' && q.tradeOffItems) {
        p1Answers[q.id] = { words: 10, time: 0, touch: 0, acts: 0, gifts: 0 };
        p2Answers[q.id] = { words: 0, time: 0, touch: 0, acts: 0, gifts: 10 };
      } else if (q.options && q.options.length >= 2) {
        p1Answers[q.id] = q.options[0].value;
        p2Answers[q.id] = q.options[q.options.length - 1].value;
      }
    }

    const divergent = computePairTestComparison(testS2, p1Answers, p2Answers, 'Дмитрий', 'Анна');
    expect(divergent.matchesCount).toBe(0);
    expect(divergent.synergyScore).toBeLessThan(40);

    const identical = computePairTestComparison(testS2, p1Answers, p1Answers, 'Дмитрий', 'Анна');
    expect(identical.matchesCount).toBe(testS2.questions.length);
    expect(identical.synergyScore).toBeGreaterThanOrEqual(95);
  });

  it('computes real answer-driven compatibility and growth zones in calculateCoupleAnalysis', () => {
    const profile = createFreshCoupleProfile('Дмитрий', 'Анна');

    const healthyTests: TestCategory[] = initialTests.map((t) => {
      if (t.id === 'TEST-S1') {
        const ans = pickAnswersByCategory(t, 'security');
        return { ...t, partner1Done: true, partner2Done: true, partner1Answers: ans, partner2Answers: ans };
      }
      if (t.id === 'TEST-S3') {
        const ans = pickAnswersByCategory(t, 'responsibility');
        return { ...t, partner1Done: true, partner2Done: true, partner1Answers: ans, partner2Answers: ans };
      }
      if (t.id === 'TEST-S2') {
        const ans = pickAnswersByCategory(t, 'time');
        return { ...t, partner1Done: true, partner2Done: true, partner1Answers: ans, partner2Answers: ans };
      }
      return t;
    });

    const strainedTests: TestCategory[] = initialTests.map((t) => {
      if (t.id === 'TEST-S1') {
        return {
          ...t,
          partner1Done: true,
          partner2Done: true,
          partner1Answers: pickAnswersByCategory(t, 'anxiety'),
          partner2Answers: pickAnswersByCategory(t, 'avoidance'),
        };
      }
      if (t.id === 'TEST-S3') {
        return {
          ...t,
          partner1Done: true,
          partner2Done: true,
          partner1Answers: pickAnswersByCategory(t, 'criticism'),
          partner2Answers: pickAnswersByCategory(t, 'stonewalling'),
        };
      }
      if (t.id === 'TEST-S2') {
        return {
          ...t,
          partner1Done: true,
          partner2Done: true,
          partner1Answers: pickAnswersByCategory(t, 'words'),
          partner2Answers: pickAnswersByCategory(t, 'gifts'),
        };
      }
      return t;
    });

    const healthyAnalysis = calculateCoupleAnalysis(profile, [], healthyTests);
    const strainedAnalysis = calculateCoupleAnalysis(profile, [], strainedTests);

    expect(healthyAnalysis.compatibilityScore).not.toBeNull();
    expect(strainedAnalysis.compatibilityScore).not.toBeNull();
    expect(healthyAnalysis.compatibilityScore!).toBeGreaterThan(strainedAnalysis.compatibilityScore! + 20);
    expect(strainedAnalysis.partner1Profile.topLoveLanguage).not.toBe(
      strainedAnalysis.partner2Profile.topLoveLanguage
    );
    expect(
      strainedAnalysis.growthZones.some((z) => z.title.includes('Переводчик языков любви'))
    ).toBe(true);
    expect(
      strainedAnalysis.growthZones.some((z) => z.title.includes('Антидот Готтмана'))
    ).toBe(true);
  });

  it('computes Sternberg insights in TEST-S4 without crashing', () => {
    const insight = computePersonalTestInsight(testS4, pickAnswersByCategory(testS4, 'intimacy'));
    expect(insight.archetype.length).toBeGreaterThan(3);
    expect(insight.partnerTip.length).toBeGreaterThan(10);
  });
});
