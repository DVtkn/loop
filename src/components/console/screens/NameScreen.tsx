import React from 'react';
import { PetSpecies } from '../../../types.ts';
import { PET_SPECIES_DETAILS } from '../../../data/petData.ts';

interface NameScreenProps {
  selectedSpecies: PetSpecies;
  petName: string;
  setPetName: (name: string) => void;
  nameInputRef: React.RefObject<HTMLInputElement | null>;
  onRandomName: () => void;
  onSubmitBirth: () => void;
  isLoading: boolean;
  error: string | null;
}

export const NameScreen: React.FC<NameScreenProps> = ({
  selectedSpecies,
  petName,
  setPetName,
  nameInputRef,
  onRandomName,
  onSubmitBirth,
  isLoading,
  error,
}) => {
  return (
    <div className="relative z-10 flex flex-col justify-between h-full">
      <div className="flex justify-between items-center text-[10px] font-vt border-b border-[#111C2D]/15 pb-1">
        <span className="text-[#3B6257] font-bold">SYS.HATCH // V1.0</span>
        <span className="text-[#C81D3A] font-black text-[9px]">CO-OP SYNC: OK</span>
        <span className="text-[#3B6257] font-bold">PWR: 100%</span>
      </div>

      <div className="text-center my-0.5">
        <div className="inline-block bg-[#16192E] px-2.5 py-0.5 rounded">
          <h2 className="font-pixel text-[9px] text-[#EBF4F0] uppercase">
            ✨ РОЖДЕНИЕ: НОВЫЙ ДРУГ ВЫЛУПИЛСЯ!
          </h2>
        </div>
        <p className="text-[10px] font-bold text-[#111C2D]/70 mt-0.5">
          Свидетельство о рождении питомца пары
        </p>
      </div>

      <div className="relative flex flex-col items-center justify-center my-auto py-1">
        <div className="relative w-32 h-32 flex items-center justify-center">
          <div className="w-26 h-26 rounded-3xl overflow-hidden border-3 border-[#16192E] bg-[#EBF4F0] shadow-[0_4px_0_#16192E] flex items-center justify-center p-1 relative z-10">
            <img
              src={PET_SPECIES_DETAILS[selectedSpecies].image}
              onError={(e) => {
                (e.target as HTMLImageElement).src = PET_SPECIES_DETAILS[selectedSpecies].imageFallback;
              }}
              alt={selectedSpecies}
              className="w-full h-full object-contain animate-pet-wiggle"
            />
          </div>
          <span className="absolute -top-1 left-2 text-base text-[#4D7C6F] animate-bounce z-20">✦</span>
          <span className="absolute top-0 right-2 text-base text-[#F26B7A] animate-pulse z-20">✨</span>
          <span className="absolute bottom-1 right-1 text-base animate-ping z-20">💖</span>
        </div>
        <div className="mt-1 flex items-center gap-1 bg-[#6B1329] text-white px-3 py-0.5 rounded-full font-pixel text-[8px]">
          <span>★</span>
          <span>НОВЫЙ ХРАНИТЕЛЬ АКТИВИРОВАН</span>
          <span>★</span>
        </div>
      </div>

      <div className="bg-white/95 border border-[#111C2D]/30 rounded-xl p-2.5 space-y-1.5">
        <div className="flex items-center justify-between border-b border-[#111C2D]/15 pb-1">
          <span className="font-pixel text-[8px] font-bold text-[#C81D3A] flex items-center gap-1">
            📜 СВИДЕТЕЛЬСТВО О РОЖДЕНИИ #001
          </span>
          <span className="font-pixel text-[7px] bg-[#16192E] text-white px-1.5 py-0.5 rounded">
            ПАРА: СОЮЗ
          </span>
        </div>

        <div className="flex items-center gap-1.5 pt-0.5">
          <div className="flex-1 min-w-0 bg-[#EBF4F0] border border-[#111C2D] rounded-lg px-2 py-1.5 flex items-center gap-1.5">
            <span className="font-pixel text-[8px] text-[#111C2D]/75 whitespace-nowrap shrink-0">ИМЯ:</span>
            <input
              ref={nameInputRef}
              type="text"
              value={petName}
              onChange={(e) => setPetName(e.target.value.slice(0, 20))}
              maxLength={20}
              className="bg-transparent font-pixel text-[14px] sm:text-xs text-[#C81D3A] tracking-wider uppercase focus:outline-none w-full min-w-0 font-black text-center"
              placeholder="Бусинка"
            />
          </div>

          <button
            type="button"
            onClick={onRandomName}
            title="Случайное имя"
            className="bg-[#6B1329] active:translate-y-0.5 text-white border border-[#111C2D] rounded-lg px-2.5 py-1.5 flex items-center gap-1 shadow-[0_2px_0_#111C2D] cursor-pointer shrink-0 font-pixel text-[8px] font-bold"
          >
            <span>🎲</span>
            <span>РАНДОМ</span>
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 pt-0.5 text-[8.5px] text-[#111C2D]/85 border-t border-[#111C2D]/10">
          <span className="truncate">● Синхронизируется в паре</span>
          <span className="font-pixel text-[7px] bg-[#4D7C6F] text-white px-1.5 py-0.5 rounded shrink-0">
            {PET_SPECIES_DETAILS[selectedSpecies].badge}
          </span>
        </div>
      </div>

      <div className="mt-1.5">
        <button
          type="button"
          onClick={onSubmitBirth}
          disabled={isLoading || !petName.trim()}
          className="w-full min-h-[44px] bg-[#C81D3A] text-white border-2 border-[#16192E] rounded-xl py-2 px-2 shadow-[0_3px_0_#0D111F] flex items-center justify-center gap-1.5 active:translate-y-0.5 transition-transform disabled:opacity-50 cursor-pointer"
        >
          <span className="text-sm">✨</span>
          <span className="font-pixel text-[8.5px] uppercase tracking-tight">
            {isLoading ? 'ОФОРМЛЯЕМ...' : 'ВЫДАТЬ ПАСПОРТ & В КОМНАТУ (ЖМИ А)'}
          </span>
          <span className="bg-white text-[#6B1329] font-pixel text-[7px] px-1 py-0.5 rounded font-black">
            [+50 XP]
          </span>
        </button>
      </div>

      {error && (
        <div className="text-center font-bold text-xs text-[#C81D3A] bg-[#FDF1F3] p-1 rounded mt-1">
          {error}
        </div>
      )}
    </div>
  );
};
