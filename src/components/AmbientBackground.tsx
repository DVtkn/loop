import React from 'react';
import { useCouple } from '../context/CoupleContext';

/**
 * Clean, restrained editorial canvas background.
 * Replaces neon aurora blobs and dot-grids with a calm, warm surface.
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
          backgroundColor: isDark ? '#111113' : '#F8F7F4',
          backgroundImage: isDark
            ? 'radial-gradient(ellipse 80% 40% at 50% -10%, rgba(224, 92, 113, 0.05) 0%, transparent 70%)'
            : 'radial-gradient(ellipse 80% 40% at 50% -10%, rgba(217, 72, 95, 0.035) 0%, transparent 70%)',
        }}
      />
    </div>
  );
};
