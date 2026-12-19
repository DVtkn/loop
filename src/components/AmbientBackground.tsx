import React from 'react';
import { useCouple } from '../context/CoupleContext';

/**
 * Clean, warm editorial canvas with a subtle top warmth wash (no neon aurora blobs or dot grids).
 */
export const AmbientBackground: React.FC = () => {
  const { theme } = useCouple();
  const isDark = theme === 'night';

  return (
    <div
      id="app-ambient-background"
      className="fixed inset-0 pointer-events-none overflow-hidden select-none z-0"
      aria-hidden="true"
    >
      <div
        className="absolute inset-0 transition-colors duration-300"
        style={{
          backgroundColor: isDark ? '#0D0A14' : '#FFF5F2',
          backgroundImage: isDark
            ? [
                'radial-gradient(ellipse 90% 50% at 50% -10%, rgba(255, 51, 102, 0.22) 0%, transparent 68%)',
                'radial-gradient(ellipse 60% 45% at 92% 18%, rgba(255, 112, 67, 0.14) 0%, transparent 65%)',
                'radial-gradient(ellipse 55% 45% at 8% 85%, rgba(157, 78, 221, 0.14) 0%, transparent 65%)',
              ].join(', ')
            : [
                'radial-gradient(ellipse 90% 52% at 50% -10%, rgba(244, 38, 86, 0.16) 0%, transparent 68%)',
                'radial-gradient(ellipse 60% 45% at 95% 16%, rgba(255, 138, 61, 0.15) 0%, transparent 66%)',
                'radial-gradient(ellipse 55% 45% at 6% 88%, rgba(168, 85, 247, 0.11) 0%, transparent 65%)',
              ].join(', '),
        }}
      />
    </div>
  );
};
