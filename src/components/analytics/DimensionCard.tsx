import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Sparkles, AlertTriangle, ShieldCheck, Zap } from 'lucide-react';
import { triggerHaptic } from '../../utils/haptics';
import { PracticeInfo } from './PracticeModal';

export interface DimensionData {
  id: string;
  title: string;
  sphere: string;
  score: number;
  partner1Score: number;
  partner2Score: number;
  status: 'growth' | 'strength';
  statusLabel: string;
  p1Label: string;
  p2Label: string;
  diagnostic: string;
  howToBoost: string[];
  practice: PracticeInfo;
}

interface DimensionCardProps {
  dimension: DimensionData;
  onOpenPractice: (practice: PracticeInfo) => void;
  defaultExpanded?: boolean;
}

export const DimensionCard: React.FC<DimensionCardProps> = ({
  dimension,
  onOpenPractice,
  defaultExpanded = false,
}) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  const toggleExpand = () => {
    triggerHaptic('selection');
    setIsExpanded(!isExpanded);
  };

  const isGrowth = dimension.status === 'growth';

  return (
    <div
      className={`rounded-[20px] border transition-colors overflow-hidden bg-[var(--surface-solid)] ${
        isGrowth
          ? 'border-[var(--taupe-border)]'
          : 'border-[var(--sage-border)]'
      }`}
    >
      {/* Top Header Card (Always visible, click to toggle) */}
      <div
        onClick={toggleExpand}
        className="p-4 sm:p-5 cursor-pointer flex items-center justify-between gap-3 select-none"
      >
        <div className="space-y-1.5 min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="font-semibold text-sm sm:text-base text-[var(--text)]">
              {dimension.title}
            </h4>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-semibold flex items-center gap-1 shrink-0 border ${
                isGrowth
                  ? 'bg-[var(--taupe-tint)] text-[var(--taupe)] border-[var(--taupe-border)]'
                  : 'bg-[var(--sage-tint)] text-[var(--sage-text)] border-[var(--sage-border)]'
              }`}
            >
              {isGrowth ? <AlertTriangle className="w-3 h-3" /> : <ShieldCheck className="w-3 h-3" />}
              <span>{dimension.statusLabel}</span>
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs text-[var(--text-3)] font-medium tabular-nums">
            <span>
              {dimension.p1Label}: <strong className="text-[var(--text)] font-semibold">{dimension.partner1Score}%</strong>
            </span>
            <span>•</span>
            <span>
              {dimension.p2Label}: <strong className="text-[var(--text)] font-semibold">{dimension.partner2Score}%</strong>
            </span>
          </div>

          {/* Mini progress bar */}
          <div className="w-full h-1.5 rounded-full bg-[var(--stone-tint)] overflow-hidden mt-1">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isGrowth ? 'bg-[var(--coral)]' : 'bg-[var(--sage)]'
              }`}
              style={{ width: `${dimension.score}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            className={`font-semibold text-lg sm:text-xl tracking-tight tabular-nums ${
              isGrowth ? 'text-[var(--taupe)]' : 'text-[var(--sage-text)]'
            }`}
          >
            {dimension.score}%
          </span>
          <div className="w-7 h-7 rounded-full bg-[var(--stone-tint)] flex items-center justify-center text-[var(--text-3)]">
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </div>
      </div>

      {/* Expanded Accordion Body */}
      {isExpanded && (
        <div className="px-4 pb-5 sm:px-5 space-y-4 border-t border-[var(--divider)] pt-4 animate-fadeIn">
          {/* 1. Psychological Diagnostic Box */}
          <div className="p-3.5 sm:p-4 rounded-2xl bg-[var(--taupe-tint)] border border-[var(--taupe-border)] space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--taupe)]">
              <span>🔍</span>
              <span>Диагностика пары по тесту:</span>
            </div>
            <p className="text-xs sm:text-sm text-[var(--text)] leading-relaxed font-normal">
              {dimension.diagnostic}
            </p>
          </div>

          {/* 2. How to Boost to 90%+ Box */}
          <div className="p-3.5 sm:p-4 rounded-2xl bg-[var(--sage-tint)] border border-[var(--sage-border)] space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--sage-text)]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Как повысить показатель до 90%+:</span>
            </div>
            <ul className="text-xs sm:text-sm text-[var(--text)] space-y-2 leading-relaxed">
              {dimension.howToBoost.map((tip, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-[var(--sage-text)] font-semibold shrink-0">•</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* 3. Actionable Micro-Practice Button */}
          <div>
            <button
              type="button"
              onClick={() => onOpenPractice(dimension.practice)}
              className="w-full min-h-[44px] py-3 px-4 rounded-xl bg-[var(--burgundy)] hover:bg-[var(--burgundy-hover)] active:scale-[0.98] text-white font-semibold text-xs sm:text-sm transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <Zap className="w-4 h-4 fill-white" />
              <span>Запустить 3-мин практику: «{dimension.practice.title}» (+{dimension.practice.xp} XP)</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
