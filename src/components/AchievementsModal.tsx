import React from 'react';
import { Award, CheckCircle2, Lock, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useCouple } from '../context/CoupleContext';
import { ColoredIcon } from './ColoredIcon';
import { ModalPortal } from './ui/ModalPortal';

interface AchievementsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AchievementsModal: React.FC<AchievementsModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { achievements, coupleProfile } = useCouple();
  const safeAchievements = Array.isArray(achievements) ? achievements : [];
  const unlockedCount = safeAchievements.filter((a) => a.unlocked).length;

  return (
    <ModalPortal isOpen={isOpen} onClose={onClose} className="flex items-end sm:items-center justify-center p-0 sm:p-4">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 24 }}
        transition={{ duration: 0.2 }}
        className="bg-[var(--surface-solid)] rounded-t-[28px] sm:rounded-3xl max-w-lg w-full p-5 sm:p-6 pb-[max(1.25rem,calc(env(safe-area-inset-bottom,0px)+1rem))] border border-[var(--divider)] space-y-4 max-h-[85vh] flex flex-col"
      >
        <div className="w-10 h-1 rounded-full bg-[var(--divider)] mx-auto sm:hidden shrink-0" />
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--divider)] pb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-[var(--burgundy-tint)] text-[var(--burgundy)] dark:text-[var(--coral)] border border-[var(--burgundy-border)] flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-semibold text-[var(--text)] text-base truncate">
                Достижения пары ({unlockedCount} из {safeAchievements.length})
              </h3>
              <p className="text-xs text-[var(--text-2)] truncate">
                {coupleProfile.partner1.name} & {coupleProfile.partner2.name}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть достижения"
            className="w-11 h-11 min-w-[44px] min-h-[44px] flex items-center justify-center text-[var(--text-2)] hover:text-[var(--text)] rounded-full bg-[var(--stone-tint)] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* List of Badges */}
        <div className="overflow-y-auto space-y-2.5 flex-1 pr-1">
          {safeAchievements.length === 0 ? (
            <div className="py-10 text-center text-sm text-[var(--text-2)]">
              Достижения появятся по мере вашей активности в Loop ✨
            </div>
          ) : (
            safeAchievements.map((ach) => (
              <div
                key={ach.id}
                className={`p-3.5 rounded-2xl border flex items-center gap-3.5 transition-colors ${
                  ach.unlocked
                    ? 'bg-[var(--surface-blush)] border-[var(--surface-blush-border)]'
                    : 'bg-[var(--surface-solid)] border-[var(--divider)] opacity-65'
                }`}
              >
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                    ach.unlocked
                      ? 'bg-[var(--surface-solid)] border border-[var(--surface-blush-border)]'
                      : 'bg-[var(--stone-tint)] text-[var(--text-2)]'
                  }`}
                >
                  <ColoredIcon
                    name={ach.icon}
                    color={ach.unlocked ? 'rose' : 'slate'}
                    size="md"
                    className={ach.unlocked ? '' : 'opacity-40'}
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-0.5">
                    <h4 className="text-xs sm:text-sm font-semibold text-[var(--text)] truncate">
                      {ach.title}
                    </h4>
                    {ach.unlocked ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[var(--sage-text)] bg-[var(--sage-tint)] border border-[var(--sage-border)] px-2 py-0.5 rounded-full shrink-0">
                        <CheckCircle2 className="w-3 h-3" />
                        Разблокировано
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[var(--stone)] bg-[var(--stone-tint)] border border-[var(--stone-border)] px-2 py-0.5 rounded-full shrink-0">
                        <Lock className="w-3 h-3" />
                        Закрыто
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--text-2)] leading-relaxed">
                    {ach.description}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </motion.div>
    </ModalPortal>
  );
};
