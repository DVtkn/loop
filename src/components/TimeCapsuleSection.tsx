import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Lock,
  Unlock,
  Sparkles,
  Plus,
  Clock,
  Calendar,
  Heart,
  Send,
  X,
  FileText,
  Gift,
  CheckCircle2,
} from 'lucide-react';
import { useCouple } from '../context/CoupleContext';
import { TimeCapsule } from '../types';
import { triggerHaptic } from '../utils/haptics';

const CATEGORY_MAP: Record<TimeCapsule['category'], { label: string; icon: string; color: string }> = {
  promise: { label: 'Обещание', icon: '🤝', color: 'text-[var(--sage-text)] bg-[var(--sage-tint)] border-[var(--sage-border)]' },
  memory: { label: 'Воспоминание', icon: '📸', color: 'text-[var(--taupe)] bg-[var(--taupe-tint)] border-[var(--taupe-border)]' },
  wish: { label: 'Желание', icon: '✨', color: 'text-[var(--stone)] bg-[var(--stone-tint)] border-[var(--stone-border)]' },
  letter: { label: 'Письмо любви', icon: '💌', color: 'text-[var(--accent)] bg-[var(--surface-blush)] border-[var(--surface-blush-border)]' },
};

export const TimeCapsuleSection: React.FC = () => {
  const { timeCapsules, addTimeCapsule, openTimeCapsule, currentUser, coupleProfile, triggerConfetti } = useCouple();
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [readingCapsule, setReadingCapsule] = useState<TimeCapsule | null>(null);

  // Form states
  const [title, setTitle] = useState<string>('');
  const [content, setContent] = useState<string>('');
  const toLocalDateStr = (d: Date = new Date()) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  const [unlockDate, setUnlockDate] = useState<string>(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 1);
    return toLocalDateStr(d);
  });
  const [category, setCategory] = useState<TimeCapsule['category']>('letter');

  const today = toLocalDateStr();

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    triggerHaptic('success');
    addTimeCapsule(title.trim(), content.trim(), unlockDate, category);
    setTitle('');
    setContent('');
    setShowCreateModal(false);
    triggerConfetti?.();
  };

  const handleOpenCapsule = (capsule: TimeCapsule) => {
    triggerHaptic('success');
    if (!capsule.isOpened) {
      openTimeCapsule(capsule.id);
      triggerConfetti?.();
    }
    setReadingCapsule(capsule);
  };

  const setPresetDate = (months: number) => {
    triggerHaptic('selection');
    const d = new Date();
    d.setMonth(d.getMonth() + months);
    setUnlockDate(toLocalDateStr(d));
  };

  const getDaysLeft = (targetDate: string) => {
    const target = new Date(targetDate).getTime();
    const now = new Date(today).getTime();
    const diff = Math.ceil((target - now) / (1000 * 60 * 60 * 24));
    return Math.max(0, diff);
  };

  return (
    <div className="space-y-4">
      {/* Header & CTA */}
      <div className="flex items-center justify-between gap-3 px-1">
        <div>
          <h3 className="text-base font-bold text-[var(--text)]">Капсулы времени</h3>
          <p className="text-xs text-[var(--text-2)]">
            Послания и обещания, запечатанные до важной даты в будущем
          </p>
        </div>

        <button
          onClick={() => {
            triggerHaptic('selection');
            setShowCreateModal(true);
          }}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-semibold flex items-center gap-1.5 active:scale-[0.98] transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Запечатать</span>
        </button>
      </div>

      {/* Capsules List */}
      {timeCapsules.length === 0 ? (
        <div className="p-8 rounded-[20px] bg-[var(--surface-solid)] border border-[var(--divider)] text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[var(--surface-blush)] border border-[var(--surface-blush-border)] text-[var(--accent)] mx-auto flex items-center justify-center">
            <Lock className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-[var(--text)]">Пока нет запечатанных капсул</h4>
            <p className="text-xs text-[var(--text-2)] mt-1 max-w-sm mx-auto leading-relaxed">
              Напишите послание, признание или обещание вашей половинке и запечатайте его до годовщины или особенного дня в будущем.
            </p>
          </div>
          <button
            onClick={() => {
              triggerHaptic('selection');
              setShowCreateModal(true);
            }}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[var(--burgundy)] hover:bg-[var(--burgundy-hover)] text-xs font-semibold text-white transition-colors active:scale-[0.98] cursor-pointer"
          >
            Создать первую капсулу
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {timeCapsules.map((capsule) => {
            const cat = CATEGORY_MAP[capsule.category] || CATEGORY_MAP.letter;
            const isReadyToUnlock = capsule.unlockDate <= today;
            const isUnlocked = capsule.isOpened;
            const daysLeft = getDaysLeft(capsule.unlockDate);

            return (
              <div
                key={capsule.id}
                className={`p-5 rounded-[20px] border transition-colors relative overflow-hidden space-y-3 ${
                  isUnlocked
                    ? 'bg-[var(--sage-tint)] border-[var(--sage-border)]'
                    : isReadyToUnlock
                    ? 'bg-[var(--surface-blush)] border-[var(--surface-blush-border)]'
                    : 'bg-[var(--surface-solid)] border-[var(--divider)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${cat.color}`}>
                    {cat.icon} {cat.label}
                  </span>

                  <span className="text-[11px] font-semibold text-[var(--text-3)] flex items-center gap-1 bg-[var(--stone-tint)] px-2 py-0.5 rounded-full border border-[var(--stone-border)] tabular-nums">
                    <Calendar className="w-3 h-3 text-[var(--accent)]" />
                    {capsule.unlockDate}
                  </span>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-[var(--text)] leading-snug">
                    {capsule.title}
                  </h4>
                  <p className="text-xs text-[var(--text-2)] mt-0.5 font-medium">
                    Автор: <span className="font-semibold text-[var(--text)]">{capsule.authorName}</span>
                  </p>
                </div>

                {/* Status and Action */}
                <div className="pt-3 border-t border-[var(--divider)] flex items-center justify-between gap-2">
                  {isUnlocked ? (
                    <>
                      <span className="text-xs font-semibold text-[var(--sage-text)] flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" />
                        Распаковано
                      </span>
                      <button
                        onClick={() => handleOpenCapsule(capsule)}
                        className="px-3.5 py-2 min-h-[36px] rounded-xl bg-[var(--surface-solid)] hover:bg-[var(--surface-hover)] text-xs font-semibold text-[var(--text)] border border-[var(--sage-border)] transition-colors cursor-pointer"
                      >
                        Перечитать
                      </button>
                    </>
                  ) : isReadyToUnlock ? (
                    <>
                      <span className="text-xs font-semibold text-[var(--accent)] flex items-center gap-1">
                        <Sparkles className="w-4 h-4" />
                        Готова к открытию!
                      </span>
                      <button
                        onClick={() => handleOpenCapsule(capsule)}
                        className="min-h-[40px] px-4 py-2 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-semibold transition-colors cursor-pointer active:scale-[0.98]"
                      >
                        Распаковать
                      </button>
                    </>
                  ) : (
                    <>
                      <span className="text-xs text-[var(--text-3)] font-semibold flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5 text-[var(--coral)]" />
                        Запечатано
                      </span>
                      <span className="text-[11px] font-semibold text-[var(--taupe)] bg-[var(--taupe-tint)] px-2.5 py-0.5 rounded-full border border-[var(--taupe-border)] tabular-nums">
                        Через {daysLeft} дн.
                      </span>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal: Create Capsule */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 z-[100] flex flex-col justify-end sm:justify-center items-center sm:p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              className="w-full max-w-md bg-[var(--surface-solid)] text-[var(--text)] rounded-t-[28px] sm:rounded-3xl border border-[var(--divider)] p-5 sm:p-6 pb-[max(1.25rem,calc(env(safe-area-inset-bottom,0px)+1rem))] space-y-4 max-h-[92vh] overflow-y-auto"
            >
              <div className="w-10 h-1 rounded-full bg-[var(--divider)] mx-auto sm:hidden shrink-0" />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-xl bg-[var(--surface-blush)] border border-[var(--surface-blush-border)] text-[var(--accent)] flex items-center justify-center">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-[var(--text)]">Запечатать капсулу</h3>
                    <p className="text-[11px] text-[var(--text-2)]">Послание будет скрыто до дня открытия</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="w-10 h-10 rounded-full bg-[var(--stone-tint)] text-[var(--text-2)] hover:text-[var(--text)] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreate} className="space-y-3.5">
                <div>
                  <label className="text-xs font-semibold text-[var(--text-2)] block mb-1">
                    Тема или повод
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Например: Письмо на нашу годовщину"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[var(--stone-tint)] border border-[var(--stone-border)] text-sm text-[var(--text)] placeholder-[var(--text-3)] focus:outline-hidden focus:border-[var(--accent)]"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-[var(--text-2)] block mb-1">
                    Категория послания
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(Object.keys(CATEGORY_MAP) as TimeCapsule['category'][]).map((catKey) => {
                      const item = CATEGORY_MAP[catKey];
                      const isSelected = category === catKey;
                      return (
                        <button
                          key={catKey}
                          type="button"
                          onClick={() => setCategory(catKey)}
                          className={`p-2.5 min-h-[44px] rounded-xl border text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-[var(--surface-blush)] text-[var(--accent)] border-[var(--accent)]'
                              : 'bg-[var(--stone-tint)] text-[var(--text-2)] border-[var(--stone-border)]'
                          }`}
                        >
                          <span>{item.icon}</span>
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[var(--text-2)] block mb-1">
                    Текст послания (скрыт до дня распаковки)
                  </label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Напишите всё, что вы чувствуете прямо сейчас..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--stone-tint)] border border-[var(--stone-border)] text-sm text-[var(--text)] placeholder-[var(--text-3)] focus:outline-hidden focus:border-[var(--accent)] resize-none"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-[var(--text-2)]">
                      Дата распаковки
                    </label>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPresetDate(1)}
                        className="text-[11px] font-semibold text-[var(--accent)] hover:underline cursor-pointer"
                      >
                        +1 мес
                      </button>
                      <span className="text-[var(--text-3)]">•</span>
                      <button
                        type="button"
                        onClick={() => setPresetDate(6)}
                        className="text-[11px] font-semibold text-[var(--accent)] hover:underline cursor-pointer"
                      >
                        +6 мес
                      </button>
                      <span className="text-[var(--text-3)]">•</span>
                      <button
                        type="button"
                        onClick={() => setPresetDate(12)}
                        className="text-[11px] font-semibold text-[var(--accent)] hover:underline cursor-pointer"
                      >
                        +1 год
                      </button>
                    </div>
                  </div>
                  <input
                    type="date"
                    required
                    min={today}
                    value={unlockDate}
                    onChange={(e) => setUnlockDate(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[var(--stone-tint)] border border-[var(--stone-border)] text-sm text-[var(--text)] focus:outline-hidden focus:border-[var(--accent)]"
                  />
                </div>

                <div className="pt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="flex-1 min-h-[44px] py-2.5 rounded-xl border border-[var(--divider)] text-xs font-semibold text-[var(--text-2)] hover:bg-[var(--surface-hover)] transition-colors cursor-pointer"
                  >
                    Отмена
                  </button>
                  <button
                    type="submit"
                    className="flex-1 min-h-[44px] py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-semibold active:scale-[0.98] transition-colors cursor-pointer"
                  >
                    Запечатать капсулу
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal: Read Capsule */}
      <AnimatePresence>
        {readingCapsule && (
          <div className="fixed inset-0 z-[100] flex flex-col justify-end sm:justify-center items-center sm:p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              className="w-full max-w-md bg-[var(--surface-solid)] text-[var(--text)] rounded-t-[28px] sm:rounded-3xl border border-[var(--divider)] p-5 sm:p-6 pb-[max(1.25rem,calc(env(safe-area-inset-bottom,0px)+1rem))] space-y-4"
            >
              <div className="w-10 h-1 rounded-full bg-[var(--divider)] mx-auto sm:hidden shrink-0" />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[var(--sage-tint)] border border-[var(--sage-border)] text-[var(--sage-text)] flex items-center justify-center">
                    <Unlock className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-[var(--text)]">{readingCapsule.title}</h3>
                    <p className="text-xs text-[var(--text-2)] font-medium">
                      От {readingCapsule.authorName} • Запечатано {readingCapsule.createdAt.split('T')[0]}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setReadingCapsule(null)}
                  className="w-10 h-10 rounded-full bg-[var(--stone-tint)] text-[var(--text-2)] hover:text-[var(--text)] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-[var(--stone-tint)] border border-[var(--stone-border)]">
                <p className="text-sm text-[var(--text)] whitespace-pre-wrap leading-relaxed font-medium">
                  {readingCapsule.content}
                </p>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => setReadingCapsule(null)}
                  className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Закрыть
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
