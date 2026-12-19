import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Quote,
  CheckCircle2,
  ChevronRight,
  X,
  Sparkles,
  Pencil,
  Heart,
  Lock,
  Unlock,
  Clock,
  Send,
  Flame,
  Laugh,
} from 'lucide-react';
import { triggerHaptic } from '../../utils/haptics.ts';

interface DailyQuestionTeaserProps {
  currentDailyQuestion: string;
  questionAnswer?: string | null;
  partnerAnswer?: string | null;
  partnerName?: string;
  onAnswerSubmit: (answer: string) => void;
  onSendReaction?: (reaction: string) => void;
  currentReaction?: string | null;
}

const REACTION_EMOJIS = ['❤️', '🔥', '🥺', '😂', '👏', '✨'];

export const DailyQuestionTeaser: React.FC<DailyQuestionTeaserProps> = ({
  currentDailyQuestion,
  questionAnswer,
  partnerAnswer,
  partnerName = 'Партнёр',
  onAnswerSubmit,
  onSendReaction,
  currentReaction,
}) => {
  const [showQuestionModal, setShowQuestionModal] = useState<boolean>(false);
  const [isEditingQuestionAnswer, setIsEditingQuestionAnswer] = useState<boolean>(false);
  const [userQuestionAnswer, setUserQuestionAnswer] = useState<string>('');
  const [selectedEmoji, setSelectedEmoji] = useState<string | null>(currentReaction || null);

  const hasMyAnswer = !!questionAnswer;
  const hasPartnerAnswer = !!partnerAnswer;
  const bothAnswered = hasMyAnswer && hasPartnerAnswer;

  const handleOpen = () => {
    triggerHaptic('selection');
    setUserQuestionAnswer(questionAnswer || '');
    setIsEditingQuestionAnswer(false);
    setShowQuestionModal(true);
  };

  const handleClose = () => {
    setShowQuestionModal(false);
    setIsEditingQuestionAnswer(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userQuestionAnswer.trim()) return;
    triggerHaptic('medium');
    onAnswerSubmit(userQuestionAnswer.trim());
    setIsEditingQuestionAnswer(false);
  };

  const handleEmojiClick = (emoji: string) => {
    triggerHaptic('selection');
    setSelectedEmoji(emoji);
    if (onSendReaction) {
      onSendReaction(emoji);
    }
  };

  return (
    <>
      <section
        id="block-daily-question"
        onClick={handleOpen}
        className="p-3 sm:p-5 rounded-[18px] sm:rounded-[20px] bg-[var(--stone-tint)] border border-[var(--stone-border)] flex flex-col justify-between gap-2 sm:gap-3.5 transition-colors cursor-pointer group select-none"
      >
        {/* Card Header Meta */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-[12px] font-semibold text-[var(--text-2)]">
            Вопрос дня
          </span>

          {bothAnswered ? (
            <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--sage-text)]">
              <Unlock className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>Оба ответили</span>
            </span>
          ) : hasMyAnswer ? (
            <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--text-2)]">
              <CheckCircle2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>Вы ответили</span>
            </span>
          ) : hasPartnerAnswer ? (
            <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--accent)]">
              <Lock className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>{partnerName} ответил(а)</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[12px] font-normal text-[var(--text-3)]">
              <Lock className="w-3.5 h-3.5 stroke-[1.5]" aria-hidden="true" />
              <span>Ответ скрыт</span>
            </span>
          )}
        </div>

        {/* Question Text */}
        <div className="space-y-1.5 sm:space-y-2">
          <p className="text-[14px] sm:text-lg font-semibold text-[var(--text)] tracking-tight leading-snug line-clamp-2 sm:line-clamp-none">
            «{currentDailyQuestion}»
          </p>

          {bothAnswered ? (
            <div className="flex items-center gap-2 text-xs font-medium text-[var(--sage-text)] bg-[var(--sage-tint)] border border-[var(--sage-border)] p-2.5 sm:p-3 rounded-xl sm:rounded-2xl">
              <Unlock className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Ответы открыты — нажмите, чтобы прочитать и обсудить.</span>
            </div>
          ) : hasMyAnswer ? (
            <div className="text-xs text-[var(--text-2)] bg-[var(--surface-solid)] border border-[var(--divider)] p-2.5 sm:p-3 rounded-xl sm:rounded-2xl space-y-1">
              <div className="line-clamp-1 italic font-medium">Ваш ответ: «{questionAnswer}»</div>
              <div className="text-[11px] text-[var(--text-3)] flex items-center gap-1.5 font-medium">
                <Clock className="w-3 h-3 text-[var(--coral)]" aria-hidden="true" />
                <span>Ждём ответ {partnerName}, чтобы открыть оба</span>
              </div>
            </div>
          ) : hasPartnerAnswer ? (
            <div className="p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-[var(--surface-blush)] border border-[var(--surface-blush-border)] space-y-0.5 sm:space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Ответ {partnerName} ждёт вас</span>
              </div>
              <p className="hidden sm:block text-xs text-[var(--text-2)]">
                Напишите свой ответ, чтобы открыть ответ партнёра.
              </p>
            </div>
          ) : (
            <p className="hidden sm:block text-xs text-[var(--text-2)]">
              Ответ откроется сразу, как только ответите оба.
            </p>
          )}
        </div>

        {/* Bottom CTA Button — Flat Deep Burgundy Secondary Accent */}
        <div>
          <div className="w-full min-h-[42px] py-2.5 sm:py-3 px-3.5 sm:px-4 rounded-[12px] sm:rounded-[14px] bg-[var(--burgundy)] group-hover:bg-[var(--burgundy-hover)] text-white font-semibold text-[13px] sm:text-sm flex items-center justify-between transition-colors">
            <span className="flex items-center gap-2">
              <Heart className="w-4 h-4 text-white/90" />
              <span>
                {bothAnswered
                  ? 'Посмотреть ответы пары'
                  : hasMyAnswer
                  ? 'Мой ответ (ждём партнёра)'
                  : hasPartnerAnswer
                  ? `Разблокировать ответ ${partnerName}`
                  : 'Ответить и открыть секрет'}
              </span>
            </span>
            <ChevronRight className="w-4 h-4 text-white/80 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </div>
      </section>

      {/* Modal */}
      {showQuestionModal && (
        <div className="fixed inset-0 z-[100] flex flex-col justify-end sm:justify-center items-center">
          <div onClick={handleClose} className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity animate-fadeIn" />

          <div className="relative z-10 w-full max-w-lg bg-[var(--surface-solid)] rounded-t-[28px] sm:rounded-3xl p-5 sm:p-6 border border-[var(--divider)] space-y-4 max-h-[90vh] overflow-y-auto pb-[max(1.25rem,calc(env(safe-area-inset-bottom,0px)+1rem))] animate-slideUp">
            <div className="w-10 h-1 rounded-full bg-[var(--divider)] mx-auto sm:hidden mb-1 shrink-0" />

            <div className="flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-[var(--surface-blush)] text-[var(--accent)] border border-[var(--surface-blush-border)] flex items-center justify-center">
                  <Quote className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-semibold text-[var(--text)] leading-tight">Вопрос дня</h3>
                  <p className="text-xs text-[var(--text-2)]">Для душевного сближения и диалога</p>
                </div>
              </div>
              <button
                id="close-question-modal-btn"
                aria-label="Закрыть окно вопроса дня"
                type="button"
                onClick={handleClose}
                className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-[var(--stone-tint)] text-[var(--text-2)] hover:text-[var(--text)] flex items-center justify-center active:scale-95 transition-colors shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Question Text Box */}
            <div className="p-4 sm:p-5 rounded-2xl bg-[var(--stone-tint)] border border-[var(--stone-border)]">
              <div className="text-[11px] font-semibold text-[var(--accent)] mb-1.5 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Сегодняшний вопрос</span>
              </div>
              <p className="text-base sm:text-lg font-semibold text-[var(--text)] leading-relaxed italic">
                «{currentDailyQuestion}»
              </p>
            </div>

            {/* PARTNER ANSWER TEASER (IF PARTNER ANSWERED BUT I HAVEN'T) */}
            {!hasMyAnswer && hasPartnerAnswer && (
              <div className="p-4 rounded-2xl bg-[var(--surface-blush)] border border-[var(--surface-blush-border)] text-center space-y-2">
                <div className="w-10 h-10 rounded-2xl bg-[var(--surface-solid)] border border-[var(--surface-blush-border)] text-[var(--accent)] flex items-center justify-center mx-auto">
                  <Lock className="w-5 h-5" />
                </div>
                <div className="text-sm font-semibold text-[var(--text)]">
                  {partnerName} уже поделился(лась) ответом!
                </div>
                <p className="text-xs text-[var(--text-2)] max-w-xs mx-auto">
                  Напишите свой ответ в поле ниже, чтобы разблокировать признание любимого человека.
                </p>
              </div>
            )}

            {/* BOTH ANSWERED OR MY ANSWER */}
            {hasMyAnswer && !isEditingQuestionAnswer ? (
              <div className="space-y-4">
                
                {/* 1. My Answer */}
                <div className="p-4 rounded-2xl bg-[var(--sage-tint)] border border-[var(--sage-border)] space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[var(--sage-text)] flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Ваш ответ:</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setUserQuestionAnswer(questionAnswer || '');
                        setIsEditingQuestionAnswer(true);
                      }}
                      className="text-xs text-[var(--text-2)] hover:text-[var(--text)] font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>Изменить</span>
                    </button>
                  </div>
                  <p className="text-sm font-medium text-[var(--text)] leading-relaxed pt-1">
                    «{questionAnswer}»
                  </p>
                </div>

                {/* 2. Partner Answer (Unlocked vs Pending) */}
                {bothAnswered ? (
                  <div className="p-4 rounded-2xl bg-[var(--surface-blush)] border border-[var(--surface-blush-border)] space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[var(--accent)] flex items-center gap-1.5">
                        <Heart className="w-4 h-4 fill-current" />
                        <span>Ответ {partnerName}:</span>
                      </span>
                      <span className="text-[11px] font-semibold text-[var(--sage-text)] bg-[var(--sage-tint)] border border-[var(--sage-border)] px-2 py-0.5 rounded-full">
                        Раскрыто
                      </span>
                    </div>
                    <p className="text-sm font-medium text-[var(--text)] leading-relaxed">
                      «{partnerAnswer}»
                    </p>

                    {/* Quick Reactions Bar */}
                    <div className="pt-2 border-t border-[var(--surface-blush-border)] flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-[var(--text-3)]">
                        Реакция:
                      </span>
                      <div className="flex items-center gap-1.5">
                        {REACTION_EMOJIS.map((emoji) => (
                          <button
                            key={emoji}
                            type="button"
                            onClick={() => handleEmojiClick(emoji)}
                            className={`w-9 h-9 rounded-full flex items-center justify-center text-sm transition-transform active:scale-110 cursor-pointer ${
                              selectedEmoji === emoji
                                ? 'bg-[var(--surface-solid)] border border-[var(--accent)] scale-105'
                                : 'hover:bg-[var(--surface-solid)]'
                            }`}
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-[var(--taupe-tint)] border border-[var(--taupe-border)] flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[var(--surface-solid)] border border-[var(--taupe-border)] text-[var(--taupe)] flex items-center justify-center shrink-0">
                      <Clock className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-[var(--text)]">
                        Ожидаем ответ от {partnerName}
                      </div>
                      <div className="text-[11px] text-[var(--text-2)] mt-0.5">
                        Как только {partnerName} ответит, ответы откроются обоим одновременно!
                      </div>
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full min-h-[44px] py-3 px-4 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-semibold text-sm transition-colors active:scale-[0.98] cursor-pointer"
                >
                  Закрыть
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                <textarea
                  value={userQuestionAnswer}
                  onChange={(e) => setUserQuestionAnswer(e.target.value)}
                  placeholder="Напишите искренний ответ для вашего партнёра..."
                  rows={4}
                  autoFocus
                  className="w-full p-4 rounded-2xl bg-[var(--stone-tint)] border border-[var(--stone-border)] text-sm text-[var(--text)] placeholder:text-[var(--text-3)] focus:outline-none focus:border-[var(--accent)] resize-none"
                />
                <div className="flex gap-2 pt-1 border-t border-[var(--divider)]">
                  {hasMyAnswer && (
                    <button
                      type="button"
                      onClick={() => setIsEditingQuestionAnswer(false)}
                      className="px-4 min-h-[44px] py-3 rounded-xl bg-[var(--stone-tint)] hover:bg-[var(--surface-hover)] text-[var(--text-2)] font-semibold text-sm transition-colors active:scale-[0.98] cursor-pointer"
                    >
                      Отмена
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={!userQuestionAnswer.trim()}
                    className="flex-1 min-h-[44px] py-3 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-semibold text-sm disabled:opacity-50 transition-colors flex items-center justify-center gap-2 active:scale-[0.98] cursor-pointer"
                  >
                    <Heart className="w-4 h-4 fill-white" />
                    <span>Поделиться с партнёром</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
};
