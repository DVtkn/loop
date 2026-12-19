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
  if (value >= 70) return 'bg-emerald-500';
  if (value >= 40) return 'bg-amber-500';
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
            <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0 text-3xl shadow-xs group-hover:scale-105 transition-transform">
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
        {/* Top Header */}
        <div className="flex items-center justify-between z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[var(--surface-blush)] text-[var(--accent)] flex items-center justify-center shrink-0">
              <Heart className="w-4.5 h-4.5 fill-current" aria-hidden="true" />
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-base sm:text-lg text-[var(--text)] tracking-tight">
                {hasPet ? petState.name : 'Питомец пары'}
              </span>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[var(--surface-blush)] text-[var(--accent)]">
                Ур. {hasPet ? petState.level : 1}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1 bg-amber-500/12 px-2.5 py-1 rounded-full">
              <Sparkles className="w-3 h-3" aria-hidden="true" />
              <span>{hasPet ? petState.experience : 0} XP</span>
            </span>
            {hasPet && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenConsole();
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-[var(--accent)] hover:bg-[var(--accent-hover)] px-3 py-1.5 rounded-full transition-colors active:scale-95 cursor-pointer"
              >
                <Gamepad2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>LOOP.exe</span>
              </button>
            )}
          </div>
        </div>

        {/* Living Pet Center Area */}
        {hasPet ? (
          <div className="flex flex-col items-center gap-4 my-1 z-10">
            {/* Pet Living Character in signature mint LCD stage */}
            <div className="relative w-full flex flex-col items-center justify-center rounded-2xl bg-[#EEF8E8] dark:bg-[#131F18] border border-[#16192E]/15 dark:border-emerald-400/20 px-4 pt-3 pb-2.5 overflow-hidden">
              {/* Floating Heart / XP Reward Effect */}
              <AnimatePresence>
                {floatingHeart && (
                  <motion.div
                    key={floatingHeart.id}
                    initial={{ opacity: 0, y: 0, scale: 0.8 }}
                    animate={{ opacity: 1, y: -32, scale: 1.1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    className="absolute top-3 font-bold text-xs px-2.5 py-1 rounded-full bg-[var(--accent)] text-white shadow-md z-30 pointer-events-none whitespace-nowrap"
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
                className="mb-1.5 px-3 py-1 rounded-full bg-white dark:bg-[#1C1C22] text-[#111113] dark:text-[#FAFAFA] border border-[#16192E]/15 dark:border-white/15 shadow-2xs text-xs font-semibold max-w-[260px] text-center leading-snug"
              >
                {currentSpeech}
              </motion.div>

              {/* Master Living Pet Avatar Component */}
              <PetAvatarLiving
                pet={petState}
                size="md"
                isBouncing={isBouncing}
                onTap={() => handleTapPet()}
                showNeedBadge={true}
                interactive={true}
              />

              <div className="text-[11px] text-[#16192E]/60 dark:text-emerald-200/70 font-medium mt-1">
                Нажми, чтобы погладить
              </div>
            </div>

            {/* Stats (2x2 clean grid) & Care Actions (2x2 non-overlapping grid) */}
            <div className="w-full space-y-3">
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 bg-[var(--surface-2)]/70 p-3 rounded-2xl border border-[var(--divider)]">
                <StatBar label="Сытость" value={petState.hunger} color={getStatColor(petState.hunger)} />
                <StatBar label="Радость" value={petState.joy} color={getStatColor(petState.joy)} />
                <StatBar label="Энергия" value={petState.energy} color={getStatColor(petState.energy)} />
                <StatBar label="Чистота" value={petState.cleanliness} color={getStatColor(petState.cleanliness)} />
              </div>

              {/* Clean 2x2 Care Action Grid — zero overlap on any viewport */}
              <div className="grid grid-cols-2 gap-2">
                {/* 1. Feed */}
                <button
                  type="button"
                  onClick={(e) => handleQuickAction('feed', e)}
                  disabled={quickActionLoading}
                  className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 transition-all cursor-pointer border active:scale-[0.97] relative ${
                    visualStatus?.primaryAction === 'feed'
                      ? 'bg-[var(--surface-blush)] text-[var(--accent)] border-[var(--accent)] shadow-xs'
                      : 'bg-[var(--surface-2)] hover:bg-[var(--surface-hover)] text-[var(--text)] border-[var(--divider)]'
                  }`}
                  title="Покормить питомца (+15 XP)"
                >
                  <span className="flex items-center gap-1.5 min-w-0">
                    <Utensils className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                    <span className="truncate">Кормить</span>
                  </span>
                  <span className="text-[10px] font-semibold text-[var(--text-3)] tabular-nums shrink-0">+15</span>
                </button>

                {/* 2. Play */}
                <button
                  type="button"
                  onClick={(e) => handleQuickAction('play', e)}
                  disabled={quickActionLoading}
                  className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 transition-all cursor-pointer border active:scale-[0.97] relative ${
                    visualStatus?.primaryAction === 'play'
                      ? 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/50 shadow-xs'
                      : 'bg-[var(--surface-2)] hover:bg-[var(--surface-hover)] text-[var(--text)] border-[var(--divider)]'
                  }`}
                  title="Поиграть с питомцем (+20 XP)"
                >
                  <span className="flex items-center gap-1.5 min-w-0">
                    <Smile className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span className="truncate">Играть</span>
                  </span>
                  <span className="text-[10px] font-semibold text-[var(--text-3)] tabular-nums shrink-0">+20</span>
                </button>

                {/* 3. Wash */}
                <button
                  type="button"
                  onClick={(e) => handleQuickAction('wash', e)}
                  disabled={quickActionLoading}
                  className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 transition-all cursor-pointer border active:scale-[0.97] relative ${
                    visualStatus?.primaryAction === 'wash'
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/50 shadow-xs'
                      : 'bg-[var(--surface-2)] hover:bg-[var(--surface-hover)] text-[var(--text)] border-[var(--divider)]'
                  }`}
                  title="Помыть питомца (+15 XP)"
                >
                  <span className="flex items-center gap-1.5 min-w-0">
                    <Bath className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                    <span className="truncate">Помыть</span>
                  </span>
                  <span className="text-[10px] font-semibold text-[var(--text-3)] tabular-nums shrink-0">+15</span>
                </button>

                {/* 4. Sleep */}
                <button
                  type="button"
                  onClick={(e) => handleQuickAction('sleep', e)}
                  disabled={quickActionLoading}
                  className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 transition-all cursor-pointer border active:scale-[0.97] relative ${
                    visualStatus?.primaryAction === 'sleep'
                      ? 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border-indigo-500/50 shadow-xs'
                      : 'bg-[var(--surface-2)] hover:bg-[var(--surface-hover)] text-[var(--text)] border-[var(--divider)]'
                  }`}
                  title="Уложить спать (+25 XP)"
                >
                  <span className="flex items-center gap-1.5 min-w-0">
                    <Moon className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                    <span className="truncate">Спать</span>
                  </span>
                  <span className="text-[10px] font-semibold text-[var(--text-3)] tabular-nums shrink-0">+25</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Empty Onboarding State */
          <div className="flex items-center gap-3.5 my-1 z-10">
            <div className="w-14 h-14 rounded-2xl bg-[var(--surface-blush)] border border-[var(--accent)]/20 flex items-center justify-center text-3xl shadow-xs shrink-0">
              🐾
            </div>
            <div className="space-y-1 min-w-0 flex-1">
              <h3 className="font-bold text-base text-[var(--text)] leading-tight">Общий питомец пары</h3>
              <p className="text-xs text-[var(--text-2)] font-medium leading-relaxed">
                Выберите щенка или котёнка, придумайте имя и заботьтесь вместе каждый день
              </p>
            </div>
          </div>
        )}

        {/* Action Button */}
        <div className="pt-2 border-t border-[var(--divider)] flex items-center justify-between text-xs text-[var(--text-2)] z-10">
          <span className="font-semibold flex items-center gap-1.5 text-[var(--text-3)]">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>Совместный друг союза</span>
          </span>

          <span className="text-[var(--accent)] font-bold group-hover:translate-x-1 transition-transform flex items-center gap-0.5">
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
    <div className="flex items-center gap-2">
      <span className="text-[11px] font-bold text-[var(--text-2)] w-14 shrink-0">{label}</span>
      <div className="flex-1 h-2.5 bg-[var(--surface-3)]/80 dark:bg-black/30 rounded-full overflow-hidden p-0.5">
        <div className={`h-full rounded-full transition-all duration-500 ${color}`} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
      </div>
      <span className="text-[11px] font-black text-[var(--text-2)] w-8 text-right">{value}%</span>
    </div>
  );
}