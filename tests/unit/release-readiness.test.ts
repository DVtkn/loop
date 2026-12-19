import { describe, it, expect } from 'vitest';
import React from 'react';
import { render } from '@testing-library/react';
import { computeCoupleRatingAnalytics } from '../../src/utils/rankingEngine';
import { calculateRadarMetrics } from '../../src/components/radar/radarUtils';
import { MetricChip } from '../../src/components/ui/MetricChip';
import { ActionRow } from '../../src/components/ui/ActionRow';
import { createFreshCoupleProfile, getFreshTests } from '../../src/data/questionBank';

describe('Release-Readiness Regression Tests', () => {
  it('rankingEngine: 0 XP couple has 0 totalXP (no hardcoded +50 baseline) and real timeline', () => {
    const analytics = computeCoupleRatingAnalytics({
      xpHistory: [],
      totalXP: 0,
      tests: [],
      dateInvites: [],
      smallCravings: [],
      loveTaps: [],
      pulseHistory: [],
      challenges: [],
      p1Name: 'Макс',
      p2Name: 'Анна',
    });

    expect(analytics.totalXP).toBe(0);
    expect(analytics.partner1Percent).toBe(50);
    expect(analytics.partner2Percent).toBe(50);
    expect(analytics.timelineData).toHaveLength(2);
    expect(analytics.timelineData[0].total).toBe(0);
    expect(analytics.timelineData[1].total).toBe(0);
  });

  it('rankingEngine: builds cumulative timeline from real xpHistory timestamps', () => {
    const analytics = computeCoupleRatingAnalytics({
      xpHistory: [
        { id: '1', points: 100, reason: 'Тест', category: 'test', partnerId: 'partner1', timestamp: '2026-12-10T10:00:00Z' },
        { id: '2', points: 50, reason: 'Свидание', category: 'date', partnerId: 'partner2', timestamp: '2026-12-11T10:00:00Z' },
      ],
      totalXP: 150,
      tests: [],
      dateInvites: [],
      smallCravings: [],
      loveTaps: [],
      pulseHistory: [],
      challenges: [],
      p1Name: 'Макс',
      p2Name: 'Анна',
    });

    expect(analytics.timelineData.length).toBeGreaterThanOrEqual(2);
    expect(analytics.timelineData[analytics.timelineData.length - 1].total).toBe(150);
  });

  it('radarUtils: populates isCompletedByMe and isCompletedByPartner on all 6 spheres', () => {
    const profile = createFreshCoupleProfile('Макс', 'Анна', '2025-01-01');
    const tests = getFreshTests();
    if (tests[0]) {
      tests[0].partner1Done = true;
      tests[0].partner2Done = false;
    }

    const metrics = calculateRadarMetrics({
      coupleProfile: profile,
      pulseHistory: [],
      tests,
      challenges: [],
      smallCravings: [],
      moodHistory: [],
    });

    expect(metrics).toHaveLength(6);
    for (const m of metrics) {
      expect(typeof m.isCompletedByMe).toBe('boolean');
      expect(typeof m.isCompletedByPartner).toBe('boolean');
    }
    const trust = metrics.find((m) => m.key === 'trust');
    expect(trust?.isCompletedByMe).toBe(true);
    expect(trust?.isCompletedByPartner).toBe(false);
  });

  it('UI primitives: MetricChip and ActionRow render real Tailwind classes without escaped ${...}', () => {
    const { container: chipContainer } = render(
      React.createElement(MetricChip, { label: 'Стрик', value: 7, variant: 'accent' })
    );
    const chipDiv = chipContainer.firstElementChild;
    expect(chipDiv?.className).not.toContain('${');
    expect(chipDiv?.className).toContain('inline-flex');

    const { container: rowContainer } = render(
      React.createElement(ActionRow, { title: 'Профиль', onClick: () => {} })
    );
    const rowDiv = rowContainer.firstElementChild;
    expect(rowDiv?.className).not.toContain('${');
    expect(rowDiv?.className).toContain('cursor-pointer');
  });
});
