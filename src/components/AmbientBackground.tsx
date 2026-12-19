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
        }}
      />
    </div>
  );
};
