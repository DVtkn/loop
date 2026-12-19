import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Sparkles, Mail, Flame, ThumbsUp, CheckCircle2, MoreHorizontal } from 'lucide-react';
import { triggerHaptic } from '../../utils/haptics.ts';

interface HugButtonWithMenuProps {
  partnerName: string;
  quickHugSent: boolean;
  onSendHug: (e?: React.MouseEvent | React.PointerEvent) => Promise<void>;
  onSendSpecificTap: (tapType: string, customNote: string, label: string) => Promise<void>;
}

export const HugButtonWithMenu: React.FC<HugButtonWithMenuProps> = ({
  partnerName,
  quickHugSent,
  onSendHug,
  onSendSpecificTap,
}) => {
  // Onboarding hint for long-press gesture discovery (shown once for 3s, saved to localStorage)
  const [showLongPressHint, setShowLongPressHint] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return localStorage.getItem('loop_seen_hug_longpress_hint') !== 'true';
    } catch {
      return false;
    }
  });

  const [isFirstVisitPulse, setIsFirstVisitPulse] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return localStorage.getItem('loop_seen_hug_longpress_hint') !== 'true';
    } catch {
      return false;
    }
  });

  const dismissLongPressHint = () => {
    setShowLongPressHint(false);
    setIsFirstVisitPulse(false);
    try {
      localStorage.setItem('loop_seen_hug_longpress_hint', 'true');
    } catch {}
  };

  useEffect(() => {
    if (!showLongPressHint) return;

    try {
      localStorage.setItem('loop_seen_hug_longpress_hint', 'true');
    } catch {}

    const hideTooltipTimer = setTimeout(() => {
      setShowLongPressHint(false);
    }, 3000);

    const pulseTimer = setTimeout(() => {
      setIsFirstVisitPulse(false);
    }, 1200);

    return () => {
      clearTimeout(hideTooltipTimer);
      clearTimeout(pulseTimer);
    };
  }, [showLongPressHint]);

  // Emotional signals for long-press contextual menu — Editorial Cherry / Burgundy / Sage palette
  const EMOTIONAL_SIGNALS = [
    {
      id: 'hug',
      label: 'Обнять',
      icon: Heart,
      bg: 'bg-[var(--surface-blush)]',
      color: 'text-[var(--accent)]',
      action: () => onSendHug(),
    },
    {
      id: 'thinking',
      label: 'Думаю о тебе',
      icon: Sparkles,
      bg: 'bg-[var(--taupe-tint)]',
      color: 'text-[var(--taupe)]',
      action: () => onSendSpecificTap('thinking', 'Думаю о тебе прямо сейчас ✨', 'Думаю о тебе'),
    },
    {
      id: 'miss',
      label: 'Скучаю',
      icon: Mail,
      bg: 'bg-[var(--burgundy-tint)]',
      color: 'text-[var(--burgundy)] dark:text-[var(--coral)]',
      action: () => onSendSpecificTap('miss', 'Очень скучаю по тебе 💌', 'Скучаю'),
    },
    {
      id: 'kiss',
      label: 'Поцелуй',
      icon: Flame,
      bg: 'bg-[var(--surface-blush)]',
      color: 'text-[var(--accent)]',
      action: () => onSendSpecificTap('kiss', 'Отправлен нежный поцелуй 💋', 'Поцелуй'),
    },
    {
      id: 'grateful',
      label: 'Ценю тебя',
      icon: ThumbsUp,
      bg: 'bg-[var(--sage-tint)]',
      color: 'text-[var(--sage-text)]',
      action: () => onSendSpecificTap('grateful', 'Спасибо тебе за то, что ты есть! ❤️', 'Ценю тебя'),
    },
  ];

  const [showRadialMenu, setShowRadialMenu] = useState<boolean>(false);
  const longPressTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isLongPressTriggeredRef = useRef<boolean>(false);
  const pointerStartPosRef = useRef<{ x: number; y: number } | null>(null);

  const clearLongPress = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    dismissLongPressHint();
    isLongPressTriggeredRef.current = false;
    pointerStartPosRef.current = { x: e.clientX, y: e.clientY };
    clearLongPress();
    longPressTimerRef.current = setTimeout(() => {
      isLongPressTriggeredRef.current = true;
      triggerHaptic('light');
      setShowRadialMenu(true);
    }, 380);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!pointerStartPosRef.current) return;
    const dx = Math.abs(e.clientX - pointerStartPosRef.current.x);
    const dy = Math.abs(e.clientY - pointerStartPosRef.current.y);
    if ((dx > 15 || dy > 15) && !isLongPressTriggeredRef.current) {
      clearLongPress();
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    clearLongPress();
    dismissLongPressHint();
    if (!isLongPressTriggeredRef.current) {
      onSendHug(e);
    }
    pointerStartPosRef.current = null;
  };

  const handlePointerCancel = () => {
    clearLongPress();
    pointerStartPosRef.current = null;
  };

  const handleSelectSignal = (sig: (typeof EMOTIONAL_SIGNALS)[0]) => {
    setShowRadialMenu(false);
    dismissLongPressHint();
    triggerHaptic('success');
    sig.action();
  };

  return (
    <section id="block-4-hug-cta" className="relative">
      {/* Long-Press Context Menu (iOS Reactions Style) */}
      <AnimatePresence>
        {showRadialMenu && (
          <>
            <div
              id="hug-menu-backdrop"
              className="fixed inset-0 z-40 bg-black/25 backdrop-blur-2xs animate-fadeIn"
              onClick={() => setShowRadialMenu(false)}
            />

            <motion.div
              id="hug-longpress-menu"
              initial={{ opacity: 0, scale: 0.85, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.85, y: 8 }}
              transition={{ type: 'spring', stiffness: 500, damping: 28 }}
              className="absolute bottom-full mb-3.5 left-1/2 -translate-x-1/2 z-50 p-2 sm:p-2.5 rounded-3xl bg-[var(--surface-solid)] border border-[var(--divider)] shadow-2xl flex items-center justify-center gap-1.5 sm:gap-2 max-w-[calc(100vw-24px)] select-none"
            >
              <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 w-2.5 h-2.5 rotate-45 bg-[var(--surface-solid)] border-r border-b border-[var(--divider)]" />

              {EMOTIONAL_SIGNALS.map((sig) => {
                const Icon = sig.icon;
                return (
                  <button
                    key={sig.id}
                    id={`signal-btn-${sig.id}`}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectSignal(sig);
                    }}
                    className="flex flex-col items-center gap-1.5 p-2 sm:p-2.5 rounded-2xl hover:bg-[var(--surface-2)] active:scale-90 transition-all cursor-pointer group shrink-0 min-w-[58px] sm:min-w-[64px]"
                  >
                    <div
                      className={`w-10 h-10 sm:w-11 sm:h-11 rounded-2xl ${sig.bg} ${sig.color} flex items-center justify-center group-hover:scale-110 transition-transform shadow-2xs`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-bold text-[var(--text)] whitespace-nowrap text-center leading-none">
                      {sig.label}
                    </span>
                  </button>
                );
              })}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        id="main-hug-cta"
        animate={isFirstVisitPulse ? { scale: [1, 1.03, 1, 1.03, 1] } : { scale: 1 }}
        transition={
          isFirstVisitPulse
            ? { duration: 1.2, times: [0, 0.25, 0.5, 0.75, 1], ease: 'easeInOut' }
            : { type: 'spring', stiffness: 400, damping: 25 }
        }
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.96 }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerCancel}
        onPointerCancel={handlePointerCancel}
        onClick={(e) => {
          if (isLongPressTriggeredRef.current) {
            e.preventDefault();
            return;
          }
          if (e.detail === 0) {
            onSendHug(e);
            dismissLongPressHint();
          }
        }}
        onContextMenu={(e) => {
          e.preventDefault();
          setShowRadialMenu(true);
          dismissLongPressHint();
          triggerHaptic('light');
        }}
        className={`w-full min-h-[48px] py-2.5 sm:py-3.5 px-3.5 sm:px-5 rounded-[14px] sm:rounded-[18px] flex items-center justify-between gap-3 sm:gap-4 cursor-pointer relative overflow-hidden transition-all duration-200 select-none ${
          quickHugSent ? 'bg-[var(--sage)] text-white' : 'hug-btn-primary'
        }`}
        title="Тап — обнять. Удержание или меню справа — выбор знака внимания"
      >
        <div className="flex items-center gap-2.5 sm:gap-3.5 relative z-10 min-w-0">
          <div
            className={`w-8 h-8 sm:w-10 sm:h-10 rounded-[10px] sm:rounded-[12px] flex items-center justify-center shrink-0 text-white transition-colors ${
              quickHugSent ? 'bg-white/20' : 'bg-white/18'
            }`}
          >
            {quickHugSent ? <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-white" /> : <Heart className="w-4 h-4 sm:w-5 sm:h-5 fill-white text-white" />}
          </div>
          <div className="text-left min-w-0">
            <div className="text-[14px] sm:text-base font-semibold text-white leading-tight truncate">
              {quickHugSent ? 'Объятие доставлено' : `Обнять ${partnerName}`}
            </div>
            <div className="text-[11px] sm:text-[12px] font-normal text-white/85 leading-tight mt-0.5 truncate">
              {quickHugSent
                ? 'Партнёр получил ваше касание'
                : (
                  <>
                    <span className="sm:hidden">Тап — обнять · зажмите для выбора</span>
                    <span className="hidden sm:inline">Нажмите для касания · зажмите для выбора знака</span>
                  </>
                )}
            </div>
          </div>
        </div>

        {quickHugSent ? (
          <div className="relative z-10 flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] bg-white/20 text-white text-[12px] font-medium shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Отправлено</span>
          </div>
        ) : (
          <div
            id="hug-options-trigger"
            role="button"
            tabIndex={0}
            title="Выбрать другой знак внимания"
            aria-label="Выбрать другой знак внимания"
            onClick={(e) => {
              e.stopPropagation();
              dismissLongPressHint();
              triggerHaptic('light');
              setShowRadialMenu(true);
            }}
            onPointerDown={(e) => {
              e.stopPropagation();
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.stopPropagation();
                dismissLongPressHint();
                triggerHaptic('light');
                setShowRadialMenu(true);
              }
            }}
            className="relative z-20 flex items-center justify-center w-9 h-9 rounded-[11px] bg-white/18 hover:bg-white/28 active:scale-95 text-white transition-colors cursor-pointer shrink-0"
          >
            <MoreHorizontal className="w-4.5 h-4.5 text-white" />
          </div>
        )}
      </motion.button>

      {/* Onboarding hint */}
      <AnimatePresence>
        {showLongPressHint && !showRadialMenu && (
          <motion.div
            id="hug-longpress-tooltip"
            initial={{ opacity: 0, y: 6, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.94 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="absolute bottom-full mb-3.5 left-1/2 -translate-x-1/2 z-30 px-3.5 py-2 rounded-2xl bg-[var(--surface-solid)] border border-[var(--divider)] shadow-xl flex items-center gap-2 text-xs font-semibold text-[var(--text)] whitespace-nowrap select-none"
          >
            <Sparkles className="w-3.5 h-3.5 text-rose-500 dark:text-rose-400 shrink-0 animate-pulse" />
            <span>Зажмите, чтобы выбрать другой знак внимания</span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                dismissLongPressHint();
              }}
              className="ml-1 text-[var(--text-3)] hover:text-[var(--text)] p-0.5 rounded-full transition-colors cursor-pointer"
              title="Понятно"
            >
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
