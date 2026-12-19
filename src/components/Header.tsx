import React, { useState } from 'react';
import { Sun, Moon, Bell, Heart, Sparkles } from 'lucide-react';
import { useCouple } from '../context/CoupleContext';
import { LoopLogo } from './LoopLogo';
import { NotificationsModal } from './NotificationsModal';

interface HeaderProps {
  onOpenAchievements?: () => void;
  onOpenSettings?: () => void;
  activeTabTitle?: string;
}

export const Header: React.FC<HeaderProps> = ({ onOpenAchievements, onOpenSettings }) => {
  const {
    theme,
    setTheme,
    currentUser,
    coupleXP,
    coupleLevelInfo,
    feedItems,
    clearFeed,
  } = useCouple();

  const isPaired = Boolean(currentUser?.partnerLogin);
  const [showActivity, setShowActivity] = useState(false);
  const unreadCount = Array.isArray(feedItems) ? feedItems.length : 0;

  return (
    <>
      <header
        className="shrink-0 z-30 bg-[var(--header-bg)] backdrop-blur-xl border-b border-[var(--divider)] select-none transition-colors"
        style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
      >
        <div className="max-w-5xl mx-auto px-3.5 sm:px-6">
          <div className="flex items-center justify-between h-11 sm:h-13">
            {/* Left: Brand */}
            <div className="flex items-center gap-2 shrink-0">
              <LoopLogo size="sm" />
              <span className="font-semibold text-[15px] sm:text-[16px] text-[var(--text)] leading-none">
                Loop
              </span>
            </div>

            {/* Right Controls: Compact, airy, zero heavy borders */}
            <div className="flex items-center gap-1.5">
              {/* Global XP / Level Button */}
              {onOpenAchievements && (
                <button
                  type="button"
                  id="header-xp-pill-btn"
                  onClick={onOpenAchievements}
                  className="h-8 sm:h-9 px-2.5 sm:px-3 rounded-full bg-[var(--burgundy-tint)] border border-[var(--burgundy-border)] hover:opacity-90 flex items-center gap-1.5 whitespace-nowrap active:scale-95 transition-opacity cursor-pointer"
                  title={`Уровень ${coupleLevelInfo.level}: ${coupleLevelInfo.levelName} · ${coupleXP} XP`}
                  aria-label={`Достижения: уровень ${coupleLevelInfo.level}, ${coupleXP} XP`}
                >
                  <Sparkles className="w-3.5 h-3.5 text-[var(--accent)] stroke-[1.75] shrink-0" />
                  <span className="text-[11px] sm:text-[12px] font-semibold text-[var(--text)] tabular-nums">
                    {coupleXP} XP
                  </span>
                </button>
              )}

              <button
                type="button"
                id="header-bell-btn"
                onClick={() => setShowActivity(true)}
                className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[var(--surface-2)] text-[var(--text-2)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] flex items-center justify-center active:scale-95 transition-colors cursor-pointer"
                title="Уведомления"
                aria-label="Открыть уведомления"
              >
                <Bell className="w-4 h-4 sm:w-[17px] sm:h-[17px] stroke-[1.75]" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[15px] h-[15px] px-1 rounded-full bg-[var(--accent)] text-white text-[9px] font-semibold tabular-nums flex items-center justify-center ring-2 ring-[var(--surface-solid)]">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {/* Theme Toggle Button */}
              <button
                type="button"
                id="header-theme-btn"
                onClick={() => setTheme(theme === 'night' ? 'aurora' : 'night')}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[var(--surface-2)] text-[var(--text-2)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] flex items-center justify-center active:scale-95 transition-colors cursor-pointer"
                title={theme === 'night' ? 'Светлая тема' : 'Чёрная тема'}
                aria-label={theme === 'night' ? 'Переключить на светлую тему' : 'Переключить на чёрную тему'}
              >
                {theme === 'night' ? (
                  <Sun className="w-4 h-4 sm:w-[17px] sm:h-[17px] stroke-[1.75]" />
                ) : (
                  <Moon className="w-4 h-4 sm:w-[17px] sm:h-[17px] stroke-[1.75]" />
                )}
              </button>

              {/* User Profile Button (1-tap access on mobile since bottom bar has 4 tabs) */}
              {currentUser && onOpenSettings && (
                <button
                  type="button"
                  id="header-profile-btn"
                  onClick={onOpenSettings}
                  className="flex pl-1 pr-2 py-0.5 h-8 sm:h-9 rounded-full bg-[var(--surface-2)] hover:bg-[var(--surface-hover)] items-center gap-1.5 whitespace-nowrap active:scale-95 transition-colors cursor-pointer"
                  title="Профиль и настройки"
                  aria-label="Открыть профиль и настройки"
                >
                  <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[var(--accent)] text-white flex items-center justify-center font-semibold text-[11px] sm:text-[12px] shrink-0">
                    {(currentUser.name || currentUser.login || '?').charAt(0).toUpperCase()}
                  </div>
                  {isPaired && <Heart className="w-3 h-3 text-[var(--accent)] fill-[var(--accent)] shrink-0" />}
                </button>
              )}
            </div>
          </div>
        </div>
      </header>
      <NotificationsModal
        isOpen={showActivity}
        onClose={() => setShowActivity(false)}
        feedItems={Array.isArray(feedItems) ? feedItems : []}
        onClearAll={clearFeed}
      />
    </>
  );
};
