import React from 'react';

interface ConsoleControlsProps {
  step: 'bios' | 'egg' | 'name' | 'game';
  onButtonA: () => void;
  onButtonB: () => void;
  onDpadUp: () => void;
  onDpadDown: () => void;
  onDpadLeft: () => void;
  onDpadRight: () => void;
  onToggleSound: () => void;
  onTogglePause: () => void;
}

export const ConsoleControls: React.FC<ConsoleControlsProps> = ({
  onButtonA,
  onButtonB,
  onDpadUp,
  onDpadDown,
  onDpadLeft,
  onDpadRight,
  onToggleSound,
  onTogglePause,
}) => {
  return (
    <div className="w-full flex flex-col justify-end shrink-0 pt-2.5 pb-1">
      <div className="flex items-center justify-between px-2">
        {/* Left: Ergonomic D-Pad Cross */}
        <div className="flex flex-col items-center">
          <div className="w-20 h-20 relative flex items-center justify-center">
            <div className="absolute w-7 h-20 bg-[#16192E] rounded-lg shadow-[0_3px_0_rgba(0,0,0,0.35)]" />
            <div className="absolute w-20 h-7 bg-[#16192E] rounded-lg shadow-[0_3px_0_rgba(0,0,0,0.35)]" />

            <button
              type="button"
              aria-label="Вверх"
              onClick={onDpadUp}
              className="absolute top-0 w-7 h-7 bg-[#2E354B] hover:bg-[#3A435E] active:bg-[#1A1F2C] rounded-t-md flex items-center justify-center text-white active:translate-y-0.5 cursor-pointer transition-colors"
            >
              <span className="text-[11px] font-bold">▲</span>
            </button>
            <button
              type="button"
              aria-label="Вниз"
              onClick={onDpadDown}
              className="absolute bottom-0 w-7 h-7 bg-[#2E354B] hover:bg-[#3A435E] active:bg-[#1A1F2C] rounded-b-md flex items-center justify-center text-white active:-translate-y-0.5 cursor-pointer transition-colors"
            >
              <span className="text-[11px] font-bold">▼</span>
            </button>
            <button
              type="button"
              aria-label="Влево"
              onClick={onDpadLeft}
              className="absolute left-0 w-7 h-7 bg-[#2E354B] hover:bg-[#3A435E] active:bg-[#1A1F2C] rounded-l-md flex items-center justify-center text-white active:translate-x-0.5 cursor-pointer transition-colors"
            >
              <span className="text-[11px] font-bold">◀</span>
            </button>
            <button
              type="button"
              aria-label="Вправо"
              onClick={onDpadRight}
              className="absolute right-0 w-7 h-7 bg-[#2E354B] hover:bg-[#3A435E] active:bg-[#1A1F2C] rounded-r-md flex items-center justify-center text-white active:-translate-x-0.5 cursor-pointer transition-colors"
            >
              <span className="text-[11px] font-bold">▶</span>
            </button>
            <div className="w-5 h-5 bg-[#181D29] rounded-full z-10 pointer-events-none" />
          </div>
          <span className="text-[8px] font-pixel text-[#16192E]/75 mt-1.5 uppercase tracking-tight">
            D-PAD
          </span>
        </div>

        {/* Center: Clean Slanted Pill Buttons */}
        <div className="flex flex-col items-center justify-center gap-1.5">
          <div className="flex items-center gap-3.5">
            <div className="flex flex-col items-center">
              <button
                type="button"
                onClick={onToggleSound}
                aria-label="Звук"
                className="w-9 h-3.5 bg-[#16192E] hover:bg-[#2A304A] rounded-full transform -rotate-12 active:translate-y-0.5 shadow-sm cursor-pointer transition-colors"
              />
              <span className="text-[8px] font-bold text-[#16192E]/85 uppercase mt-1.5">
                ЗВУК
              </span>
            </div>
            <div className="flex flex-col items-center">
              <button
                type="button"
                onClick={onTogglePause}
                aria-label="Пауза"
                className="w-9 h-3.5 bg-[#16192E] hover:bg-[#2A304A] rounded-full transform -rotate-12 active:translate-y-0.5 shadow-sm cursor-pointer transition-colors"
              />
              <span className="text-[8px] font-bold text-[#16192E]/85 uppercase mt-1.5">
                ПАУЗА
              </span>
            </div>
          </div>
          <span className="text-[8px] font-semibold text-[#16192E]/65 tracking-tight">
            A: действие · B: меню
          </span>
        </div>

        {/* Right: Round Arcade Action Buttons (B cool sage & A cherry lacquer) */}
        <div className="flex items-center gap-3">
          <div className="flex flex-col items-center">
            <button
              type="button"
              id="btnB"
              onClick={onButtonB}
              className="w-12 h-12 rounded-full bg-[#4D7C6F] hover:bg-[#3F695D] border-[3px] border-[#16192E] font-bold text-lg text-white shadow-[0_3px_0_#16192E] flex items-center justify-center active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
            >
              B
            </button>
            <span className="text-[8px] font-bold text-[#16192E]/85 mt-1.5 uppercase">
              МЕНЮ
            </span>
          </div>

          <div className="flex flex-col items-center">
            <button
              type="button"
              id="btnA"
              onClick={onButtonA}
              className="w-12 h-12 rounded-full bg-[#C81D3A] hover:bg-[#B01732] border-[3px] border-[#16192E] font-bold text-lg text-white shadow-[0_3px_0_#16192E] flex items-center justify-center active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
            >
              A
            </button>
            <span className="text-[8px] font-bold text-[#6B1329] mt-1.5 uppercase">
              ДЕЙСТВИЕ
            </span>
          </div>
        </div>
      </div>

      <div className="mt-2 flex items-center justify-center gap-1 text-[#16192E]/60">
        <span className="text-[8px] font-pixel tracking-widest uppercase">
          LOOP.EXE CO-OP SYSTEM
        </span>
        <span className="text-[9px] text-[#C81D3A]">♡</span>
      </div>
    </div>
  );
};
