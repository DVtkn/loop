import React from 'react';
import { Plus, Coffee, Trash2 } from 'lucide-react';
import { ScheduleEvent, PartnerId } from '../../types.ts';
import { formatDuration, FreeGap } from './scheduleUtils.ts';
import { triggerHaptic } from '../../utils/haptics.ts';

export interface WeekDayInfo {
  dateKey: string;
  dayOfWeek: string;
  dayNum: number;
  monthStr: string;
  isToday: boolean;
  eventsCount: number;
  busynessLevel: 'free' | 'partial' | 'busy';
  busynessLabel: string;
  events: ScheduleEvent[];
}

interface WeekScheduleTabProps {
  weekDays: WeekDayInfo[];
  selectedDateForWeek: string;
  setSelectedDateForWeek: (val: string) => void;
  selectedDayInWeek: WeekDayInfo;
  selectedDayTimelineItems: Array<
    | { type: 'event'; event: ScheduleEvent; sortKey: string }
    | { type: 'gap'; gap: FreeGap; sortKey: string }
  >;
  currentPartnerId: PartnerId;
  myEmoji: string;
  partnerEmoji: string;
  onOpenAddForm: (date: string) => void;
  onDeleteEvent: (id: string) => void;
}

export const WeekScheduleTab: React.FC<WeekScheduleTabProps> = ({
  weekDays,
  selectedDateForWeek,
  setSelectedDateForWeek,
  selectedDayInWeek,
  selectedDayTimelineItems,
  currentPartnerId,
  myEmoji,
  partnerEmoji,
  onOpenAddForm,
  onDeleteEvent,
}) => {
  return (
    <div className="space-y-3">
      {/* 7-day compact interactive strip */}
      <div className="grid grid-cols-7 gap-1.5 p-2 rounded-2xl bg-[var(--stone-tint)] border border-[var(--stone-border)]">
        {weekDays.map((d) => {
          const isSelected = d.dateKey === selectedDateForWeek;
          return (
            <button
              key={d.dateKey}
              type="button"
              onClick={() => {
                triggerHaptic('light');
                setSelectedDateForWeek(d.dateKey);
              }}
              className={`flex flex-col items-center py-2 px-1 rounded-xl transition-colors cursor-pointer relative ${
                isSelected
                  ? 'bg-[var(--accent)] text-white'
                  : 'bg-[var(--surface-solid)] text-[var(--text)] hover:bg-[var(--surface-hover)]'
              }`}
            >
              <span
                className={`text-[10px] font-semibold ${
                  isSelected ? 'text-white/80' : 'text-[var(--text-2)]'
                }`}
              >
                {d.dayOfWeek}
              </span>
              <span className="text-sm font-semibold mt-0.5 tabular-nums">{d.dayNum}</span>

              {/* Busyness bar indicator */}
              <div className="w-3 h-1 rounded-full mt-1.5 transition-colors overflow-hidden">
                {d.eventsCount === 0 ? (
                  <div className={`w-full h-full ${isSelected ? 'bg-white/75' : 'bg-[var(--sage)]'}`} />
                ) : d.eventsCount < 3 ? (
                  <div className={`w-full h-full ${isSelected ? 'bg-white/75' : 'bg-[var(--coral)]'}`} />
                ) : (
                  <div className={`w-full h-full ${isSelected ? 'bg-white' : 'bg-[var(--burgundy)]'}`} />
                )}
              </div>

              {d.isToday && (
                <div
                  className={`w-1 h-1 rounded-full mt-0.5 ${
                    isSelected ? 'bg-white' : 'bg-[var(--accent)]'
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Selected Day Details */}
      <div className="p-3.5 rounded-2xl bg-[var(--surface-solid)] border border-[var(--divider)] space-y-3">
        <div className="flex items-center justify-between border-b border-[var(--divider)] pb-2.5">
          <div>
            <h4 className="text-xs font-semibold text-[var(--text)]">
              {selectedDayInWeek.isToday ? 'Сегодня, ' : ''}
              {selectedDayInWeek.dayNum} {selectedDayInWeek.monthStr} ({selectedDayInWeek.dayOfWeek})
            </h4>
            <p className="text-[11px] text-[var(--text-2)]">
              Занятость: {selectedDayInWeek.busynessLabel}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onOpenAddForm(selectedDayInWeek.dateKey)}
            className="px-2.5 py-1.5 rounded-lg bg-[var(--burgundy)] hover:bg-[var(--burgundy-hover)] text-white text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Добавить
          </button>
        </div>

        {selectedDayTimelineItems.length === 0 ? (
          <div className="py-8 text-center space-y-2">
            <p className="text-xs font-semibold text-[var(--sage-text)]">
              День полностью свободен у обоих
            </p>
            <p className="text-[11px] text-[var(--text-3)] max-w-xs mx-auto">
              Можно договориться о свидании или совместной поездке
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {selectedDayTimelineItems.map((item, idx) => {
              if (item.type === 'gap') {
                return (
                  <div
                    key={`gap-w-${idx}`}
                    className="p-2.5 rounded-lg bg-[var(--sage-tint)] border border-[var(--sage-border)] flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2 text-[var(--sage-text)] font-semibold">
                      <Coffee className="w-3.5 h-3.5" />
                      <span>
                        Окно: {item.gap.startTime} – {item.gap.endTime}
                      </span>
                    </div>
                    <span className="text-[10px] text-[var(--sage-text)]">
                      {formatDuration(item.gap.durationMinutes)}
                    </span>
                  </div>
                );
              }

              const ev = item.event;
              const isCreatedByMe = ev.creatorId === currentPartnerId;
              const isMasked = ev.isPrivate && !isCreatedByMe;

              return (
                <div
                  key={ev.id}
                  className="p-2.5 rounded-lg bg-[var(--stone-tint)] border border-[var(--stone-border)] flex items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-semibold text-[var(--accent)] tabular-nums shrink-0">
                      {ev.startTime}
                    </span>
                    <span className="text-[var(--text)] font-medium line-clamp-1">
                      {isMasked ? 'Занято (личное)' : ev.title}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <span className="text-[10px] font-semibold text-[var(--text-3)]">
                      {isCreatedByMe ? myEmoji : partnerEmoji}
                    </span>
                    {isCreatedByMe && (
                      <button
                        type="button"
                        onClick={() => onDeleteEvent(ev.id)}
                        className="text-[var(--text-3)] hover:text-[var(--accent)] p-1 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
