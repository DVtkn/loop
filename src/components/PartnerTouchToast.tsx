import React from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Sparkles, Flame, ThumbsUp, MessageCircle, X } from 'lucide-react';
import { TouchNotificationData } from '../types';

interface PartnerTouchToastProps {
  touch: TouchNotificationData | null;
  onDismiss: () => void;
  onSendBack?: () => void;
}

export const PartnerTouchToast: React.FC<PartnerTouchToastProps> = ({
  touch,
  onDismiss,
  onSendBack,
}) => {
  if (typeof document === 'undefined') return null;

  const renderIcon = () => {
    switch (touch?.actionType) {
      case 'hug':
        return <Heart className="w-5 h-5 fill-[var(--accent)] text-[var(--accent)]" />;
      case 'thinking':
        return <Sparkles className="w-5 h-5 text-[var(--taupe)]" />;
      case 'miss':
        return <Heart className="w-5 h-5 fill-[var(--coral)] text-[var(--coral)]" />;
      case 'kiss':
        return <Flame className="w-5 h-5 fill-[var(--accent)] text-[var(--accent)]" />;
      case 'appreciated':
      case 'grateful':
        return <ThumbsUp className="w-5 h-5 text-[var(--sage-text)]" />;
      case 'talk':
        return <MessageCircle className="w-5 h-5 text-[var(--burgundy)] dark:text-[var(--coral)]" />;
      default:
        return <Sparkles className="w-5 h-5 text-[var(--accent)]" />;
    }
  };

  const getBgColor = () => {
    switch (touch?.actionType) {
      case 'hug':
      case 'miss':
      case 'kiss':
        return 'bg-[var(--surface-blush)] border-[var(--surface-blush-border)]';
      case 'thinking':
        return 'bg-[var(--taupe-tint)] border-[var(--taupe-border)]';
      case 'appreciated':
      case 'grateful':
        return 'bg-[var(--sage-tint)] border-[var(--sage-border)]';
      case 'talk':
        return 'bg-[var(--burgundy-tint)] border-[var(--burgundy-border)]';
      default:
        return 'bg-[var(--surface-blush)] border-[var(--surface-blush-border)]';
    }
  };

  return createPortal(
    <AnimatePresence>
      {touch && (
        <motion.div
          key={touch.id || 'partner-touch'}
          initial={{ y: -60, opacity: 0, scale: 0.94 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: -40, opacity: 0, scale: 0.94 }}
          transition={{ type: 'spring', stiffness: 450, damping: 30 }}
          className="fixed top-3 sm:top-5 left-1/2 -translate-x-1/2 z-[250] w-[calc(100%-2rem)] max-w-sm sm:max-w-md pointer-events-auto"
        >
          <div
            role="status"
            aria-live="polite"
            className="p-3.5 sm:p-4 rounded-2xl bg-[var(--surface-solid)] border border-[var(--divider)] shadow-xl backdrop-blur-md flex items-center justify-between gap-3 text-[var(--text)] transition-all"
          >
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className={`w-10 h-10 rounded-xl ${getBgColor()} flex items-center justify-center shrink-0 border transition-transform`}>
                {renderIcon()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <h4 className="text-xs sm:text-sm font-bold text-[var(--text)] leading-tight truncate">
                    {touch.title}
                  </h4>
                </div>
                <p className="text-[11px] sm:text-xs text-[var(--text-2)] mt-0.5 font-normal line-clamp-2">
                  {touch.customNote || touch.subtitle || 'Только что • Нежное внимание'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {onSendBack && (
                <button
                  type="button"
                  onClick={onSendBack}
                  className="px-2.5 py-2 min-h-[36px] rounded-lg bg-[var(--accent)] text-white text-[11px] font-bold hover:bg-[var(--accent-hover)] transition-all active:scale-95 cursor-pointer"
                >
                  Ответить ❤️
                </button>
              )}
              <button
                type="button"
                onClick={onDismiss}
                aria-label="Закрыть уведомление"
                className="w-9 h-9 rounded-full bg-[var(--surface-2)] text-[var(--text-2)] hover:text-[var(--text)] flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};
