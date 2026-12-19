import React from 'react';
import { Heart, Clock, ArrowRight, Sparkles } from 'lucide-react';
import { TestCategory } from '../../types.ts';
import { getTestMeta } from './testMeta.ts';

interface TestFeaturedCardProps {
  featuredTest: TestCategory;
  onStartTest: (test: TestCategory) => void;
}

export const TestFeaturedCard: React.FC<TestFeaturedCardProps> = ({
  featuredTest,
  onStartTest,
}) => {
  const meta = getTestMeta(featuredTest);

  return (
    <div className="p-5 sm:p-6 rounded-[20px] bg-[var(--surface-solid)] border border-[var(--divider)] shadow-[var(--card-shadow)] space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="text-[12px] font-medium text-[var(--text-3)]">
            Рекомендуемый тест
          </div>
          <h2 className="text-xl sm:text-2xl font-semibold text-[var(--text)] leading-snug">
            {meta.emotionalTitle}
          </h2>
          <div className="text-[13px] text-[var(--text-2)] font-normal">{meta.tagline}</div>
        </div>

        <div className="w-10 h-10 rounded-[10px] bg-[var(--surface-2)] text-[var(--accent)] flex items-center justify-center shrink-0">
          <Heart className="w-5 h-5 stroke-[1.5]" />
        </div>
      </div>

      <p className="text-[14px] text-[var(--text-2)] font-normal leading-relaxed">
        {meta.discoveryText}
      </p>

      <div className="pt-3 flex items-center justify-between gap-3 border-t border-[var(--divider)] flex-wrap">
        <div className="flex items-center gap-1.5 text-[12px] font-normal text-[var(--text-3)] tabular-nums">
          <Clock className="w-3.5 h-3.5 stroke-[1.5]" />
          <span>{meta.estimatedMinutes} мин для двоих</span>
        </div>

        <button
          type="button"
          onClick={() => onStartTest(featuredTest)}
          className="px-4 py-2.5 rounded-[10px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-[13px] font-medium transition-colors cursor-pointer flex items-center gap-1.5 active:scale-[0.98]"
        >
          <span>Пройти тест</span>
          <ArrowRight className="w-4 h-4 stroke-[1.5]" />
        </button>
      </div>
    </div>
  );
};
