import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Sparkles, Clock, CheckCircle2, Heart } from 'lucide-react';
import { triggerHaptic } from '../../utils/haptics';

export interface PracticeInfo {
  id: string;
  title: string;
  duration: string;
  description: string;
  xp: number;
  dimensionTitle: string;
}

interface PracticeModalProps {
  practice: PracticeInfo | null;
  onClose: () => void;
  onComplete: (xp: number, title: string) => void;
}

export const PracticeModal: React.FC<PracticeModalProps> = ({
  practice,
  onClose,
  onComplete,
}) => {
  const [isCompleted, setIsCompleted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  useEffect(() => {
    if (practice) {
      setIsCompleted(false);
      setIsTimerRunning(false);
      // parse minutes to seconds if applicable
      const match = practice.duration.match(/\d+/);
      const mins = match ? parseInt(match[0], 10) : 3;
      setSecondsLeft(mins * 60);
    }
  }, [practice]);

  useEffect(() => {
    if (!isTimerRunning || secondsLeft === null || secondsLeft <= 0) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [isTimerRunning, secondsLeft]);

  if (!practice) return null;

  const handleFinish = () => {
    triggerHaptic('success');
    setIsCompleted(true);
    onComplete(practice.xp, practice.title);
    setTimeout(() => {
      onClose();
    }, 1500);
  };

  const formatTimer = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec < 10 ? '0' : ''}${sec}`;
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex flex-col justify-end sm:justify-center items-center sm:p-4 bg-black/60 backdrop-blur-xs select-none">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          className="w-full max-w-md bg-[var(--surface-solid)] border border-[var(--divider)] rounded-t-[28px] sm:rounded-3xl p-5 sm:p-6 pb-[max(1.25rem,calc(env(safe-area-inset-bottom,0px)+1rem))] relative overflow-hidden space-y-5"
        >
          <div className="w-10 h-1 rounded-full bg-[var(--divider)] mx-auto sm:hidden shrink-0" />
          {/* Header Close */}
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-[var(--surface-blush)] text-[var(--accent)] font-semibold text-[11px] border border-[var(--surface-blush-border)]">
                  Микро-практика пары
                </span>
                <span className="flex items-center gap-1 text-[11px] font-semibold text-[var(--burgundy)] dark:text-[var(--coral)] bg-[var(--burgundy-tint)] border border-[var(--burgundy-border)] px-2 py-0.5 rounded-full">
                  <Sparkles className="w-3 h-3" />
                  <span>+{practice.xp} XP</span>
                </span>
              </div>
              <h3 className="text-xl font-semibold text-[var(--text)] tracking-tight">
                {practice.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-[var(--stone-tint)] text-[var(--text-3)] hover:text-[var(--text)] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Description & Instruction */}
          <div className="p-4 rounded-2xl bg-[var(--stone-tint)] border border-[var(--stone-border)] space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
              <Heart className="w-3.5 h-3.5 fill-current" />
              <span>Инструкция для двоих:</span>
            </div>
            <p className="text-xs sm:text-sm text-[var(--text)] leading-relaxed font-normal">
              {practice.description}
            </p>
          </div>

          {/* Optional Timer */}
          {secondsLeft !== null && (
            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[var(--surface-solid)] border border-[var(--divider)]">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[var(--accent)]" />
                <span className="text-xs font-semibold text-[var(--text-2)]">Таймер сближения:</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-base font-semibold text-[var(--text)] tabular-nums">
                  {formatTimer(secondsLeft)}
                </span>
                <button
                  type="button"
                  onClick={() => setIsTimerRunning(!isTimerRunning)}
                  className="px-3 py-1.5 rounded-lg bg-[var(--stone-tint)] text-[var(--text)] hover:bg-[var(--surface-blush)] hover:text-[var(--accent)] text-xs font-semibold transition-colors cursor-pointer"
                >
                  {isTimerRunning ? 'Пауза' : 'Старт'}
                </button>
              </div>
            </div>
          )}

          {/* Action Button */}
          <div>
            {isCompleted ? (
              <div className="w-full min-h-[44px] py-3.5 rounded-xl bg-[var(--sage)] text-white font-semibold text-sm flex items-center justify-center gap-2 animate-scaleIn">
                <CheckCircle2 className="w-5 h-5" />
                <span>Практика выполнена! +{practice.xp} XP</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                className="w-full min-h-[44px] py-3.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] active:scale-[0.98] text-white font-semibold text-sm transition-colors cursor-pointer flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>Завершить практику (+{practice.xp} XP)</span>
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
