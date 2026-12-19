/**
 * @file: src/components/Navigation.tsx
 * @description: Основная навигация приложения Loop (десктопный сайдбар и мобильный таб-бар).
 * @responsibilities:
 *  - Переключение 5 ключевых табов (Сегодня, Мы, Свидания, Чат, Профиль)
 *  - Бейджи входящих запросов, приглашений на свидания и непрочитанных сообщений
 *  - Быстрый доступ к профилю, счетчику дней пары и переключателю темы
 */

import React from 'react';
import { motion } from 'motion/react';
import {
  Home,
  Heart,
  MapPin,
  Bot, MessageCircle,
  User,
  Sparkles,
  Award,
  Sun,
  Moon,
  ChevronRight,
  Flame,
} from 'lucide-react';
import { NavigationTab } from '../types';
import { useCouple } from '../context/CoupleContext';
import { LoopLogo } from './LoopLogo';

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
    achievements,
    currentUser,
    incomingRequests,
    unreadChatCount,
  } = useCouple();

  const handleTabClick = (tab: NavigationTab) => {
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
    if (tabKey === 'us' && (activeTab === 'tests' || activeTab === 'report' || activeTab === 'care' || activeTab === 'deeptalk')) return true;
    if (tabKey === 'chat' && activeTab === 'owl') return true;
    if (tabKey === 'profile' && activeTab === 'settings') return true;
    return false;
  };

  const navItems: {
    id: NavigationTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'home', label: 'Сегодня', icon: Home },
    { id: 'us', label: 'Мы', icon: Heart, badge: activeChallengeCount > 0 ? activeChallengeCount : undefined },
    { id: 'dates', label: 'Свидания', icon: MapPin, badge: pendingInvitesCount > 0 ? pendingInvitesCount : undefined },
    { id: 'chat', label: 'Чат', icon: MessageCircle, badge: unreadChatCount > 0 ? unreadChatCount : undefined },
    { id: 'profile', label: 'Профиль', icon: User, badge: incomingRequests.length > 0 ? incomingRequests.length : undefined },
  ];

  // --- STANDARD APPLE GLASS NAVIGATION ---

  return (
    <>
      {/* DESKTOP SLEEK SIDEBAR */}
      {variant !== 'bottom' && (
        <aside className="hidden md:flex flex-col w-60 bg-[var(--bg-subtle)] text-[var(--text)] min-h-screen border-r border-[var(--divider)] shrink-0 sticky top-0 h-screen justify-between z-30 select-none transition-colors">
          
          {/* Brand Header */}
          <div>
            <div className="px-4 h-16 border-b border-[var(--divider)] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <LoopLogo size="sm" />
                <div className="min-w-0">
                  <div className="font-semibold text-[16px] leading-none text-[var(--text)] whitespace-nowrap">Loop</div>
                  <p className="text-[12px] text-[var(--text-3)] mt-1 truncate">Пространство пары</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setTheme(theme === 'night' ? 'aurora' : 'night')}
                className="w-8 h-8 shrink-0 rounded-lg bg-transparent hover:bg-[var(--surface-2)] text-[var(--text-3)] hover:text-[var(--text)] flex items-center justify-center transition-colors cursor-pointer"
                title="Переключить тему"
                aria-label="Переключить тему"
              >
                {theme === 'night' ? <Sun className="w-4 h-4 stroke-[1.5]" aria-hidden="true" /> : <Moon className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />}
              </button>
            </div>

          {/* Nav List */}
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
                  className={`relative w-full h-9 flex items-center justify-between px-2.5 rounded-lg text-[14px] transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--surface-solid)] text-[var(--text)] font-medium border border-[var(--divider)]'
                      : 'text-[var(--text-2)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] font-normal border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-5 flex items-center justify-center shrink-0">
                      <Icon
                        className={`w-[17px] h-[17px] stroke-[1.5] ${
                          active ? 'text-[var(--accent)]' : 'text-[var(--text-3)]'
                        }`}
                        aria-hidden="true"
                      />
                    </span>
                    <span className="whitespace-nowrap truncate">{item.label}</span>
                  </div>

                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="text-[12px] font-medium tabular-nums text-[var(--text-3)] shrink-0">
                      {item.badge > 99 ? '99+' : item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer: Couple Stats */}
        <div className="p-3 border-t border-[var(--divider)] space-y-2">
          {onOpenAchievements && (
            <button
              type="button"
              onClick={onOpenAchievements}
              className="w-full h-9 px-2.5 rounded-lg hover:bg-[var(--surface-hover)] flex items-center justify-between transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-5 flex items-center justify-center shrink-0">
                  <Award className="w-[17px] h-[17px] stroke-[1.5] text-[var(--text-3)]" aria-hidden="true" />
                </span>
                <span className="text-[13px] font-normal text-[var(--text-2)] whitespace-nowrap truncate">Награды</span>
              </div>
              <span className="text-[12px] font-medium tabular-nums text-[var(--text-3)] shrink-0">
                {achievements?.filter(a => a.unlocked)?.length || 0}
              </span>
            </button>
          )}

          <div className="p-2.5 rounded-xl bg-[var(--surface-solid)] border border-[var(--divider)] flex items-center gap-2.5">
            <div className="flex -space-x-1.5 overflow-hidden shrink-0">
              <div className="w-7 h-7 rounded-full bg-[var(--text)] text-[var(--surface-solid)] font-medium text-xs flex items-center justify-center ring-2 ring-[var(--surface-solid)]">
                {(partner1.name || '?').charAt(0).toUpperCase()}
              </div>
              <div className="w-7 h-7 rounded-full bg-[var(--surface-2)] text-[var(--text)] font-medium text-xs flex items-center justify-center ring-2 ring-[var(--surface-solid)] border border-[var(--divider)]">
                {(partner2.name || '?').charAt(0).toUpperCase()}
              </div>
            </div>
            <div className="min-w-0">
              <p className="text-[13px] font-medium text-[var(--text)] leading-tight truncate">
                {currentUser?.partnerLogin ? `${partner1.name} и ${partner2.name}` : (currentUser?.name || partner1.name)}
              </p>
              <p className="text-[12px] text-[var(--text-3)] tabular-nums truncate mt-0.5">
                {currentUser?.partnerLogin ? `${formattedTimeTogether} вместе` : 'Партнёр не подключён'}
              </p>
            </div>
          </div>
        </div>
      </aside>
      )}

      {/* MOBILE BOTTOM TAB BAR (Quiet chrome, hairline top border, single accent) */}
      {variant !== 'sidebar' && (
      <nav 
        aria-label="Основная навигация"
        className="bottom-nav md:hidden fixed bottom-0 left-0 right-0 z-40 select-none bg-[var(--tabbar-bg)] border-t border-[var(--divider)] pb-[max(0.45rem,env(safe-area-inset-bottom,0px))]"
      >
        <div className="max-w-md mx-auto px-2">
          <div className="grid grid-cols-5 h-[56px] items-center">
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
                  className={`relative flex flex-col items-center justify-center min-h-[44px] h-full py-1 transition-colors active:scale-[0.97] cursor-pointer ${
                    active ? 'text-[var(--accent)]' : 'text-[var(--text-3)] hover:text-[var(--text-2)]'
                  }`}
                >
                  <div className="relative">
                    <Icon className={`w-[19px] h-[19px] ${active ? 'stroke-[2]' : 'stroke-[1.5]'}`} />
                    {item.badge !== undefined && item.badge > 0 && (
                      <span className="absolute -top-1.5 -right-2.5 min-w-[15px] h-[15px] px-1 rounded-full bg-[var(--accent)] text-white text-[10px] font-medium tabular-nums flex items-center justify-center leading-none">
                        {item.badge > 99 ? '99+' : item.badge}
                      </span>
                    )}
                  </div>
                  <span className={`text-[11px] mt-1 leading-none whitespace-nowrap ${active ? 'font-medium text-[var(--accent)]' : 'font-normal text-[var(--text-3)]'}`}>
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
