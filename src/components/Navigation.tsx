/**
 * @file: src/components/Navigation.tsx
 * @description: Единая 4-вкладочная навигация Loop (десктопный сайдбар + мобильный таб-бар под одну руку).
 */

import React from 'react';
import { motion } from 'motion/react';
import {
  Home,
  Heart,
  MapPin,
  MessageCircle,
  Sun,
  Moon,
  ChevronRight,
  Award,
} from 'lucide-react';
import { NavigationTab } from '../types';
import { useCouple } from '../context/CoupleContext';
import { LoopLogo } from './LoopLogo';
import { triggerHaptic } from '../utils/haptics';

interface NavigationProps {
  activeTab: NavigationTab;
  setActiveTab?: (tab: NavigationTab) => void;
  onTabChange?: (tab: NavigationTab) => void;
  onOpenAchievements?: () => void;
  variant?: 'sidebar' | 'bottom' | 'both';
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  setActiveTab,
  onTabChange,
  onOpenAchievements,
  variant = 'both',
}) => {
  const {
    coupleProfile,
    formattedTimeTogether,
    theme,
    setTheme,
    challenges,
    dateInvites,
    currentUser,
    incomingRequests,
    unreadChatCount,
    coupleXP,
    coupleLevelInfo,
  } = useCouple();

  const handleTabClick = (tab: NavigationTab) => {
    triggerHaptic('selection');
    if (setActiveTab) setActiveTab(tab);
    if (onTabChange) onTabChange(tab);
  };

  const partner1 = coupleProfile.partner1;
  const partner2 = coupleProfile.partner2;

  const pendingInvitesCount = dateInvites.filter(
    (i) => i.status === 'PENDING' || i.status === 'PROPOSED'
  ).length;

  const activeChallengeCount = challenges.filter(
    (c) => !(c.partner1Completed && c.partner2Completed)
  ).length;

  const isTabActive = (tabKey: NavigationTab) => {
    if (activeTab === tabKey) return true;
    if (tabKey === 'home' && activeTab === 'dashboard') return true;
    if (
      tabKey === 'us' &&
      (activeTab === 'tests' ||
        activeTab === 'report' ||
        activeTab === 'care' ||
        activeTab === 'deeptalk')
    )
      return true;
    if (tabKey === 'chat' && activeTab === 'owl') return true;
    if (tabKey === 'profile' && activeTab === 'settings') return true;
    return false;
  };

  const isProfileActive = isTabActive('profile');

  // Строго 4 корневые вкладки для ПК и телефона (удобно одной рукой)
  const navItems: {
    id: NavigationTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'home', label: 'Сегодня', icon: Home },
    {
      id: 'us',
      label: 'Мы',
      icon: Heart,
      badge: activeChallengeCount > 0 ? activeChallengeCount : undefined,
    },
    {
      id: 'dates',
      label: 'Свидания',
      icon: MapPin,
      badge: pendingInvitesCount > 0 ? pendingInvitesCount : undefined,
    },
    {
      id: 'chat',
      label: 'Чат',
      icon: MessageCircle,
      badge: unreadChatCount > 0 ? unreadChatCount : undefined,
    },
  ];

  return (
    <>
      {/* DESKTOP SIDEBAR (224px, чистая белая/чёрная база, 4 вкладки + профиль внизу) */}
      {variant !== 'bottom' && (
        <aside className="hidden md:flex flex-col w-56 bg-[var(--bg-subtle)] text-[var(--text)] min-h-screen border-r border-[var(--divider)] shrink-0 sticky top-0 h-screen justify-between z-30 select-none transition-colors">
          <div>
            <div className="px-4 h-16 border-b border-[var(--divider)] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <LoopLogo size="sm" />
                <div className="min-w-0">
                  <div className="font-semibold text-[16px] leading-none text-[var(--text)] whitespace-nowrap">
                    Loop
                  </div>
                  <p className="text-[11px] text-[var(--text-3)] mt-1 truncate">
                    Пространство пары
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setTheme(theme === 'night' ? 'aurora' : 'night')}
                className="w-8 h-8 shrink-0 rounded-lg bg-transparent hover:bg-[var(--surface-2)] text-[var(--text-3)] hover:text-[var(--text)] flex items-center justify-center transition-colors cursor-pointer"
                title={theme === 'night' ? 'Светлая тема' : 'Чёрная тема'}
                aria-label="Переключить тему"
              >
                {theme === 'night' ? (
                  <Sun className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                ) : (
                  <Moon className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                )}
              </button>
            </div>

            <nav className="px-3 space-y-1 mt-4" aria-label="Разделы приложения">
              {navItems.map((item) => {
                const active = isTabActive(item.id);
                const Icon = item.icon;
                return (
                  <button
                    type="button"
                    key={item.id}
                    id={`desktop-nav-${item.id}`}
                    onClick={() => handleTabClick(item.id)}
                    className={`relative w-full h-10 flex items-center justify-between px-3 rounded-xl text-[14px] transition-all cursor-pointer ${
                      active
                        ? 'bg-[var(--surface-blush)] text-[var(--accent)] font-semibold'
                        : 'text-[var(--text-2)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] font-medium'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-5 flex items-center justify-center shrink-0">
                        <Icon
                          className={`w-[18px] h-[18px] ${
                            active
                              ? 'text-[var(--accent)] stroke-[2]'
                              : 'text-[var(--text-3)] stroke-[1.6]'
                          }`}
                          aria-hidden="true"
                        />
                      </span>
                      <span className="whitespace-nowrap truncate">{item.label}</span>
                    </div>

                    {item.badge !== undefined && item.badge > 0 && (
                      <span
                        className={`text-[11px] font-semibold tabular-nums px-1.5 py-0.5 rounded-full shrink-0 ${
                          active
                            ? 'bg-[var(--accent)] text-white'
                            : 'bg-[var(--surface-2)] text-[var(--text-2)]'
                        }`}
                      >
                        {item.badge > 99 ? '99+' : item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Sidebar Footer: Level/XP + Clickable Couple Profile */}
          <div className="p-3 border-t border-[var(--divider)] space-y-2">
            {onOpenAchievements && (
              <button
                type="button"
                onClick={onOpenAchievements}
                className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)]/70 hover:bg-[var(--surface-hover)] flex items-center justify-between gap-2 transition-colors cursor-pointer"
                title={`Уровень ${coupleLevelInfo.level}: ${coupleLevelInfo.levelName}`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Award className="w-4 h-4 stroke-[1.75] text-[var(--accent)] shrink-0" />
                  <span className="text-[12px] font-medium text-[var(--text)] truncate">
                    Уровень {coupleLevelInfo.level}
                  </span>
                </div>
                <span className="text-[11px] font-semibold tabular-nums text-[var(--text-2)] shrink-0">
                  {coupleXP} XP
                </span>
              </button>
            )}

            <button
              type="button"
              id="desktop-nav-profile"
              onClick={() => handleTabClick('profile')}
              className={`w-full p-2.5 rounded-xl border flex items-center justify-between gap-2 text-left transition-all cursor-pointer ${
                isProfileActive
                  ? 'bg-[var(--surface-blush)] border-[var(--surface-blush-border)]'
                  : 'bg-[var(--surface-solid)] border-[var(--divider)] hover:bg-[var(--surface-hover)]'
              }`}
              title="Открыть профиль и настройки"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="relative flex -space-x-1.5 overflow-visible shrink-0">
                  <div className="w-7 h-7 rounded-full bg-[var(--accent)] text-white font-semibold text-xs flex items-center justify-center ring-2 ring-[var(--surface-solid)]">
                    {(partner1.name || '?').charAt(0).toUpperCase()}
                  </div>
                  <div className="w-7 h-7 rounded-full bg-[var(--surface-2)] text-[var(--text)] font-semibold text-xs flex items-center justify-center ring-2 ring-[var(--surface-solid)] border border-[var(--divider)]">
                    {(partner2.name || '?').charAt(0).toUpperCase()}
                  </div>
                  {incomingRequests.length > 0 && (
                    <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-[var(--accent)] text-white text-[9px] font-bold flex items-center justify-center ring-2 ring-[var(--surface-solid)]">
                      {incomingRequests.length}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-[var(--text)] leading-tight truncate">
                    {currentUser?.partnerLogin
                      ? `${partner1.name} и ${partner2.name}`
                      : currentUser?.name || partner1.name}
                  </p>
                  <p className="text-[11px] text-[var(--text-3)] tabular-nums truncate mt-0.5">
                    {currentUser?.partnerLogin
                      ? formattedTimeTogether
                      : 'Профиль и настройки'}
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[var(--text-3)] shrink-0" />
            </button>
          </div>
        </aside>
      )}

      {/* MOBILE BOTTOM TAB BAR (Строго 4 крупных таба в зоне большого пальца) */}
      {variant !== 'sidebar' && (
        <nav
          aria-label="Основная навигация"
          className="bottom-nav md:hidden fixed bottom-0 left-0 right-0 z-40 select-none bg-[var(--tabbar-bg)] backdrop-blur-xl border-t border-[var(--divider)] pb-[max(0.5rem,env(safe-area-inset-bottom,0px))]"
        >
          <div className="max-w-md mx-auto px-3">
            <div className="grid grid-cols-4 h-[60px] items-center gap-1">
              {navItems.map((item) => {
                const active = isTabActive(item.id);
                const Icon = item.icon;
                return (
                  <button
                    type="button"
                    key={item.id}
                    id={`mobile-tab-${item.id}`}
                    onClick={() => handleTabClick(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`relative flex flex-col items-center justify-center min-h-[48px] h-full py-1 rounded-2xl transition-colors active:scale-[0.95] cursor-pointer ${
                      active
                        ? 'text-[var(--accent)]'
                        : 'text-[var(--text-3)] hover:text-[var(--text-2)]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="mobile-tab-active-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-x-2 inset-y-1.5 rounded-xl bg-[var(--surface-blush)] -z-10"
                      />
                    )}
                    <div className="relative">
                      <Icon
                        className={`w-[21px] h-[21px] ${
                          active ? 'stroke-[2.1]' : 'stroke-[1.6]'
                        }`}
                      />
                      {item.badge !== undefined && item.badge > 0 && (
                        <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[var(--accent)] text-white text-[10px] font-semibold tabular-nums flex items-center justify-center leading-none">
                          {item.badge > 99 ? '99+' : item.badge}
                        </span>
                      )}
                    </div>
                    <span
                      className={`text-[11px] mt-1 leading-none whitespace-nowrap ${
                        active
                          ? 'font-semibold text-[var(--accent)]'
                          : 'font-medium text-[var(--text-3)]'
                      }`}
                    >
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </nav>
      )}
    </>
  );
};
