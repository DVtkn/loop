import React, { useState, useEffect } from 'react';
import { X, CalendarHeart, Check } from 'lucide-react';
import { triggerHaptic } from '../../utils/haptics.ts';

interface SetStartDateModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentStartDate?: string;
  onSave: (dateStr: string) => void;
}

export const SetStartDateModal: React.FC<SetStartDateModalProps> = ({
  isOpen,
  onClose,
  currentStartDate,
  onSave,
}) => {
  const [selectedDate, setSelectedDate] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      setSelectedDate(currentStartDate || new Date().toISOString().split('T')[0]);
    }
  }, [isOpen, currentStartDate]);

  if (!isOpen) return null;

  const todayStr = new Date().toISOString().split('T')[0];

  const handleSave = () => {
    if (!selectedDate) return;
    triggerHaptic('success');
    onSave(selectedDate);
    onClose();
  };

  const setPreset = (yearsAgo: number) => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - yearsAgo);
    setSelectedDate(d.toISOString().split('T')[0]);
    triggerHaptic('light');
  };

  return (
    <div className="fixed inset-0 z-[100] flex flex-col justify-end sm:justify-center items-center sm:p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
      <div className="w-full max-w-sm bg-[var(--surface-solid)] border border-[var(--divider)] rounded-t-[28px] sm:rounded-3xl p-5 sm:p-6 pb-[max(1.25rem,calc(env(safe-area-inset-bottom,0px)+1rem))] flex flex-col gap-4 relative animate-slideUp">
        <div className="w-10 h-1 rounded-full bg-[var(--divider)] mx-auto sm:hidden shrink-0" />
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[var(--divider)]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[var(--surface-blush)] border border-[var(--surface-blush-border)] text-[var(--accent)] flex items-center justify-center shrink-0">
              <CalendarHeart className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-[var(--text)] leading-tight">Дата начала отношений</h3>
              <p className="text-[11px] text-[var(--text-2)] mt-0.5">Для точного отсчёта дней вместе</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-[var(--stone-tint)] text-[var(--text-2)] hover:text-[var(--text)] flex items-center justify-center active:scale-95 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Date input */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-[var(--text-2)]">Выберите памятную дату</label>
          <input
            type="date"
            max={todayStr}
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full min-h-[44px] px-3.5 py-3 rounded-xl bg-[var(--stone-tint)] border border-[var(--stone-border)] text-[var(--text)] font-medium text-sm focus:outline-none focus:border-[var(--accent)] transition-colors cursor-pointer"
          />
        </div>

        {/* Quick Presets */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-semibold text-[var(--text-3)]">Быстрый выбор:</div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => setPreset(1)}
              className="px-3 py-2 min-h-[36px] rounded-lg bg-[var(--stone-tint)] hover:bg-[var(--surface-hover)] border border-[var(--stone-border)] text-xs text-[var(--text)] transition-colors cursor-pointer"
            >
              1 год назад
            </button>
            <button
              type="button"
              onClick={() => setPreset(2)}
              className="px-3 py-2 min-h-[36px] rounded-lg bg-[var(--stone-tint)] hover:bg-[var(--surface-hover)] border border-[var(--stone-border)] text-xs text-[var(--text)] transition-colors cursor-pointer"
            >
              2 года назад
            </button>
            <button
              type="button"
              onClick={() => setPreset(3)}
              className="px-3 py-2 min-h-[36px] rounded-lg bg-[var(--stone-tint)] hover:bg-[var(--surface-hover)] border border-[var(--stone-border)] text-xs text-[var(--text)] transition-colors cursor-pointer"
            >
              3 года назад
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedDate(todayStr);
                triggerHaptic('light');
              }}
              className="px-3 py-2 min-h-[36px] rounded-lg bg-[var(--stone-tint)] hover:bg-[var(--surface-hover)] border border-[var(--stone-border)] text-xs text-[var(--text)] transition-colors cursor-pointer"
            >
              Сегодня
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 pt-2 border-t border-[var(--divider)]">
          <button
            type="button"
            onClick={handleSave}
            disabled={!selectedDate}
            className="flex-1 min-h-[44px] py-3 px-4 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] disabled:opacity-50 text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 active:scale-[0.98] cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>Сохранить дату</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 min-h-[44px] py-3 rounded-xl bg-[var(--stone-tint)] hover:bg-[var(--surface-hover)] text-[var(--text-2)] font-semibold text-sm transition-colors active:scale-[0.98] cursor-pointer"
          >
            Отмена
          </button>
        </div>
      </div>
    </div>
  );
};
