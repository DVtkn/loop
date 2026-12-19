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
        className="shrink-0 z-30 apple-glass border-b border-[var(--divider)] select-none transition-all"
        style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 4px)', paddingBottom: '2px' }}
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-14">
            {/* Left: Brand */}
            <div className="flex items-center gap-2 shrink-0">
              <LoopLogo size="sm" />
              <span className="font-black text-base sm:text-lg tracking-tight text-[var(--text)]">
                Loop
              </span>
            </div>

            {/* Right Controls: Notifications, XP Counter, User Avatar (desktop) & Theme */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                id="header-bell-btn"
                onClick={() => setShowActivity(true)}
                className="relative w-11 h-11 min-w-[44px] min-h-[44px] sm:w-9 sm:h-9 sm:min-w-[36px] sm:min-h-[36px] rounded-full bg-[var(--surface-2)] text-[var(--text-2)] hover:text-[var(--text)] hover:bg-[var(--surface-3)] border border-[var(--divider)] flex items-center justify-center active:scale-92 transition-all cursor-pointer shadow-2xs"
                title="Уведомления"
                aria-label="Открыть уведомления"
              >
                <Bell className="w-4 h-4 transition-transform active:rotate-12" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[var(--accent)] text-white text-[10px] font-bold tabular-nums flex items-center justify-center">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {/* Global XP / Level Button */}
              {onOpenAchievements && (
                <button
                  type="button"
                  id="header-xp-pill-btn"
                  onClick={onOpenAchievements}
                  className="min-h-[44px] sm:min-h-[36px] px-3 py-1.5 rounded-full bg-[var(--surface-solid)] hover:bg-[var(--surface-2)] border border-[var(--divider)] flex items-center gap-1.5 whitespace-nowrap active:scale-95 transition-all cursor-pointer group"
                  title={`Уровень ${coupleLevelInfo.level}: ${coupleLevelInfo.levelName} • ${coupleXP} XP`}
                  aria-label={`Достижения: уровень ${coupleLevelInfo.level}, ${coupleXP} XP`}
                >
                  <div className="w-5 h-5 rounded-full bg-[var(--surface-2)] text-[var(--accent)] flex items-center justify-center shrink-0">
                    <Sparkles className="w-3 h-3" />
                  </div>
                  <span className="text-xs font-bold text-[var(--text)] tracking-tight tabular-nums">
                    {coupleXP}{' '}
                    <span className="text-[10px] text-[var(--text-2)] font-semibold">XP</span>
                  </span>
                  <span className="text-[10px] font-semibold text-[var(--text-2)] bg-[var(--surface-2)] px-2 py-0.5 rounded-full hidden sm:inline tabular-nums">
                    Ур. {coupleLevelInfo.level}
                  </span>
                </button>
              )}

              {/* User Profile Button (1-tap access on mobile & desktop since bottom bar has 4 tabs) */}
              {currentUser && onOpenSettings && (
                <button
                  type="button"
                  id="header-profile-btn"
                  onClick={onOpenSettings}
                  className="flex px-2.5 py-1.5 min-h-[40px] sm:min-h-[36px] rounded-full bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--divider)] items-center gap-1.5 whitespace-nowrap active:scale-95 transition-all cursor-pointer"
                  title="Профиль и настройки"
                  aria-label="Открыть профиль и настройки"
                >
                  <div className="w-6 h-6 sm:w-5 sm:h-5 rounded-full bg-[var(--accent)] text-white flex items-center justify-center font-bold text-[11px] sm:text-[10px] shrink-0">
                    {(currentUser.name || currentUser.login || '?').charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden sm:inline text-xs font-semibold text-[var(--text-2)] hover:text-[var(--text)]">
                    {currentUser.name || `@${currentUser.login}`}
                  </span>
                  {isPaired && <Heart className="w-3 h-3 text-[var(--accent)] fill-[var(--accent)] shrink-0" />}
                </button>
              )}

              {/* Theme Toggle Button */}
              <button
                type="button"
                id="header-theme-btn"
                onClick={() => setTheme(theme === 'night' ? 'aurora' : 'night')}
                className="w-11 h-11 min-w-[44px] min-h-[44px] sm:w-9 sm:h-9 sm:min-w-[36px] sm:min-h-[36px] rounded-full bg-[var(--surface-2)] text-[var(--text-2)] hover:text-[var(--text)] border border-[var(--divider)] flex items-center justify-center active:scale-95 transition-all cursor-pointer"
                title={theme === 'night' ? 'Светлая тема' : 'Ночная тема'}
                aria-label={theme === 'night' ? 'Переключить на светлую тему' : 'Переключить на ночную тему'}
              >
                {theme === 'night' ? (
                  <Moon className="w-4 h-4 text-[var(--accent)]" />
                ) : (
                  <Sun className="w-4 h-4 text-amber-500" />
                )}
              </button>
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
