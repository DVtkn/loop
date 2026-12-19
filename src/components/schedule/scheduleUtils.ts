import React from 'react';
import {
  Briefcase,
  Dumbbell,
  BookOpen,
  Heart,
  Home,
  Shield,
  Users,
  Sparkles,
} from 'lucide-react';
import { ScheduleEvent, PlanCategory } from '../../types.ts';

export interface FreeGap {
  startTime: string;
  endTime: string;
  durationMinutes: number;
}

export const CATEGORY_CONFIG: Record<
  PlanCategory,
  { label: string; icon: React.ComponentType<{ className?: string }>; bgClass: string; textClass: string }
> = {
  work: {
    label: 'Работа',
    icon: Briefcase,
    bgClass: 'bg-[var(--stone-tint)] border border-[var(--stone-border)]',
    textClass: 'text-[var(--stone)]',
  },
  fitness: {
    label: 'Спорт / Фитнес',
    icon: Dumbbell,
    bgClass: 'bg-[var(--sage-tint)] border border-[var(--sage-border)]',
    textClass: 'text-[var(--sage-text)]',
  },
  study: {
    label: 'Учёба',
    icon: BookOpen,
    bgClass: 'bg-[var(--burgundy-tint)] border border-[var(--burgundy-border)]',
    textClass: 'text-[var(--burgundy)] dark:text-[var(--coral)]',
  },
  date: {
    label: 'Свидание',
    icon: Heart,
    bgClass: 'bg-[var(--surface-blush)] border border-[var(--surface-blush-border)]',
    textClass: 'text-[var(--accent)]',
  },
  chores: {
    label: 'Быт / Дела',
    icon: Home,
    bgClass: 'bg-[var(--taupe-tint)] border border-[var(--taupe-border)]',
    textClass: 'text-[var(--taupe)]',
  },
  personal: {
    label: 'Личное',
    icon: Shield,
    bgClass: 'bg-[var(--taupe-tint)] border border-[var(--taupe-border)]',
    textClass: 'text-[var(--taupe)]',
  },
  meeting: {
    label: 'Встреча',
    icon: Users,
    bgClass: 'bg-[var(--sage-tint)] border border-[var(--sage-border)]',
    textClass: 'text-[var(--sage-text)]',
  },
  other: {
    label: 'Другое',
    icon: Sparkles,
    bgClass: 'bg-[var(--stone-tint)] border border-[var(--stone-border)]',
    textClass: 'text-[var(--stone)]',
  },
};

export function timeToMinutes(t: string): number {
  if (!t) return 0;
  const parts = t.split(':').map(Number);
  return (parts[0] || 0) * 60 + (parts[1] || 0);
}

export function minutesToTime(m: number): string {
  const h = Math.floor(m / 60);
  const mins = m % 60;
  return `${String(h).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} мин`;
  if (m === 0) return `${h} ч`;
  return `${h} ч ${m} мин`;
}

export function computeFreeGaps(events: ScheduleEvent[], dayStart = '09:00', dayEnd = '22:00'): FreeGap[] {
  const startMin = timeToMinutes(dayStart);
  const endMin = timeToMinutes(dayEnd);

  const busyIntervals: { start: number; end: number }[] = [];
  for (const ev of events) {
    if (ev.deleted) continue;
    const s = timeToMinutes(ev.startTime);
    const e = ev.endTime ? timeToMinutes(ev.endTime) : s + 60;
    if (e > startMin && s < endMin) {
      busyIntervals.push({
        start: Math.max(startMin, s),
        end: Math.min(endMin, e),
      });
    }
  }

  busyIntervals.sort((a, b) => a.start - b.start);
  const merged: { start: number; end: number }[] = [];
  for (const interval of busyIntervals) {
    if (merged.length === 0) {
      merged.push({ ...interval });
    } else {
      const prev = merged[merged.length - 1];
      if (interval.start <= prev.end) {
        prev.end = Math.max(prev.end, interval.end);
      } else {
        merged.push({ ...interval });
      }
    }
  }

  const gaps: FreeGap[] = [];
  let pointer = startMin;
  for (const b of merged) {
    if (b.start - pointer >= 30) {
      gaps.push({
        startTime: minutesToTime(pointer),
        endTime: minutesToTime(b.start),
        durationMinutes: b.start - pointer,
      });
    }
    pointer = Math.max(pointer, b.end);
  }

  if (endMin - pointer >= 30) {
    gaps.push({
      startTime: minutesToTime(pointer),
      endTime: minutesToTime(endMin),
      durationMinutes: endMin - pointer,
    });
  }

  return gaps;
}
