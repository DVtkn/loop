import React from 'react';
import { PetSpecies } from '../../../types.ts';
import { PET_SPECIES_DETAILS } from '../../../data/petData.ts';

interface EggScreenProps {
  selectedSpecies: PetSpecies;
  onSelectSpecies: (species: PetSpecies) => void;
  onConfirm: () => void;
}

export const EggScreen: React.FC<EggScreenProps> = ({
  selectedSpecies,
  onSelectSpecies,
  onConfirm,
}) => {
  return (
    <div className="relative z-10 flex flex-col justify-between h-full">
      <div className="flex justify-between items-center text-[10px] font-vt tracking-wider border-b border-[#111C2D]/15 pb-1">
        <span className="text-[#2F5D50] font-bold">SYS.INCUBATOR // V1.0</span>
        <span className="text-[#C81D3A] font-black text-[9px]">CO-OP SYNC: OK</span>
        <span className="text-[#2F5D50] font-bold">BATTERY: 100%</span>
      </div>

      <div className="text-center my-0.5">
        <div className="inline-block bg-[#16192E] border border-[#111C2D] px-2 py-0.5 rounded">
          <h2 className="font-pixel text-[9px] text-[#8AD1BE] tracking-wide uppercase">
            🥚 ИНКУБАТОР: ВЫБЕРИТЕ ХРАНИТЕЛЯ
          </h2>
        </div>
        <p className="text-[10px] font-semibold text-[#111C2D] mt-0.5">
          Выбор общего питомца пары на весь игровой цикл
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2 my-auto pt-2">
        {(['dog', 'cat'] as PetSpecies[]).map((sp) => {
          const details = PET_SPECIES_DETAILS[sp];
          const isSelected = selectedSpecies === sp;
          return (
            <div
              key={sp}
              onClick={() => onSelectSpecies(sp)}
              className={`relative rounded-xl px-2 pb-2 pt-3.5 flex flex-col items-center justify-between transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-white border-2 border-[#C81D3A]'
                  : 'bg-white/80 border border-[#111C2D]/30 opacity-85 hover:opacity-100'
              }`}
            >
              {isSelected && (
                <div className="absolute -top-2.5 z-20 bg-[#C81D3A] text-white font-pixel text-[7px] font-bold px-1.5 py-0.5 rounded whitespace-nowrap">
                  ► ВЫБРАНО
                </div>
              )}
              <div
                className={`w-15 h-18 ${sp === 'dog' ? 'bg-[#FDF1F3]' : 'bg-[#EBF4F0]'} rounded-[50%_50%_46%_46%_/_60%_60%_40%_40%] border-2 border-[#16192E] p-1 flex items-center justify-center relative mt-1 mb-0.5`}
              >
                <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-[#16192E] bg-white flex items-center justify-center p-0.5">
                  <img
                    src={details.image}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = details.imageFallback;
                    }}
                    alt={details.title}
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>
              <div className="text-center w-full mt-1">
                <div className={`font-pixel text-[9px] font-bold ${sp === 'dog' ? 'text-[#C81D3A]' : 'text-[#2F5D50]'}`}>
                  {details.title}
                </div>
                <div className="bg-[#FDF1F3] border border-[#F7D3DA] rounded px-1 py-0.5 mt-1 text-[8.5px] font-semibold text-[#C81D3A]">
                  {details.bonus}
                </div>
                <div className="font-pixel text-[6.5px] text-[#111C2D]/70 mt-1 uppercase">{details.badge}</div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-1">
        <button
          type="button"
          onClick={onConfirm}
          className="w-full bg-[#C81D3A] hover:bg-[#B01732] text-white border-2 border-[#16192E] rounded-xl py-2.5 px-2 shadow-[0_3px_0_#16192E] flex items-center justify-center gap-1.5 active:translate-y-0.5 transition-transform cursor-pointer"
        >
          <span className="font-pixel text-[8.5px] uppercase tracking-wide">
            [ НАЖМИТЕ (A) ЧТОБЫ ВЫБРАТЬ ]
          </span>
        </button>
      </div>
    </div>
  );
};
