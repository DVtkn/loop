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
        <div className="flex items-center justify-between text-[10px] font-semibold text-[#8AD1BE] border-b border-[#244038] pb-1.5">
          <div className="flex items-center gap-1.5">
            <span>🌙</span>
            <span>Ночной режим</span>
          </div>
          <span className="bg-[#12211D] text-[#8AD1BE] border border-[#244038] px-2 py-0.5 rounded-full text-[9px] font-semibold tabular-nums">
            Энергия: {pet.energy}%
          </span>
        </div>

        {/* 4 Readable Stat Tiles (Sleep Mode) */}
        <div className="grid grid-cols-4 gap-1.5">
          {[
            { label: 'Сытость', val: pet.hunger, col: 'bg-[#F47282]', txt: 'text-[#F47282]' },
            { label: 'Радость', val: pet.joy, col: 'bg-[#5EA693]', txt: 'text-[#8AD1BE]' },
            { label: 'Энергия', val: pet.energy, col: 'bg-[#94A3B8]', txt: 'text-[#94A3B8]' },
            { label: 'Чистота', val: pet.cleanliness, col: 'bg-[#5EA693]', txt: 'text-[#8AD1BE]' },
          ].map((st) => (
            <div key={st.label} className="bg-[#131317] border border-[#22222A] rounded-xl p-1.5 text-center">
              <div className="text-[9px] font-medium text-[#A1A4B2] leading-none">{st.label}</div>
              <div className={`text-[10px] font-semibold ${st.txt} mt-0.5 tabular-nums`}>{st.val}%</div>
              <div className="w-full h-1 bg-[#22222A] rounded-full overflow-hidden mt-1">
                <div className={`h-full ${st.col} rounded-full`} style={{ width: `${st.val}%` }} />
              </div>
            </div>
          ))}
        </div>

        {/* Sleeping Pet Stage */}
        <div className="relative flex-1 flex flex-col items-center justify-center min-h-0">
          <div className="relative w-32 h-32 flex items-center justify-center">
            <div className="w-28 h-28 rounded-3xl overflow-hidden border-2 border-[#244038] bg-[#12211D] flex items-center justify-center p-1.5">
              <img
                src={SLEEP_IMAGE}
                onError={(e) => {
                  (e.target as HTMLImageElement).src = SLEEP_IMAGE_FALLBACK;
                }}
                alt="Спящий питомец"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="absolute -bottom-2 bg-[#8C1D38] text-white text-[9px] font-semibold px-3 py-0.5 rounded-full border border-white/20">
              💤 Сладко спит
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onPerformAction('sleep')}
          disabled={isLoading}
          className="w-full min-h-[44px] bg-[#C81D3A] hover:bg-[#B01732] text-white border-2 border-[#16192E] rounded-xl py-2.5 px-3.5 shadow-[0_3px_0_#111C2D] flex items-center justify-between active:translate-y-0.5 transition-all cursor-pointer"
        >
          <span className="text-xs font-semibold">🌙 Уложить спать</span>
          <span className="bg-white/20 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full">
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
          { label: 'Сытость', val: pet.hunger, col: 'bg-[#F26B7A]', valCol: 'text-[#C81D3A]' },
          { label: 'Радость', val: pet.joy, col: 'bg-[#4D7C6F]', valCol: 'text-[#2F5D50]' },
          { label: 'Энергия', val: pet.energy, col: 'bg-[#5A6577]', valCol: 'text-[#5A6577]' },
          { label: 'Чистота', val: pet.cleanliness, col: 'bg-[#4D7C6F]', valCol: 'text-[#2F5D50]' },
        ].map((st) => (
          <div
            key={st.label}
            className="bg-white border-[1.5px] border-[#16192E] rounded-xl px-1.5 py-1.5 text-center"
          >
            <div className="text-[9px] font-semibold text-[#16192E]/75 leading-none truncate">
              {st.label}
            </div>
            <div className={`text-[11px] font-semibold ${st.valCol} mt-0.5 tabular-nums leading-none`}>
              {st.val}%
            </div>
            <div className="w-full h-1.5 bg-[#E9EBEF] rounded-full overflow-hidden mt-1">
              <div
                className={`h-full ${st.col} rounded-full transition-all duration-500`}
                style={{ width: `${st.val}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Central Interactive Room Stage (Flat Cool Sage LCD — zero white box behind dog) */}
      <div
        onClick={onTapPet}
        className="relative flex-1 min-h-0 flex flex-col items-center justify-between rounded-2xl overflow-hidden cursor-pointer select-none pt-2 pb-1.5 bg-[#EBF4F0]"
        title="Нажми, чтобы погладить"
      >
        {/* Flat Cool Sage Room Floor & Oval Rug */}
        <div className="absolute inset-x-0 bottom-0 h-[42%] bg-[#DFECE6] border-t border-[#CBE2D9] pointer-events-none flex items-center justify-center">
          <div className="w-[68%] h-[60%] rounded-full bg-[#EBF4F0] border border-[#CBE2D9]" />
        </div>

        {/* Speech Bubble / Action Feedback */}
        <div className="relative z-20 px-2 max-w-[92%]">
          <div className="bg-white border-[1.5px] border-[#16192E] rounded-full px-3 py-1 text-[10.5px] font-semibold inline-flex items-center gap-1.5 text-center">
            <span className="text-[#16192E] leading-tight">
              {actionFeedback || currentFunnyQuote || visualStatus.speech}
            </span>
          </div>
        </div>

        {/* Living Pet directly on the flat sage rug */}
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
            <div className="absolute -right-4 -top-1 bg-[#C81D3A] text-white border-[1.5px] border-[#16192E] px-2 py-0.5 rounded-full text-[9px] font-semibold z-30 animate-bounce">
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
        <div className="relative z-20 flex items-center gap-1.5 bg-white border-[1.5px] border-[#16192E] rounded-full px-3 py-0.5">
          <span className="text-[10px] font-semibold text-[#16192E]">
            {pet.name} · Ур. {pet.level}
          </span>
          <span className="text-[#16192E]/30">•</span>
          <span className="text-[9.5px] font-semibold text-[#2F5D50]">
            {visualStatus.badgeEmoji} {visualStatus.badgeText}
          </span>
        </div>
      </div>

      {/* Single Clean Synergy Bar (100% Flat Sage) */}
      <div className="bg-white border-[1.5px] border-[#16192E] rounded-xl px-2.5 py-1.5 flex items-center gap-2.5">
        <span className="text-[10px] font-semibold text-[#16192E] whitespace-nowrap tabular-nums">
          Синергия пары · <span className="text-[#2F5D50]">x2</span> · {pet.synergy ?? 75}%
        </span>
        <div className="flex-1 h-2 bg-[#E9EBEF] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#4D7C6F] rounded-full transition-all duration-500"
            style={{ width: `${pet.synergy ?? 75}%` }}
          />
        </div>
      </div>

      {/* 1-Tap 2x2 Action Grid */}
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
              className={`min-h-[44px] rounded-xl px-2.5 py-2 flex items-center justify-between gap-1.5 cursor-pointer transition-all active:translate-y-0.5 relative ${
                isSelected
                  ? 'bg-[#FDF1F3] border-2 border-[#C81D3A] shadow-[0_2px_0_#C81D3A]'
                  : isUrgent
                  ? 'bg-[#F6EEF0] border-2 border-[#6B1329] shadow-[0_2px_0_#16192E]'
                  : 'bg-white hover:bg-[#F4F5F7] border-[1.5px] border-[#16192E] shadow-[0_2px_0_#16192E]'
              }`}
            >
              <span className="flex items-center gap-1.5 min-w-0">
                <span className="text-sm shrink-0">{act.emoji}</span>
                <span className="text-[11px] font-semibold text-[#16192E] truncate">
                  {act.label}
                </span>
              </span>
              <span className={`text-[10px] font-semibold tabular-nums shrink-0 ${act.color}`}>
                {act.xp}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
