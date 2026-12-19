import React from 'react';
import { motion } from 'motion/react';
import { ChevronRight } from 'lucide-react';

// =======================================================================
// SEMANTIC COLOR SYSTEM (100% Flat Cherry Lacquer, Burgundy, Coral, Sage, Stone, Taupe)
// =======================================================================

export type SemanticColorType =
  | 'warmth'
  | 'mood'
  | 'time'
  | 'care'
  | 'gamification'
  | 'dialogue'
  | 'danger'
  | string;

export interface SemanticToken {
  solid: string;
  tint: string;
  border: string;
  text: string;
}

export function getSemanticToken(typeOrColor?: SemanticColorType): SemanticToken {
  const c = (typeOrColor || 'warmth').toLowerCase().trim();

  // 1. Тепло / забота / любовь / Primary (Вишнёвый лак)
  if (
    c === 'warmth' ||
    c === 'rose' ||
    c === 'red' ||
    c === 'pink' ||
    c === 'love' ||
    c === 'hug' ||
    c === 'var(--accent)'
  ) {
    return {
      solid: 'var(--accent)',
      tint: 'var(--surface-blush)',
      border: 'var(--surface-blush-border)',
      text: 'var(--accent)',
    };
  }

  // 2. Настроение / уют / идеи (Rose-Taupe — ноль жёлтого/оранжевого)
  if (
    c === 'mood' ||
    c === 'taupe' ||
    c === 'amber' ||
    c === 'orange' ||
    c === 'gold' ||
    c === 'yellow' ||
    c === 'energy' ||
    c === 'pulse'
  ) {
    return {
      solid: 'var(--taupe)',
      tint: 'var(--taupe-tint)',
      border: 'var(--taupe-border)',
      text: 'var(--taupe)',
    };
  }

  // 3. Время / фото / планы (Светлый камень)
  if (
    c === 'time' ||
    c === 'miss' ||
    c === 'photo' ||
    c === 'calendar' ||
    c === 'blue' ||
    c === 'sky' ||
    c === 'stone'
  ) {
    return {
      solid: 'var(--stone)',
      tint: 'var(--stone-tint)',
      border: 'var(--stone-border)',
      text: 'var(--stone)',
    };
  }

  // 4. Забота / гармония / выполненное (Прохладный шалфей)
  if (
    c === 'care' ||
    c === 'mint' ||
    c === 'sage' ||
    c === 'emerald' ||
    c === 'green' ||
    c === 'teal' ||
    c === 'health' ||
    c === 'craving'
  ) {
    return {
      solid: 'var(--sage)',
      tint: 'var(--sage-tint)',
      border: 'var(--sage-border)',
      text: 'var(--sage-text)',
    };
  }

  // 5. Достижения / уровни / тесты (Глубокий бургунди)
  if (
    c === 'gamification' ||
    c === 'burgundy' ||
    c === 'indigo' ||
    c === 'violet' ||
    c === 'xp' ||
    c === 'award' ||
    c === 'level' ||
    c === 'test' ||
    c === 'tests' ||
    c === 'rank'
  ) {
    return {
      solid: 'var(--burgundy)',
      tint: 'var(--burgundy-tint)',
      border: 'var(--burgundy-border)',
      text: 'var(--burgundy)',
    };
  }

  // 6. Разговоры / Сова / вопросы (Холодный розово-коралловый)
  if (
    c === 'dialogue' ||
    c === 'coral' ||
    c === 'purple' ||
    c === 'lavender' ||
    c === 'owl' ||
    c === 'chat' ||
    c === 'talk' ||
    c === 'question'
  ) {
    return {
      solid: 'var(--coral)',
      tint: 'var(--surface-blush)',
      border: 'var(--surface-blush-border)',
      text: 'var(--coral)',
    };
  }

  // Опасные действия / выход
  if (c === 'danger' || c === 'logout') {
    return {
      solid: 'var(--accent)',
      tint: 'var(--surface-blush)',
      border: 'var(--surface-blush-border)',
      text: 'var(--accent)',
    };
  }

  return {
    solid: 'var(--accent)',
    tint: 'var(--surface-blush)',
    border: 'var(--surface-blush-border)',
    text: 'var(--accent)',
  };
}

// Backward-compat alias for pastel token queries
export function getPastelToken(color?: string) {
  const token = getSemanticToken(color);
  return {
    bg: 'bg-[var(--surface-blush)]',
    border: 'border-[var(--surface-blush-border)]',
    text: token.text,
  };
}

// =======================================================================
// 1. STAT-TILE (Факты, числа, плоская поверхность 2026 Editorial)
// =======================================================================
interface StatTileProps {
  icon: React.ReactNode;
  value: string | number | React.ReactNode;
  label: string;
  color?: SemanticColorType;
}

export const StatTile: React.FC<StatTileProps> = ({
  icon,
  value,
  label,
  color = 'gamification',
}) => {
  const token = getSemanticToken(color);

  return (
    <div className="flex flex-col p-4 sm:p-5 rounded-[20px] bg-[var(--surface-solid)] border border-[var(--card-border)] relative overflow-hidden transition-colors">
      <div className="flex items-center justify-between mb-2.5">
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border"
          style={{
            backgroundColor: token.tint,
            borderColor: token.border,
            color: token.text,
          }}
        >
          {icon}
        </div>
      </div>
      <div className="text-2xl sm:text-3xl font-semibold text-[var(--text)] leading-none tracking-tight tabular-nums">
        {value}
      </div>
      <div className="text-xs text-[var(--text-2)] font-medium mt-1.5 line-clamp-2">
        {label}
      </div>
    </div>
  );
};

// =======================================================================
// 2. CAROUSEL-TILE (Горизонтальный ряд инструментов пары)
// =======================================================================
export interface CarouselItem {
  id: string;
  icon: React.ReactNode;
  title: string;
  onClick: () => void;
  color?: SemanticColorType;
}

interface CarouselTileProps {
  items: CarouselItem[];
  title?: string;
}

export const CarouselTile: React.FC<CarouselTileProps> = ({ items, title }) => {
  return (
    <div className="space-y-2.5 shrink-0 w-full overflow-hidden">
      {title && (
        <h3 className="text-xs font-semibold text-[var(--text-3)] px-0.5">
          {title}
        </h3>
      )}
      <div className="flex gap-2.5 overflow-x-auto pb-2 no-scrollbar px-0.5 snap-x snap-mandatory">
        {items.map((item) => {
          const token = getSemanticToken(item.color);
          return (
            <motion.button
              key={item.id}
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={item.onClick}
              className="flex-none min-w-[105px] max-w-[120px] p-3 rounded-2xl bg-[var(--surface-solid)] border border-[var(--divider)] hover:bg-[var(--surface-hover)] flex flex-col items-start gap-2 transition-colors snap-start cursor-pointer group text-left"
            >
              <div
                className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border"
                style={{
                  backgroundColor: token.tint,
                  borderColor: token.border,
                  color: token.text,
                }}
              >
                {item.icon}
              </div>
              <span className="text-xs font-semibold text-[var(--text)] leading-tight line-clamp-2">
                {item.title}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

// =======================================================================
// 3. ACTION-ROW (Группа действий, iOS Inset Grouped строка с шевроном)
// =======================================================================
interface ActionRowProps {
  icon: React.ReactNode;
  title: string;
  value?: string;
  onClick: () => void;
  color?: SemanticColorType;
  danger?: boolean;
}

export const ActionRow: React.FC<ActionRowProps> = ({
  icon,
  title,
  value,
  onClick,
  color = 'warmth',
  danger,
}) => {
  const token = getSemanticToken(danger ? 'danger' : color);

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.99 }}
      onClick={onClick}
      className={`w-full min-h-[52px] flex items-center justify-between px-4 py-3.5 bg-[var(--surface-solid)] hover:bg-[var(--surface-hover)] border border-[var(--divider)] mb-[-1px] first:rounded-t-2xl last:rounded-b-2xl transition-colors cursor-pointer ${
        danger ? 'text-[var(--accent)]' : ''
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <div
          className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border"
          style={{
            backgroundColor: token.tint,
            borderColor: token.border,
            color: token.text,
          }}
        >
          {icon}
        </div>
        <span
          className={`text-sm font-medium text-left line-clamp-2 ${
            danger ? 'text-[var(--accent)] font-semibold' : 'text-[var(--text)]'
          }`}
        >
          {title}
        </span>
      </div>
      <div className="flex items-center gap-2 shrink-0 ml-2">
        {value && (
          <span className="text-xs sm:text-sm text-[var(--text-2)] font-medium">
            {value}
          </span>
        )}
        <ChevronRight
          className={`w-4 h-4 ${danger ? 'text-[var(--accent)]' : 'text-[var(--text-3)]'}`}
        />
      </div>
    </motion.button>
  );
};

// =======================================================================
// 4. PRIMARY CTA (Сдержанный плоский призыв к действию)
// =======================================================================
interface PrimaryCTAProps {
  title: string;
  icon: React.ReactNode;
  onClick: () => void;
  subtitle?: string;
  color?: SemanticColorType;
}

export const PrimaryCTA: React.FC<PrimaryCTAProps> = ({
  title,
  icon,
  onClick,
  subtitle,
  color = 'warmth',
}) => {
  const token = getSemanticToken(color);

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="w-full min-h-[56px] flex items-center justify-between p-4 sm:p-5 rounded-[20px] bg-[var(--surface-solid)] border border-[var(--divider)] hover:bg-[var(--surface-hover)] transition-colors cursor-pointer group text-left"
    >
      <div className="flex items-center gap-3.5 min-w-0">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-white"
          style={{ backgroundColor: token.solid }}
        >
          {icon}
        </div>
        <div className="min-w-0">
          <div className="text-sm sm:text-base font-semibold text-[var(--text)] leading-snug">
            {title}
          </div>
          {subtitle && (
            <div className="text-xs text-[var(--text-2)] font-normal mt-0.5 line-clamp-1">
              {subtitle}
            </div>
          )}
        </div>
      </div>

      <div className="w-8 h-8 rounded-full bg-[var(--stone-tint)] flex items-center justify-center text-[var(--text-2)] group-hover:text-[var(--accent)] transition-colors shrink-0 ml-2">
        <ChevronRight className="w-4 h-4" />
      </div>
    </motion.button>
  );
};
