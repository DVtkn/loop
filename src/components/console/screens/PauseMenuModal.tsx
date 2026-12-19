import React from 'react';
import { CouplePetState } from '../../../types.ts';

interface PauseMenuModalProps {
  pet: CouplePetState;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onCloseConsole: () => void;
  onResumeGame: () => void;
}

export const PauseMenuModal: React.FC<PauseMenuModalProps> = ({
  pet,
  soundEnabled,
  onToggleSound,
  onCloseConsole,
  onResumeGame,
}) => {
  return (
    <div className="flex flex-col justify-between h-full space-y-2">
      <div className="w-full flex items-center justify-between bg-[#111C2D] text-white px-2.5 py-1.5 rounded-lg">
        <div className="flex items-center gap-1.5">
          <span className="text-sm text-[#F26B7A] animate-spin" style={{ animationDuration: '3s' }}>
            ⚙️
          </span>
          <span className="font-pixel text-[9px] tracking-wider text-white">
            [ PAUSE // МЕНЮ СОЮЗА (B) ]
          </span>
        </div>
        <span className="font-pixel text-[7.5px] bg-[#C81D3A] px-1.5 py-0.5 rounded text-white">
          АКТИВНО
        </span>
      </div>

      <div className="my-auto space-y-2">
        <div
          onClick={onToggleSound}
          className="bg-white/95 rounded-xl p-2.5 border border-[#111C2D] flex items-center justify-between cursor-pointer active:scale-[0.98] transition-transform"
        >
          <div className="flex items-center gap-2">
            <span className="text-lg">{soundEnabled ? '🔊' : '🔇'}</span>
            <div>
              <div className="font-bold text-[11px] text-[#111C2D]">ЗВУК &amp; ВИБРО</div>
              <div className="text-[9px] text-[#111C2D]/60 font-medium">8-бит щелчки и виброотклик</div>
            </div>
          </div>
          <div
            className={`font-pixel text-[8px] px-2 py-0.5 rounded font-black ${
              soundEnabled ? 'bg-[#4D7C6F] text-white' : 'bg-[#F4F5F7] text-[#5A6577]'
            }`}
          >
            {soundEnabled ? 'ВКЛ' : 'ВЫКЛ'}
          </div>
        </div>

        <div className="bg-white/95 rounded-xl p-2.5 border border-[#111C2D] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg">🔄</span>
            <div>
              <div className="font-bold text-[11px] text-[#111C2D]">СИНХРОНИЗАЦИЯ ПАРЫ</div>
              <div className="text-[9px] text-[#111C2D]/60 font-medium">98% связь • Онлайн союза OK</div>
            </div>
          </div>
          <span className="font-pixel text-[7.5px] bg-[#EBF4F0] text-[#3B6257] border border-[#CFE3DA] px-1.5 py-0.5 rounded font-bold">
            ТАЙМИНГ OK
          </span>
        </div>

        <div className="bg-white/95 rounded-xl p-2.5 border border-[#111C2D] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg">🏷️</span>
            <div>
              <div className="font-bold text-[11px] text-[#111C2D]">ИМЯ ПИТОМЦА</div>
              <div className="text-[9px] text-[#111C2D]/60 font-medium">Статус: Подтверждено парой</div>
            </div>
          </div>
          <span className="font-pixel text-[8px] bg-[#FDF1F3] text-[#6B1329] border border-[#F7D6DC] px-2 py-0.5 rounded font-black">
            {pet.name}
          </span>
        </div>

        <div
          onClick={onCloseConsole}
          className="bg-[#FDF1F3] rounded-xl p-2.5 border border-[#C81D3A] flex items-center justify-between cursor-pointer active:scale-[0.98] transition-transform"
        >
          <div className="flex items-center gap-2">
            <span className="text-lg">🚪</span>
            <div>
              <div className="font-bold text-[11px] text-[#C81D3A]">ВЫХОД В ЛОББИ</div>
              <div className="text-[9px] text-[#111C2D]/60 font-medium">Вернуться в главный дашборд</div>
            </div>
          </div>
          <span className="font-pixel text-[8px] text-[#C81D3A]">ВЫХОД ▶</span>
        </div>
      </div>

      <button
        type="button"
        onClick={onResumeGame}
        className="w-full min-h-[44px] bg-[#4D7C6F] text-white border-2 border-[#111C2D] rounded-xl py-2 px-3 shadow-[0_3px_0_#0D111F] flex items-center justify-center gap-2 active:translate-y-0.5 transition-transform cursor-pointer"
      >
        <span className="font-pixel text-[9px] uppercase tracking-wide">
          [ B ] ВЕРНУТЬСЯ В ИГРУ С ПИТОМЦЕМ
        </span>
      </button>
    </div>
  );
};
