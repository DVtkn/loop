import React from 'react';
import { CouplePetState, PetActionType } from '../../../types.ts';
import {
  SLEEP_IMAGE,
  SLEEP_IMAGE_FALLBACK,
  getPetVisualStatus,
} from '../../../data/petData.ts';
import { PetAvatarLiving } from '../../pet/PetAvatarLiving.tsx';

interface FloatingHeart {
  id: number;
  emoji: string;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
}

interface GameplayScreenProps {
  pet: CouplePetState;
  isNightOrSleepy: boolean;
  selectedQuickAction: PetActionType;
  onSelectQuickAction: (action: PetActionType) => void;
  onPerformAction: (action: PetActionType) => void;
  onTapPet: () => void;
  onOpenPauseMenu: () => void;
  actionFeedback: string | null;
  currentFunnyQuote: string | null;
  isBouncing: boolean;
  showPurrBadge: boolean;
  floatingHearts: FloatingHeart[];
  isLoading: boolean;
  quickActions: Array<{
    type: PetActionType;
    emoji: string;
    label: string;
    xp: string;
    color: string;
  }>;
}

export const GameplayScreen: React.FC<GameplayScreenProps> = ({
  pet,
  isNightOrSleepy,
  selectedQuickAction,
  onSelectQuickAction,
  onPerformAction,
  onTapPet,
  actionFeedback,
  currentFunnyQuote,
  isBouncing,
  showPurrBadge,
  floatingHearts,
  isLoading,
  quickActions,
}) => {
  if (isNightOrSleepy) {
    return (
      <div className="flex flex-col justify-between h-full gap-2">
        <div className="flex items-center justify-between text-[10px] font-semibold text-cyan-200 border-b border-cyan-500/20 pb-1.5">
          <div className="flex items-center gap-1.5">
            <span>🌙</span>
            <span>Ночной режим</span>
          </div>
          <span className="bg-[#131F42] text-cyan-300 px-2 py-0.5 rounded-full text-[9px] font-semibold">
            Энергия: {pet.energy}%
          </span>
        </div>

        {/* 4 Readable Stat Tiles (Sleep Mode) */}
        <div className="grid grid-cols-4 gap-1.5">
          {[
            { label: 'Сытость', val: pet.hunger, col: 'bg-[#FF5761]', txt: 'text-rose-300' },
            { label: 'Радость', val: pet.joy, col: 'bg-amber-400', txt: 'text-amber-300' },
            { label: 'Энергия', val: pet.energy, col: 'bg-sky-400 animate-pulse', txt: 'text-sky-300' },
            { label: 'Чистота', val: pet.cleanliness, col: 'bg-emerald-400', txt: 'text-emerald-300' },
          ].map((st) => (
            <div key={st.label} className="bg-[#131F42] border border-cyan-500/30 rounded-xl p-1.5 text-center">
              <div className="text-[9px] font-medium text-cyan-100/80 leading-none">{st.label}</div>
              <div className={`text-[10px] font-bold ${st.txt} mt-0.5 tabular-nums`}>{st.val}%</div>
              <div className="w-full h-1 bg-[#1E293B] rounded-full overflow-hidden mt-1">
                <div className={`h-full ${st.col} rounded-full`} style={{ width: `${st.val}%` }} />
              </div>
            </div>
          ))}
        </div>

        {/* Sleeping Pet Stage */}
        <div className="relative flex-1 flex flex-col items-center justify-center min-h-0">
          <div className="absolute top-2 left-4 text-yellow-300 text-lg animate-bounce">🌙</div>
          <div className="absolute top-3 right-6 text-yellow-200 text-xs animate-ping">✦</div>
          <div className="relative w-32 h-32 flex items-center justify-center">
            <div className="w-28 h-28 rounded-3xl overflow-hidden border-2 border-cyan-400/60 shadow-[0_0_20px_rgba(6,182,212,0.4)] bg-[#131F42] flex items-center justify-center p-1.5">
              <img
                src={SLEEP_IMAGE}
                onError={(e) => {
                  (e.target as HTMLImageElement).src = SLEEP_IMAGE_FALLBACK;
                }}
                alt="Спящий питомец"
                className="w-full h-full object-contain animate-pulse"
                style={{ animationDuration: '3.5s' }}
              />
            </div>
            <div className="absolute -bottom-2 bg-[#7C3AED] text-white text-[9px] font-bold px-3 py-0.5 rounded-full border border-white/25">
              💤 Сладко спит
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onPerformAction('sleep')}
          disabled={isLoading}
          className="w-full bg-[#FF4B55] hover:bg-[#E63946] text-white border-2 border-[#16192E] rounded-xl py-2.5 px-3.5 shadow-[0_3px_0_#111C2D] flex items-center justify-between active:translate-y-0.5 transition-all cursor-pointer"
        >
          <span className="text-xs font-bold">🌙 Уложить спать</span>
          <span className="bg-white/20 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
            +25 XP
          </span>
        </button>
      </div>
    );
  }

  const visualStatus = getPetVisualStatus(pet, isNightOrSleepy);

  return (
    <div className="flex flex-col justify-between h-full gap-2">
      {/* 4 Clean Readable Stat Cards */}
      <div className="grid grid-cols-4 gap-1.5">
        {[
          { label: 'Сытость', val: pet.hunger, col: 'bg-[#FF4B55]', valCol: 'text-[#E11D48]' },
          { label: 'Радость', val: pet.joy, col: 'bg-amber-400', valCol: 'text-amber-600' },
          { label: 'Энергия', val: pet.energy, col: 'bg-sky-500', valCol: 'text-sky-600' },
          { label: 'Чистота', val: pet.cleanliness, col: 'bg-emerald-500', valCol: 'text-emerald-600' },
        ].map((st) => (
          <div
            key={st.label}
            className="bg-white/95 border-[1.5px] border-[#16192E] rounded-xl px-1.5 py-1.5 text-center shadow-[0_2px_0_rgba(22,25,46,0.12)]"
          >
            <div className="text-[9px] font-semibold text-[#16192E]/75 leading-none truncate">
              {st.label}
            </div>
            <div className={`text-[11px] font-bold ${st.valCol} mt-0.5 tabular-nums leading-none`}>
              {st.val}%
            </div>
            <div className="w-full h-1.5 bg-[#16192E]/10 rounded-full overflow-hidden mt-1">
              <div
                className={`h-full ${st.col} rounded-full transition-all duration-500`}
                style={{ width: `${st.val}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Central Interactive Room Stage (Cozy rug floor inside mint LCD) */}
      <div
        onClick={onTapPet}
        className="relative flex-1 min-h-0 flex flex-col items-center justify-between rounded-2xl overflow-hidden cursor-pointer select-none pt-2 pb-1.5"
        title="Нажми, чтобы погладить"
      >
        {/* Cozy Wooden Floor & Pixel Rug Backdrop */}
        <div
          className="absolute inset-x-0 bottom-0 h-[44%] border-t border-[#16192E]/12 pointer-events-none"
          style={{
            background:
              'repeating-linear-gradient(180deg, #F3DFC1 0px, #F3DFC1 12px, #EAD1AE 12px, #EAD1AE 13px)',
          }}
        >
          <div className="mx-auto mt-3 w-[68%] h-[68%] rounded-xl bg-[#FFF7EC] border-[1.5px] border-dashed border-[#D4B48C] shadow-2xs" />
        </div>

        {/* Speech Bubble / Action Feedback */}
        <div className="relative z-20 px-2 max-w-[92%]">
          <div className="bg-white border-[1.5px] border-[#16192E] rounded-full px-3 py-1 text-[10.5px] font-semibold shadow-[0_2px_0_#16192E] inline-flex items-center gap-1.5 text-center">
            <span className="text-[#16192E] leading-tight">
              {actionFeedback || currentFunnyQuote || visualStatus.speech}
            </span>
          </div>
        </div>

        {/* Living Pet directly on the cozy rug (no detached white card) */}
        <div className="relative z-20 flex items-center justify-center my-auto">
          <PetAvatarLiving
            pet={pet}
            size="console"
            isBouncing={isBouncing}
            showNeedBadge={false}
            interactive={false}
            className="[&_div.rounded-2xl]:bg-transparent [&_div.rounded-2xl]:border-0 [&_div.rounded-2xl]:shadow-none"
          />

          {showPurrBadge && (
            <div className="absolute -right-4 -top-1 bg-[#FF4B55] text-white border-[1.5px] border-[#16192E] px-2 py-0.5 rounded-full text-[9px] font-bold shadow-[0_2px_0_#16192E] z-30 animate-bounce">
              {pet.species === 'cat' ? 'Мур! ❤️' : 'Гав! ❤️'}
            </div>
          )}

          {floatingHearts.map((h) => (
            <span
              key={h.id}
              className="absolute pointer-events-none text-lg z-30 transition-all duration-700 ease-out select-none"
              style={{
                left: `${h.x}px`,
                top: `${h.y}px`,
                transform: `translate(${h.targetX}px, ${h.targetY}px) scale(1.3)`,
                opacity: 0,
              }}
            >
              {h.emoji}
            </span>
          ))}
        </div>

        {/* Clean Pet Tag Pill */}
        <div className="relative z-20 flex items-center gap-1.5 bg-white/95 border-[1.5px] border-[#16192E] rounded-full px-3 py-0.5 shadow-2xs">
          <span className="text-[10px] font-bold text-[#16192E]">
            {pet.name} · Ур. {pet.level}
          </span>
          <span className="text-[#16192E]/30">•</span>
          <span className="text-[9.5px] font-semibold text-[#16192E]/75">
            {visualStatus.badgeEmoji} {visualStatus.badgeText}
          </span>
        </div>
      </div>

      {/* Single Clean Synergy Bar */}
      <div className="bg-white/95 border-[1.5px] border-[#16192E] rounded-xl px-2.5 py-1.5 flex items-center gap-2.5 shadow-2xs">
        <span className="text-[10px] font-bold text-[#16192E] whitespace-nowrap">
          Синергия дуо · <span className="text-[#16A34A]">x2</span> · {pet.synergy ?? 75}%
        </span>
        <div className="flex-1 h-2 bg-[#16192E]/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#FF4B55] to-[#22C55E] rounded-full transition-all duration-500"
            style={{ width: `${pet.synergy ?? 75}%` }}
          />
        </div>
      </div>

      {/* 1-Tap 2x2 Action Grid (No redundant bottom red CTA bar!) */}
      <div className="grid grid-cols-2 gap-1.5">
        {quickActions.map((act) => {
          const isSelected = selectedQuickAction === act.type;
          const isUrgent = visualStatus.primaryAction === act.type;
          return (
            <button
              key={act.type}
              type="button"
              disabled={isLoading}
              onClick={() => {
                onSelectQuickAction(act.type);
                onPerformAction(act.type);
              }}
              className={`rounded-xl px-2.5 py-2 flex items-center justify-between gap-1.5 cursor-pointer transition-all active:translate-y-0.5 relative ${
                isSelected
                  ? 'bg-[#FFF0F1] border-2 border-[#FF4B55] shadow-[0_2px_0_#FF4B55]'
                  : isUrgent
                  ? 'bg-amber-50 border-2 border-amber-400 shadow-[0_2px_0_#16192E]'
                  : 'bg-white/95 hover:bg-white border-[1.5px] border-[#16192E] shadow-[0_2px_0_#16192E]'
              }`}
            >
              <span className="flex items-center gap-1.5 min-w-0">
                <span className="text-sm shrink-0">{act.emoji}</span>
                <span className="text-[11px] font-bold text-[#16192E] truncate">
                  {act.label}
                </span>
              </span>
              <span className={`text-[10px] font-bold tabular-nums shrink-0 ${act.color}`}>
                {act.xp}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
