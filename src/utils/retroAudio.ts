/**
 * @file: src/utils/retroAudio.ts
 * @description: Звуковой ретро-синтезатор для аркадного игрового режима (Web Audio API).
 * @responsibilities:
 *  - Генерация 8-битных звуковых эффектов (монетка, лазер, поглаживание, клик, победа)
 *  - Безопасная инициализация AudioContext без блокировки UI и без внешних MP3-файлов
 *  - Синхронизация с тактильной отдачей haptics
 */

let audioCtx: AudioContext | null = null;

const getAudioContext = (): AudioContext | null => {
  if (typeof window === 'undefined') return null;
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch {
    return null;
  }
};

let isMuted = false;

export const isRetroSoundMuted = (): boolean => isMuted;

export const toggleRetroSoundMute = (): boolean => {
  isMuted = !isMuted;
  return isMuted;
};

export type RetroSoundType = 'coin' | 'laser' | 'hug' | 'feed' | 'click' | 'powerup' | 'rest' | 'd20_roll' | 'fanfare';

/**
 * Проигрывает короткий 8-битный звуковой эффект через синтезатор Web Audio API
 */
export const playRetroSound = (type: RetroSoundType): void => {
  if (isMuted) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;

    switch (type) {
      case 'fanfare':
      case 'powerup': {
        // Фанфары победы / комбо
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(261.63, now); // C4
        osc.frequency.setValueAtTime(329.63, now + 0.08); // E4
        osc.frequency.setValueAtTime(392.0, now + 0.16); // G4
        osc.frequency.setValueAtTime(523.25, now + 0.24); // C5
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
        osc.start(now);
        osc.stop(now + 0.5);
        break;
      }
      case 'coin': {
        // Яркий двухтональный звон монетки (Mario style)
        osc.type = 'square';
        osc.frequency.setValueAtTime(987.77, now); // B5
        osc.frequency.setValueAtTime(1318.51, now + 0.08); // E6
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.start(now);
        osc.stop(now + 0.35);
        break;
      }
      case 'laser': {
        // Нисходящий аркадный лазер
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.15);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.15);
        break;
      }
      case 'hug': {
        // Мягкий гармоничный аккорд объятий (синусоида)
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(440, now); // A4
        osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.12); // E5
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.22); // A5
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.start(now);
        osc.stop(now + 0.35);
        break;
      }
      case 'feed': {
        // Весёлый перелив «кушанья»
        osc.type = 'sine';
        osc.frequency.setValueAtTime(329.63, now); // E4
        osc.frequency.setValueAtTime(493.88, now + 0.07); // B4
        osc.frequency.setValueAtTime(659.25, now + 0.14); // E5
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.25);
        break;
      }
      case 'rest': {
        // Нежная сонная колыбельная нота
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.exponentialRampToValueAtTime(261.63, now + 0.4);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
        osc.start(now);
        osc.stop(now + 0.4);
        break;
      }
      case 'd20_roll': {
        // Звук катящегося кубика D20
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(300 + Math.random() * 200, now);
        osc.frequency.exponentialRampToValueAtTime(150, now + 0.08);
        gain.gain.setValueAtTime(0.07, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.08);
        break;
      }
      case 'click':
      default: {
        // Короткий тактильный щелчок D-Pad / кнопки
        osc.type = 'square';
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.exponentialRampToValueAtTime(80, now + 0.03);
        gain.gain.setValueAtTime(0.04, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
        osc.start(now);
        osc.stop(now + 0.03);
        break;
      }
    }
  } catch {
    // Звук опционален, игнорируем любые ошибки браузера
  }
};
