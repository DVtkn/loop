import React from 'react';
import {
  Heart,
  Sparkles,
  Flame,
  Coffee,
  Leaf,
  Sun,
  Moon,
  BatteryLow,
  Target,
  Shield,
  ShieldCheck,
  Trophy,
  Award,
  Crown,
  Utensils,
  Wine,
  Trees,
  Footprints,
  Film,
  Compass,
  Zap,
  Smile,
  Activity,
  Gift,
  Bot,
  MessageCircle,
  Clock,
  Calendar,
  CheckCircle2,
  Lock,
  Lightbulb,
  PartyPopper,
  Bookmark,
  Users,
  User,
  HeartHandshake,
  Star,
  Layers,
  TrendingUp,
  MapPin,
} from 'lucide-react';

export const ICON_NAME_MAP: Record<string, React.ElementType> = {
  Heart,
  Sparkles,
  Flame,
  Coffee,
  Leaf,
  Sun,
  Moon,
  BatteryLow,
  Target,
  Shield,
  ShieldCheck,
  Trophy,
  Award,
  Crown,
  Utensils,
  Wine,
  Trees,
  Footprints,
  Film,
  Compass,
  Zap,
  Smile,
  Activity,
  Gift,
  Bot,
  MessageCircle,
  Clock,
  Calendar,
  CheckCircle2,
  Lock,
  Lightbulb,
  PartyPopper,
  Bookmark,
  Users,
  User,
  HeartHandshake,
  Star,
  Layers,
  TrendingUp,
  MapPin,
};

export type IconColorTheme =
  | 'rose'
  | 'coral'
  | 'amber'
  | 'gold'
  | 'emerald'
  | 'teal'
  | 'cyan'
  | 'blue'
  | 'indigo'
  | 'purple'
  | 'fuchsia'
  | 'slate';

export const COLOR_CLASSES: Record<
  IconColorTheme,
  { bg: string; text: string; ring: string; solid: string; from: string; to: string }
> = {
  rose: {
    from: 'var(--accent)',
    to: 'var(--accent)',
    solid: 'var(--accent)',
    bg: 'bg-[var(--surface-blush)]',
    text: 'text-[var(--accent)]',
    ring: 'border-[var(--surface-blush-border)]',
  },
  coral: {
    from: 'var(--coral)',
    to: 'var(--coral)',
    solid: 'var(--coral)',
    bg: 'bg-[var(--surface-blush)]',
    text: 'text-[var(--coral)]',
    ring: 'border-[var(--surface-blush-border)]',
  },
  amber: {
    from: 'var(--taupe)',
    to: 'var(--taupe)',
    solid: 'var(--taupe)',
    bg: 'bg-[var(--taupe-tint)]',
    text: 'text-[var(--taupe)]',
    ring: 'border-[var(--taupe-border)]',
  },
  gold: {
    from: 'var(--taupe)',
    to: 'var(--taupe)',
    solid: 'var(--taupe)',
    bg: 'bg-[var(--taupe-tint)]',
    text: 'text-[var(--taupe)]',
    ring: 'border-[var(--taupe-border)]',
  },
  emerald: {
    from: 'var(--sage)',
    to: 'var(--sage)',
    solid: 'var(--sage)',
    bg: 'bg-[var(--sage-tint)]',
    text: 'text-[var(--sage-text)]',
    ring: 'border-[var(--sage-border)]',
  },
  teal: {
    from: 'var(--sage)',
    to: 'var(--sage)',
    solid: 'var(--sage)',
    bg: 'bg-[var(--sage-tint)]',
    text: 'text-[var(--sage-text)]',
    ring: 'border-[var(--sage-border)]',
  },
  cyan: {
    from: 'var(--stone)',
    to: 'var(--stone)',
    solid: 'var(--stone)',
    bg: 'bg-[var(--stone-tint)]',
    text: 'text-[var(--stone)]',
    ring: 'border-[var(--stone-border)]',
  },
  blue: {
    from: 'var(--stone)',
    to: 'var(--stone)',
    solid: 'var(--stone)',
    bg: 'bg-[var(--stone-tint)]',
    text: 'text-[var(--stone)]',
    ring: 'border-[var(--stone-border)]',
  },
  indigo: {
    from: 'var(--burgundy)',
    to: 'var(--burgundy)',
    solid: 'var(--burgundy)',
    bg: 'bg-[var(--burgundy-tint)]',
    text: 'text-[var(--burgundy)] dark:text-[var(--coral)]',
    ring: 'border-[var(--burgundy-border)]',
  },
  purple: {
    from: 'var(--burgundy)',
    to: 'var(--burgundy)',
    solid: 'var(--burgundy)',
    bg: 'bg-[var(--burgundy-tint)]',
    text: 'text-[var(--burgundy)] dark:text-[var(--coral)]',
    ring: 'border-[var(--burgundy-border)]',
  },
  fuchsia: {
    from: 'var(--coral)',
    to: 'var(--coral)',
    solid: 'var(--coral)',
    bg: 'bg-[var(--surface-blush)]',
    text: 'text-[var(--accent)]',
    ring: 'border-[var(--surface-blush-border)]',
  },
  slate: {
    from: 'var(--stone)',
    to: 'var(--stone)',
    solid: 'var(--stone)',
    bg: 'bg-[var(--stone-tint)]',
    text: 'text-[var(--stone)]',
    ring: 'border-[var(--stone-border)]',
  },
};

export interface MoodMeta {
  key: string;
  label: string;
  color: IconColorTheme;
  icon: React.ElementType;
}

export const MOOD_PRESETS: MoodMeta[] = [
  { key: 'calm', label: 'Спокойствие', color: 'emerald', icon: Leaf },
  { key: 'inspire', label: 'Вдохновение', color: 'indigo', icon: Sparkles },
  { key: 'tender', label: 'Нежность', color: 'rose', icon: Heart },
  { key: 'cozy', label: 'Уют', color: 'amber', icon: Coffee },
  { key: 'tired', label: 'Усталость', color: 'slate', icon: BatteryLow },
  { key: 'energy', label: 'Энергия', color: 'coral', icon: Flame },
  { key: 'romance', label: 'Романтика', color: 'fuchsia', icon: HeartHandshake },
  { key: 'focus', label: 'Мотивация', color: 'blue', icon: Target },
];

export function getMoodMeta(keyOrEmojiOrLabel?: string): MoodMeta {
  if (!keyOrEmojiOrLabel) return MOOD_PRESETS[0];
  const s = keyOrEmojiOrLabel.toLowerCase();

  if (s.includes('calm') || s.includes('спокой') || s.includes('🌿') || s.includes('тиш') || s.includes('мир')) {
    return MOOD_PRESETS[0];
  }
  if (s.includes('inspire') || s.includes('вдохнов') || s.includes('предвкуш') || s.includes('ожидан') || s.includes('✨') || s.includes('творч')) {
    return MOOD_PRESETS[1];
  }
  if (s.includes('tender') || s.includes('нежн') || s.includes('💕') || s.includes('люб')) {
    return MOOD_PRESETS[2];
  }
  if (s.includes('cozy') || s.includes('уют') || s.includes('☕') || s.includes('тепл') || s.includes('дом')) {
    return MOOD_PRESETS[3];
  }
  if (s.includes('tired') || s.includes('устал') || s.includes('🔋') || s.includes('сон') || s.includes('отдых')) {
    return MOOD_PRESETS[4];
  }
  if (s.includes('energy') || s.includes('энерг') || s.includes('радост') || s.includes('счаст') || s.includes('весел') || s.includes('🔥') || s.includes('драйв') || s.includes('огонь')) {
    return MOOD_PRESETS[5];
  }
  if (s.includes('romance') || s.includes('романт') || s.includes('🥰') || s.includes('страст')) {
    return MOOD_PRESETS[6];
  }
  if (s.includes('focus') || s.includes('мотив') || s.includes('🎯') || s.includes('цель') || s.includes('план')) {
    return MOOD_PRESETS[7];
  }

  return MOOD_PRESETS[0];
}

export interface LoveTapMeta {
  type: 'thinking' | 'miss' | 'support' | 'proud' | 'grateful' | 'talk';
  label: string;
  color: IconColorTheme;
  icon: React.ElementType;
}

export const LOVE_TAP_PRESETS: LoveTapMeta[] = [
  { type: 'thinking', label: 'Думаю', color: 'amber', icon: Lightbulb },
  { type: 'miss', label: 'Скучаю', color: 'blue', icon: Clock },
  { type: 'support', label: 'Поддержка', color: 'rose', icon: HeartHandshake },
  { type: 'proud', label: 'Горжусь', color: 'indigo', icon: Award },
  { type: 'grateful', label: 'Ценю', color: 'emerald', icon: Heart },
  { type: 'talk', label: 'Поговорить', color: 'purple', icon: MessageCircle },
];

export function getLoveTapMeta(typeOrEmoji: string): LoveTapMeta {
  const found = LOVE_TAP_PRESETS.find((t) => t.type === typeOrEmoji);
  if (found) return found;
  const s = (typeOrEmoji || '').toLowerCase();
  if (s.includes('think') || s.includes('дум')) return LOVE_TAP_PRESETS[0];
  if (s.includes('miss') || s.includes('скуч')) return LOVE_TAP_PRESETS[1];
  if (s.includes('support') || s.includes('подд')) return LOVE_TAP_PRESETS[2];
  if (s.includes('proud') || s.includes('горж')) return LOVE_TAP_PRESETS[3];
  if (s.includes('grate') || s.includes('цен') || s.includes('благ')) return LOVE_TAP_PRESETS[4];
  if (s.includes('talk') || s.includes('говор')) return LOVE_TAP_PRESETS[5];
  return LOVE_TAP_PRESETS[0];
}

export interface DateCategoryMeta {
  id: string;
  label: string;
  color: IconColorTheme;
  icon: React.ElementType;
}

export const DATE_CATEGORIES: DateCategoryMeta[] = [
  { id: 'restaurant', label: 'Ресторан', color: 'rose', icon: Utensils },
  { id: 'cafe', label: 'Кофейня', color: 'amber', icon: Coffee },
  { id: 'park', label: 'Парк / Прогулка', color: 'emerald', icon: Trees },
  { id: 'cinema', label: 'Кино / Театр', color: 'purple', icon: Film },
  { id: 'outdoor', label: 'Крыша / Панорама', color: 'blue', icon: Compass },
  { id: 'spa', label: 'СПА / Релакс', color: 'teal', icon: Sparkles },
  { id: 'other', label: 'Особенное', color: 'indigo', icon: Star },
];

export function getDateCategoryMeta(id?: string): DateCategoryMeta {
  const found = DATE_CATEGORIES.find((c) => c.id === id);
  return found || DATE_CATEGORIES[0];
}

export interface AvatarProfileMeta {
  id: string;
  label: string;
  color: IconColorTheme;
  icon: React.ElementType;
}

export const AVATAR_PROFILES: AvatarProfileMeta[] = [
  { id: 'heart', label: 'Сердце', color: 'rose', icon: Heart },
  { id: 'sparkles', label: 'Сияние', color: 'gold', icon: Sparkles },
  { id: 'leaf', label: 'Гармония', color: 'emerald', icon: Leaf },
  { id: 'flame', label: 'Огонь', color: 'coral', icon: Flame },
  { id: 'star', label: 'Звезда', color: 'indigo', icon: Star },
  { id: 'crown', label: 'Лидер', color: 'amber', icon: Crown },
  { id: 'sun', label: 'Солнце', color: 'gold', icon: Sun },
  { id: 'moon', label: 'Луна', color: 'purple', icon: Moon },
  { id: 'compass', label: 'Искатель', color: 'blue', icon: Compass },
  { id: 'shield', label: 'Опора', color: 'teal', icon: ShieldCheck },
];

export function getAvatarProfileMeta(avatarIdOrEmoji?: string): AvatarProfileMeta {
  if (!avatarIdOrEmoji) return AVATAR_PROFILES[0];
  const found = AVATAR_PROFILES.find((a) => a.id === avatarIdOrEmoji);
  if (found) return found;

  const s = avatarIdOrEmoji.toLowerCase();
  if (s.includes('🌿') || s.includes('leaf')) return AVATAR_PROFILES[2];
  if (s.includes('✨') || s.includes('spark')) return AVATAR_PROFILES[1];
  if (s.includes('🦊') || s.includes('flame') || s.includes('🔥')) return AVATAR_PROFILES[3];
  if (s.includes('🦁') || s.includes('sun') || s.includes('☀️')) return AVATAR_PROFILES[6];
  if (s.includes('🌸') || s.includes('heart') || s.includes('❤️') || s.includes('💕')) return AVATAR_PROFILES[0];
  if (s.includes('👑') || s.includes('crown')) return AVATAR_PROFILES[5];
  if (s.includes('💫') || s.includes('star')) return AVATAR_PROFILES[4];
  if (s.includes('🐱') || s.includes('moon') || s.includes('🌙')) return AVATAR_PROFILES[7];
  if (s.includes('☕') || s.includes('coffee')) return AVATAR_PROFILES[8];

  return AVATAR_PROFILES[0];
}
