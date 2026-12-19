import React, { useState, useEffect, useRef, useContext } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Gamepad2, Plus, Sparkles, Utensils, Smile, Moon, Bath } from 'lucide-react';
import { getPetStateApi, performPetActionApi } from '../api/pet.api.ts';
import { CouplePetState, PetActionType, PetSpecies } from '../types.ts';
import { LoopConsole } from './LoopConsole.tsx';
import { PetAvatarLiving } from './pet/PetAvatarLiving.tsx';
import { triggerHaptic } from '../utils/haptics.ts';
import { play8BitAudio } from '../utils/audio8Bit.ts';
import { dispatchInAppNotification } from '../utils/pushManager.ts';
import { safeGetStorage, safeSetStorage, getUserStorageKey } from '../utils/safeStorage.ts';
import { CoupleContext } from '../context/CoupleContext.tsx';
import {
  PET_SPECIES_DETAILS,
  STATE_PET_QUOTES,
  getPetVisualStatus,
  PetVisualStatus,
} from '../data/petData.ts';

interface PetCardProps {
  isPaired: boolean;
}

function getToken(): string | null {
  try {
    const token = safeGetStorage<string | null>('loop_auth_token', null);
    return token && token.trim() ? token.trim() : null;
  } catch {
    return null;
  }
}

function getStatColor(value: number): string {
  if (value >= 70) return 'bg-[var(--sage)]';
  if (value >= 40) return 'bg-[var(--taupe)]';
  return 'bg-[var(--accent)]';
}

export const PetCard: React.FC<PetCardProps> = ({ isPaired }) => {
  const coupleCtx = useContext(CoupleContext);
  const addCoupleXP = coupleCtx?.addCoupleXP;
  const activeLogin = coupleCtx?.currentUser?.login;
  const petStorageKey = getUserStorageKey('loop_local_pet', activeLogin);
  const token = getToken();
  const [petState, setPetState] = useState<CouplePetState | null>(() => {
    return safeGetStorage<CouplePetState | null>(petStorageKey, null);
  });
  const [showConsole, setShowConsole] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [needsAuth, setNeedsAuth] = useState(false);
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [isBouncing, setIsBouncing] = useState(false);
  const [quickActionLoading, setQuickActionLoading] = useState(false);
  const [floatingHeart, setFloatingHeart] = useState<{ id: number; text: string } | null>(null);

  const loadPetState = async () => {
    const cachedLocal = safeGetStorage<CouplePetState | null>(petStorageKey, null);
    if (cachedLocal && cachedLocal.isOnboardingCompleted) {
      setPetState(cachedLocal);
    } else {
      setPetState(null);
    }

    if (!token) {
      if (!cachedLocal || !cachedLocal.isOnboardingCompleted) {
        setNeedsAuth(true);
      }
      setError(null);
      return;
    }
    try {
      setLoading(true);
      setError(null);
      setNeedsAuth(false);
      const state = await getPetStateApi(token);
      const actualState = (state as any)?.state || state;
      if (actualState && actualState.isOnboardingCompleted) {
        setPetState(actualState);
        safeSetStorage(petStorageKey, actualState);
      } else if (cachedLocal && cachedLocal.isOnboardingCompleted) {
        setPetState(cachedLocal);
      } else {
        setPetState(null);
      }
    } catch (e: any) {
      const msg = e.message || 'Ошибка загрузки питомца';
      if (cachedLocal && cachedLocal.isOnboardingCompleted) {
        setPetState(cachedLocal);
        setError(null);
      } else if (msg.includes('Сессия истекла') || msg.includes('401') || msg.includes('токен недействителен')) {
        setNeedsAuth(true);
        setError(null);
      } else if (msg.includes('не состоите в паре') || msg.includes('403')) {
        setError(null);
        setPetState(null);
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleOpenConsole = () => {
    triggerHaptic('light');
    play8BitAudio('boot');
    setShowConsole(true);
  };

  // Quick care actions directly from dashboard
  const handleQuickAction = async (action: PetActionType, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!token || quickActionLoading || !petState) return;

    try {
      setQuickActionLoading(true);
      triggerHaptic('medium');
      if (action === 'feed') play8BitAudio('feed');
      else if (action === 'play') play8BitAudio('play');
      else if (action === 'wash') play8BitAudio('wash');
      else if (action === 'sleep') play8BitAudio('sleep');
      else play8BitAudio('purr');

      setIsBouncing(true);
      setTimeout(() => setIsBouncing(false), 600);

      const res = await performPetActionApi(action, token);
      if (res.state) {
        setPetState(res.state);
        safeSetStorage(petStorageKey, res.state);
      }

      const xpPoints = action === 'play' ? 20 : action === 'sleep' ? 25 : action === 'feed' || action === 'wash' ? 15 : 10;
      const actionLabel =
        action === 'feed'
          ? 'Покормили питомца'
          : action === 'play'
          ? 'Поиграли с питомцем'
          : action === 'wash'
          ? 'Покупали питомца'
          : action === 'sleep'
          ? 'Уложили питомца спать'
          : 'Приласкали питомца';
      addCoupleXP?.(xpPoints, actionLabel, 'bonus');

      const rewardText =
        action === 'feed'
          ? '+15 XP 🍓'
          : action === 'play'
          ? '+20 XP ⚡'
          : action === 'wash'
          ? '+15 XP 🧼'
          : action === 'sleep'
          ? '+25 XP 💤'
          : '+10 XP ❤️';
      setFloatingHeart({ id: Date.now(), text: rewardText });
      setTimeout(() => setFloatingHeart(null), 1400);
    } catch (err: any) {
      console.error('Quick action failed:', err);
      setError(err?.message || 'Не удалось выполнить действие с питомцем');
      setTimeout(() => setError(null), 3500);
    } finally {
      setQuickActionLoading(false);
    }
  };

  const handleTapPet = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    triggerHaptic('selection');
    play8BitAudio(petState?.species === 'cat' ? 'purr' : 'play');
    setIsBouncing(true);
    setTimeout(() => setIsBouncing(false), 500);

    const species = petState?.species || 'dog';
    const isNight = new Date().getHours() >= 23 || new Date().getHours() < 7;
    const currentStatus = petState ? getPetVisualStatus(petState, isNight) : null;
    const pool = currentStatus
      ? STATE_PET_QUOTES[species]?.[currentStatus.stateType] || STATE_PET_QUOTES[species]?.happy || []
      : [];
    setQuoteIndex((prev) => (prev + 1) % Math.max(1, pool.length));

    setFloatingHeart({ id: Date.now(), text: '💖 мур!' });
    setTimeout(() => setFloatingHeart(null), 1200);
  };

  // Load on mount if paired or when active account changes + listen to SSE pet_updated
  useEffect(() => {
    const handlePetUpdated = () => {
      if (isPaired) loadPetState();
    };
    window.addEventListener('loop:pet_updated', handlePetUpdated);
    if (isPaired) {
      loadPetState();
    } else {
      setPetState(null);
      setNeedsAuth(false);
    }
    return () => {
      window.removeEventListener('loop:pet_updated', handlePetUpdated);
    };
  }, [isPaired, token, petStorageKey]);

  const careNotifiedRef = useRef<string | null>(null);

  // Daily notification check
  useEffect(() => {
    if (!petState || !petState.isOnboardingCompleted) return;
    const lowStat = (['hunger', 'joy', 'energy', 'cleanliness'] as const).some(
      (k) => petState[k] < 30
    );
    if (!lowStat) return;
    const day = new Date().toISOString().slice(0, 10);
    const key = `${petState.id}:${day}`;
    if (careNotifiedRef.current === key) return;
    careNotifiedRef.current = key;
    dispatchInAppNotification({
      title: `${petState.name} скучает 🐾`,
      body: 'Питомцу союза нужен уход — загляни в LOOP.exe',
      icon: 'pet',
    });
  }, [petState]);

  // Fallback state when not paired or needs auth
  if (!isPaired || needsAuth || !token) {
    return (
      <>
        <section
          onClick={handleOpenConsole}
          className="p-5 sm:p-6 rounded-[32px] bg-[var(--surface-solid)] border border-[var(--card-border)] shadow-[var(--card-shadow)] hover:shadow-[var(--card-shadow-hover)] flex flex-col gap-4 transition-all cursor-pointer group select-none relative overflow-hidden"
        >
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-14 h-14 rounded-2xl bg-[var(--taupe-tint)] border border-[var(--taupe-border)] flex items-center justify-center shrink-0 text-3xl group-hover:scale-105 transition-transform">
              🥚
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-base text-[var(--text)] leading-tight">
                  Питомец союза
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--surface-blush)] text-[var(--accent)] border border-[var(--accent)]/20">
                  Совместный друг
                </span>
              </div>
              <div className="text-xs text-[var(--text-2)] font-medium leading-relaxed">
                Вырастите общего щенка или котёнка: заботьтесь каждый день и копите совместные бонусы
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleOpenConsole();
            }}
            className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl bg-[var(--surface-blush)] hover:bg-[var(--accent)] text-[var(--accent)] hover:text-white text-xs sm:text-sm font-bold active:scale-98 transition-all shadow-xs border border-[var(--accent)]/20"
          >
            <Gamepad2 className="w-4 h-4" />
            <span>Выбрать и оживить питомца</span>
            <Plus className="w-3.5 h-3.5" />
          </button>
        </section>

        {showConsole && (
          <LoopConsole
            isOpen={showConsole}
            onClose={() => setShowConsole(false)}
            initialPetState={petState && petState.isOnboardingCompleted ? petState : undefined}
            onPetCreated={(newPet) => {
              const actual = (newPet as any)?.state || newPet;
              setPetState(actual);
              safeSetStorage(petStorageKey, actual);
            }}
            onPetUpdated={(updatedPet) => {
              const actual = (updatedPet as any)?.state || updatedPet;
              setPetState(actual);
              safeSetStorage(petStorageKey, actual);
            }}
          />
        )}
      </>
    );
  }

  const hasPet = petState !== null && petState.isOnboardingCompleted;
  const species = petState?.species || 'dog';
  const speciesMeta = PET_SPECIES_DETAILS[species];
  const isNight = new Date().getHours() >= 23 || new Date().getHours() < 7;
  const visualStatus = petState ? getPetVisualStatus(petState, isNight) : null;

  const currentSpeech =
    petState && visualStatus
      ? (quoteIndex > 0
          ? STATE_PET_QUOTES[species]?.[visualStatus.stateType]?.[
              quoteIndex % STATE_PET_QUOTES[species][visualStatus.stateType].length
            ]
          : visualStatus.speech) || visualStatus.speech
      : 'Тяв! Люблю вас! 💖';

  return (
    <>
      <section
        onClick={handleOpenConsole}
        className="p-5 sm:p-6 rounded-3xl bg-[var(--surface-solid)] border border-[var(--divider)] shadow-[var(--card-shadow)] hover:shadow-[var(--card-shadow-hover)] flex flex-col gap-4 transition-all cursor-pointer group select-none relative overflow-hidden"
      >
        {/* Top Header: Clean Title + Subtitle underneath, Rose-Coral LOOP.exe on right */}
        <div className="flex items-center justify-between gap-3 z-10">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[var(--surface-blush)] text-[var(--coral)] flex items-center justify-center shrink-0">
              <Heart className="w-4.5 h-4.5 fill-current" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="font-semibold text-base sm:text-[17px] text-[var(--text)] tracking-tight leading-tight truncate">
                {hasPet ? petState.name : 'Питомец пары'}
              </div>
              <div className="text-[12px] font-medium text-[var(--text-3)] tabular-nums mt-0.5 leading-none">
                Ур. {hasPet ? petState.level : 1} · {hasPet ? petState.experience : 0} XP
              </div>
            </div>
          </div>

          {hasPet && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleOpenConsole();
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-[var(--coral)] hover:bg-[var(--coral-hover)] px-3.5 py-2 rounded-full transition-colors active:scale-95 cursor-pointer shrink-0"
            >
              <Gamepad2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>LOOP.exe</span>
            </button>
          )}
        </div>

        {/* Living Pet Center Area */}
        {hasPet ? (
          <div className="flex flex-col items-center gap-4 my-0.5 z-10">
            {/* Pet Living Character in Cool Sage Room Stage (no white square behind dog) */}
            <div className="relative w-full flex flex-col items-center justify-center rounded-2xl bg-[var(--sage-tint)] border border-[var(--sage-border)] px-4 pt-3.5 pb-3 overflow-hidden">
              {/* Floating Heart / XP Reward Effect */}
              <AnimatePresence>
                {floatingHeart && (
                  <motion.div
                    key={floatingHeart.id}
                    initial={{ opacity: 0, y: 0, scale: 0.8 }}
                    animate={{ opacity: 1, y: -32, scale: 1.1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    className="absolute top-3 font-semibold text-xs px-2.5 py-1 rounded-full bg-[var(--accent)] text-white z-30 pointer-events-none whitespace-nowrap"
                  >
                    {floatingHeart.text}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Dynamic Speech Bubble */}
              <motion.div
                key={currentSpeech}
                initial={{ opacity: 0, scale: 0.94, y: 4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="mb-1.5 px-3 py-1 rounded-full bg-[var(--surface-solid)] text-[var(--text)] border border-[var(--sage-border)] text-xs font-medium max-w-[260px] text-center leading-snug"
              >
                {currentSpeech}
              </motion.div>

              {/* Cozy flat room rug + Living Pet */}
              <div className="relative flex flex-col items-center justify-center w-full">
                <div
                  aria-hidden="true"
                  className="absolute bottom-2 w-40 h-7 rounded-full bg-[var(--sage)]/15 border border-[var(--sage)]/20 pointer-events-none"
                />
                <PetAvatarLiving
                  pet={petState}
                  size="md"
                  isBouncing={isBouncing}
                  onTap={() => handleTapPet()}
                  showNeedBadge={false}
                  interactive={true}
                />
              </div>

              <div className="text-[11px] text-[var(--sage-text)]/75 font-medium mt-1">
                Нажми, чтобы погладить
              </div>
            </div>

            {/* Stats (2x2 clean 2-row bars) & Care Actions (2x2 flat pastel tints) */}
            <div className="w-full space-y-3">
              <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 px-1">
                <StatBar label="Сытость" value={petState.hunger} color="bg-[var(--coral)]" />
                <StatBar label="Радость" value={petState.joy} color="bg-[var(--sage)]" />
                <StatBar label="Энергия" value={petState.energy} color="bg-[var(--stone)]" />
                <StatBar label="Чистота" value={petState.cleanliness} color="bg-[var(--sage)]" />
              </div>

              {/* Clean 2x2 Flat Editorial Action Grid */}
              <div className="grid grid-cols-2 gap-2">
                {/* 1. Feed — Rose Blush */}
                <button
                  type="button"
                  onClick={(e) => handleQuickAction('feed', e)}
                  disabled={quickActionLoading}
                  className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer border active:scale-[0.97] ${
                    visualStatus?.primaryAction === 'feed'
                      ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                      : 'bg-[var(--surface-blush)] hover:opacity-90 text-[var(--text)] border-[var(--surface-blush-border)]'
                  }`}
                  title="Покормить питомца (+15 XP)"
                >
                  <span className="flex items-center gap-1.5 min-w-0">
                    <Utensils className={`w-3.5 h-3.5 shrink-0 ${visualStatus?.primaryAction === 'feed' ? 'text-white' : 'text-[var(--accent)]'}`} />
                    <span className="truncate">Кормить</span>
                  </span>
                  <span className={`text-[11px] font-semibold tabular-nums shrink-0 ${visualStatus?.primaryAction === 'feed' ? 'text-white/90' : 'text-[var(--accent)]'}`}>+15</span>
                </button>

                {/* 2. Play — Rose-Taupe */}
                <button
                  type="button"
                  onClick={(e) => handleQuickAction('play', e)}
                  disabled={quickActionLoading}
                  className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer border active:scale-[0.97] ${
                    visualStatus?.primaryAction === 'play'
                      ? 'bg-[var(--burgundy)] text-white border-[var(--burgundy)]'
                      : 'bg-[var(--taupe-tint)] hover:opacity-90 text-[var(--text)] border-[var(--taupe-border)]'
                  }`}
                  title="Поиграть с питомцем (+20 XP)"
                >
                  <span className="flex items-center gap-1.5 min-w-0">
                    <Smile className={`w-3.5 h-3.5 shrink-0 ${visualStatus?.primaryAction === 'play' ? 'text-white' : 'text-[var(--taupe)]'}`} />
                    <span className="truncate">Играть</span>
                  </span>
                  <span className={`text-[11px] font-semibold tabular-nums shrink-0 ${visualStatus?.primaryAction === 'play' ? 'text-white/90' : 'text-[var(--taupe)]'}`}>+20</span>
                </button>

                {/* 3. Wash — Cool Sage */}
                <button
                  type="button"
                  onClick={(e) => handleQuickAction('wash', e)}
                  disabled={quickActionLoading}
                  className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer border active:scale-[0.97] ${
                    visualStatus?.primaryAction === 'wash'
                      ? 'bg-[var(--sage)] text-white border-[var(--sage)]'
                      : 'bg-[var(--sage-tint)] hover:opacity-90 text-[var(--text)] border-[var(--sage-border)]'
                  }`}
                  title="Помыть питомца (+15 XP)"
                >
                  <span className="flex items-center gap-1.5 min-w-0">
                    <Bath className={`w-3.5 h-3.5 shrink-0 ${visualStatus?.primaryAction === 'wash' ? 'text-white' : 'text-[var(--sage)]'}`} />
                    <span className="truncate">Помыть</span>
                  </span>
                  <span className={`text-[11px] font-semibold tabular-nums shrink-0 ${visualStatus?.primaryAction === 'wash' ? 'text-white/90' : 'text-[var(--sage-text)]'}`}>+15</span>
                </button>

                {/* 4. Sleep — Cool Stone */}
                <button
                  type="button"
                  onClick={(e) => handleQuickAction('sleep', e)}
                  disabled={quickActionLoading}
                  className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer border active:scale-[0.97] ${
                    visualStatus?.primaryAction === 'sleep'
                      ? 'bg-[var(--stone)] text-white border-[var(--stone)]'
                      : 'bg-[var(--stone-tint)] hover:opacity-90 text-[var(--text)] border-[var(--stone-border)]'
                  }`}
                  title="Уложить спать (+25 XP)"
                >
                  <span className="flex items-center gap-1.5 min-w-0">
                    <Moon className={`w-3.5 h-3.5 shrink-0 ${visualStatus?.primaryAction === 'sleep' ? 'text-white' : 'text-[var(--stone)]'}`} />
                    <span className="truncate">Спать</span>
                  </span>
                  <span className={`text-[11px] font-semibold tabular-nums shrink-0 ${visualStatus?.primaryAction === 'sleep' ? 'text-white/90' : 'text-[var(--stone)]'}`}>+25</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Empty Onboarding State */
          <div className="flex items-center gap-3.5 my-1 z-10">
            <div className="w-14 h-14 rounded-2xl bg-[var(--surface-blush)] border border-[var(--surface-blush-border)] flex items-center justify-center text-3xl shrink-0">
              🐾
            </div>
            <div className="space-y-1 min-w-0 flex-1">
              <h3 className="font-semibold text-base text-[var(--text)] leading-tight">Общий питомец пары</h3>
              <p className="text-xs text-[var(--text-2)] font-medium leading-relaxed">
                Выберите щенка или котёнка, придумайте имя и заботьтесь вместе каждый день
              </p>
            </div>
          </div>
        )}

        {/* Action Button */}
        <div className="pt-2 border-t border-[var(--divider)] flex items-center justify-between text-xs text-[var(--text-2)] z-10">
          <span className="font-medium flex items-center gap-1.5 text-[var(--text-3)]">
            <Sparkles className="w-3.5 h-3.5 text-[var(--coral)]" />
            <span>Совместный друг союза</span>
          </span>

          <span className="text-[var(--accent)] font-semibold group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5">
            <span>{hasPet ? 'Комната питомца' : 'Выбрать малыша'}</span>
            <span>→</span>
          </span>
        </div>
      </section>

      {/* Retro Loop Console Modal */}
      {showConsole && (
        <LoopConsole
          isOpen={showConsole}
          onClose={() => setShowConsole(false)}
          initialPetState={petState && petState.isOnboardingCompleted ? petState : undefined}
          onPetCreated={(newPet) => {
            const actual = (newPet as any)?.state || newPet;
            setPetState(actual);
            safeSetStorage(petStorageKey, actual);
          }}
          onPetUpdated={(updatedPet) => {
            const actual = (updatedPet as any)?.state || updatedPet;
            setPetState(actual);
            safeSetStorage(petStorageKey, actual);
          }}
        />
      )}
    </>
  );
};

function StatBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium text-[var(--text-2)]">{label}</span>
        <span className="text-[11px] font-semibold text-[var(--text)] tabular-nums">{value}%</span>
      </div>
      <div className="w-full h-1.5 bg-[var(--stone-tint)] rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${color}`}
          style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        />
      </div>
    </div>
  );
}