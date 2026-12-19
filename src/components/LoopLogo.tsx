import React from 'react';

interface LoopLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  withSparkles?: boolean;
}

/**
 * Flat geometric Loop mark — clean interlocking heart glyph on solid brand accent.
 * No gradients, glows, inner highlights, or decorative sparkles.
 */
export const LoopLogo: React.FC<LoopLogoProps> = ({
  size = 'md',
  className = '',
}) => {
  const sizeClasses = {
    xs: 'w-6 h-6 rounded-[6px]',
    sm: 'w-8 h-8 rounded-[8px]',
    md: 'w-9 h-9 rounded-[10px]',
    lg: 'w-11 h-11 rounded-[12px]',
    xl: 'w-14 h-14 rounded-[14px]',
  };

  const glyphSizes = {
    xs: 12,
    sm: 16,
    md: 18,
    lg: 22,
    xl: 28,
  };

  const glyphSize = glyphSizes[size];

  return (
    <div
      className={`flex items-center justify-center shrink-0 select-none bg-[var(--accent)] text-white ${sizeClasses[size]} ${className}`}
      aria-label="Loop"
    >
      <svg
        width={glyphSize}
        height={glyphSize}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M12 20.5C12 20.5 4 15.1 4 9.25C4 6.35 6.3 4 9.15 4C10.8 4 12.25 4.8 13.15 6.05C12.75 6.65 12.35 7.25 12 7.8C11.65 7.25 11.25 6.65 10.85 6.05M12 20.5C12 20.5 20 15.1 20 9.25C20 6.35 17.7 4 14.85 4C13.2 4 11.75 4.8 10.85 6.05"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};
