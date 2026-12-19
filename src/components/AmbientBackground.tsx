import React from 'react';

/**
 * Clean theme-synced canvas — always matches `--bg` directly so light (#F5F6F8)
 * and OLED dark (#09090B) surfaces never drift out of sync.
 */
export const AmbientBackground: React.FC = () => {
  return (
    <div
      id="app-ambient-background"
      className="fixed inset-0 pointer-events-none overflow-hidden select-none z-0 bg-[var(--bg)] transition-colors duration-200"
      aria-hidden="true"
    />
  );
};
