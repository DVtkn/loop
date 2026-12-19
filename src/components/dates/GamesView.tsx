import React, { useState } from 'react';
import { Gamepad2, Flame, MessageCircle, Sparkles, ChevronRight, Dices } from 'lucide-react';
import { PageLayout } from '../ui/PageLayout.tsx';
import { StatTile } from '../ui/SystemBlocks.tsx';
import { triggerHaptic } from '../../utils/haptics.ts';
import { TRUTHS, DARES } from '../../data/truthDare.ts';
import { DEEP_TALKS, SPICY_18, THIS_OR_THAT } from '../../data/gamesData.ts';
import { HouseholdRoulette } from './HouseholdRoulette.tsx';

interface GamesViewProps {
  currentPartnerName: string;
  partnerName: string;
  onBack: () => void;
  onAddCoupleXP: (xp: number, desc: string, type?: any) => void;
  onTriggerConfetti: () => void;
  initialGame?: 'truth_dare' | 'deep_talks' | 'spicy' | 'this_or_that' | 'household_roulette' | null;
  tabsBar?: React.ReactNode;
}

export const GamesView: React.FC<GamesViewProps> = ({
  currentPartnerName,
  partnerName,
  onBack,
  onAddCoupleXP,
  onTriggerConfetti,
  initialGame = null,
  tabsBar,
}) => {
  const [activeGame, setActiveGame] = useState<'truth_dare' | 'deep_talks' | 'spicy' | 'this_or_that' | 'household_roulette' | null>(initialGame);
  const [tdCurrentPlayer, setTdCurrentPlayer] = useState<string>(currentPartnerName);
  const [tdAction, setTdAction] = useState<'truth' | 'dare' | null>(null);
  const [tdCardText, setTdCardText] = useState<string>('');
  const [simpleGameText, setSimpleGameText] = useState<string>('');

  const handleDrawSimpleCard = (gameMode: 'deep_talks' | 'spicy' | 'this_or_that') => {
    triggerHaptic('light');
    let arr: string[] = [];
    if (gameMode === 'deep_talks') arr = DEEP_TALKS;
    else if (gameMode === 'spicy') arr = SPICY_18;
    else if (gameMode === 'this_or_that') arr = THIS_OR_THAT;
    const pool = arr.length > 1 ? arr.filter((t) => t !== simpleGameText) : arr;
    setSimpleGameText(pool[Math.floor(Math.random() * pool.length)]);
  };

  const handleDrawCard = (type: 'truth' | 'dare') => {
    triggerHaptic('light');
    setTdAction(type);
    const arr = type === 'truth' ? TRUTHS : DARES;
    const pool = arr.length > 1 ? arr.filter((t) => t !== tdCardText) : arr;
    setTdCardText(pool[Math.floor(Math.random() * pool.length)]);
  };

  const handleNextPlayer = () => {
    triggerHaptic('selection');
    setTdAction(null);
    setTdCurrentPlayer(tdCurrentPlayer === currentPartnerName ? partnerName : currentPartnerName);
  };

  return (
    <PageLayout
      title={
        activeGame === 'household_roulette'
          ? 'Рулетка честного быта'
          : activeGame
          ? 'Игра для двоих'
          : 'Игры для свиданий'
      }
      subtitle={
        activeGame === 'household_roulette'
          ? 'Честный жребий домашних дел и заботы'
          : activeGame
          ? 'Интерактивный раунд сближения'
          : 'Правда или Действие, глубокие темы и 18+'
      }
      onBack={() => {
        if (activeGame) {
          setActiveGame(null);
        } else {
          onBack();
        }
      }}
    >
      <div className="space-y-4 pb-8 animate-fadeIn">
        {activeGame === 'household_roulette' ? (
          <HouseholdRoulette
            currentPartnerName={currentPartnerName}
            partnerName={partnerName}
            onBack={() => setActiveGame(null)}
            onAddCoupleXP={onAddCoupleXP}
            onTriggerConfetti={onTriggerConfetti}
          />
        ) : !activeGame ? (
          <div className="space-y-4">
            {tabsBar}
            <div className="grid grid-cols-2 gap-3">
              <StatTile
                icon={<Gamepad2 className="w-5 h-5" />}
                value="5"
                label="Форматов игр"
                color="gamification"
              />
              <StatTile
                icon={<Sparkles className="w-5 h-5" />}
                value="120+"
                label="Интересных тем"
                color="mood"
              />
            </div>

            <div className="space-y-2.5">
              <div
                onClick={() => {
                  triggerHaptic('selection');
                  setActiveGame('truth_dare');
                  setTdCurrentPlayer(currentPartnerName || 'Я');
                }}
                className="p-4 sm:p-5 rounded-2xl bg-[var(--surface-solid)] border border-[var(--divider)] hover:bg-[var(--surface-hover)]/50 transition-colors cursor-pointer flex items-center justify-between gap-3 group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[var(--sage-tint)] border border-[var(--sage-border)] text-[var(--sage-text)] flex items-center justify-center shrink-0">
                    <Gamepad2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-[var(--text)] group-hover:text-[var(--accent)] transition-colors">
                      Правда или Действие
                    </h4>
                    <p className="text-xs text-[var(--text-2)] mt-0.5">
                      Классическая игра с честными откровениями и милыми заданиями
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[var(--text-3)] group-hover:translate-x-0.5 transition-transform shrink-0" />
              </div>

              <div
                onClick={() => {
                  triggerHaptic('selection');
                  setActiveGame('spicy');
                  handleDrawSimpleCard('spicy');
                }}
                className="p-4 sm:p-5 rounded-2xl bg-[var(--surface-solid)] border border-[var(--divider)] hover:bg-[var(--surface-hover)]/50 transition-colors cursor-pointer flex items-center justify-between gap-3 group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[var(--surface-blush)] border border-[var(--surface-blush-border)] text-[var(--accent)] flex items-center justify-center shrink-0">
                    <Flame className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-[var(--text)] group-hover:text-[var(--accent)] transition-colors">
                      Пикантные вопросы 18+
                    </h4>
                    <p className="text-xs text-[var(--text-2)] mt-0.5">
                      Откровенные вопросы для страсти, фантазий и телесной близости
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[var(--text-3)] group-hover:translate-x-0.5 transition-transform shrink-0" />
              </div>

              <div
                onClick={() => {
                  triggerHaptic('selection');
                  setActiveGame('deep_talks');
                  handleDrawSimpleCard('deep_talks');
                }}
                className="p-4 sm:p-5 rounded-2xl bg-[var(--surface-solid)] border border-[var(--divider)] hover:bg-[var(--surface-hover)]/50 transition-colors cursor-pointer flex items-center justify-between gap-3 group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[var(--burgundy-tint)] border border-[var(--burgundy-border)] text-[var(--burgundy)] dark:text-[var(--coral)] flex items-center justify-center shrink-0">
                    <MessageCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-[var(--text)] group-hover:text-[var(--accent)] transition-colors">
                      Глубокие беседы
                    </h4>
                    <p className="text-xs text-[var(--text-2)] mt-0.5">
                      Вопросы о ценностях, мечтах, детстве и совместном будущем
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[var(--text-3)] group-hover:translate-x-0.5 transition-transform shrink-0" />
              </div>

              <div
                onClick={() => {
                  triggerHaptic('selection');
                  setActiveGame('this_or_that');
                  handleDrawSimpleCard('this_or_that');
                }}
                className="p-4 sm:p-5 rounded-2xl bg-[var(--surface-solid)] border border-[var(--divider)] hover:bg-[var(--surface-hover)]/50 transition-colors cursor-pointer flex items-center justify-between gap-3 group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[var(--taupe-tint)] border border-[var(--taupe-border)] text-[var(--taupe)] flex items-center justify-center shrink-0">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-[var(--text)] group-hover:text-[var(--accent)] transition-colors">
                      Или / Или (Выборы)
                    </h4>
                    <p className="text-xs text-[var(--text-2)] mt-0.5">
                      Быстрые весёлые дилеммы: проверьте, совпадут ли ваши вкусы
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[var(--text-3)] group-hover:translate-x-0.5 transition-transform shrink-0" />
              </div>

              <div
                onClick={() => {
                  triggerHaptic('selection');
                  setActiveGame('household_roulette');
                }}
                className="p-4 sm:p-5 rounded-2xl bg-[var(--surface-solid)] border border-[var(--divider)] hover:bg-[var(--surface-hover)]/50 transition-colors cursor-pointer flex items-center justify-between gap-3 group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[var(--stone-tint)] border border-[var(--stone-border)] text-[var(--stone)] flex items-center justify-center shrink-0">
                    <Dices className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-semibold text-[var(--text)] group-hover:text-[var(--accent)] transition-colors">
                        Рулетка честного быта
                      </h4>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[var(--surface-blush)] text-[var(--accent)] border border-[var(--surface-blush-border)]">
                        Новинка
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-2)] mt-0.5">
                      Кто моет посуду, выбирает кино или готовит кофе — честный жребий
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[var(--text-3)] group-hover:translate-x-0.5 transition-transform shrink-0" />
              </div>
            </div>
          </div>
        ) : activeGame === 'truth_dare' ? (
          <div className="bg-[var(--surface-solid)] p-5 sm:p-6 rounded-[20px] border border-[var(--divider)] relative min-h-[420px] flex flex-col justify-between">
            <div className="text-center pt-2">
              <span className="px-3 py-1 bg-[var(--stone-tint)] text-[var(--text-2)] rounded-full text-xs font-semibold">
                Правда или Действие
              </span>
              <h3 className="text-xl sm:text-2xl font-semibold text-[var(--text)] mt-3">
                Ход игрока: <span className="text-[var(--accent)]">{tdCurrentPlayer}</span>
              </h3>
            </div>

            {!tdAction ? (
              <div className="grid grid-cols-2 gap-4 my-auto py-6">
                <button
                  type="button"
                  onClick={() => handleDrawCard('truth')}
                  className="aspect-square rounded-2xl bg-[var(--sage-tint)] border-2 border-[var(--sage-border)] hover:bg-[var(--sage)] hover:text-white text-[var(--sage-text)] transition-colors flex flex-col items-center justify-center gap-2 cursor-pointer group"
                >
                  <MessageCircle className="w-8 h-8 group-hover:scale-110 transition-transform" />
                  <span className="font-semibold text-base sm:text-lg">Правда</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDrawCard('dare')}
                  className="aspect-square rounded-2xl bg-[var(--surface-blush)] border-2 border-[var(--surface-blush-border)] hover:bg-[var(--accent)] hover:text-white text-[var(--accent)] transition-colors flex flex-col items-center justify-center gap-2 cursor-pointer group"
                >
                  <Flame className="w-8 h-8 group-hover:scale-110 transition-transform" />
                  <span className="font-semibold text-base sm:text-lg">Действие</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center my-auto py-4 animate-fadeIn">
                <div
                  className={`p-6 sm:p-7 rounded-2xl border w-full max-w-sm text-center ${
                    tdAction === 'truth'
                      ? 'bg-[var(--sage)] border-[var(--sage)] text-white'
                      : 'bg-[var(--burgundy)] border-[var(--burgundy)] text-white'
                  }`}
                >
                  <div className="w-12 h-12 mx-auto rounded-full bg-white/15 flex items-center justify-center mb-3">
                    {tdAction === 'truth' ? (
                      <MessageCircle className="w-6 h-6 text-white" />
                    ) : (
                      <Flame className="w-6 h-6 text-white" />
                    )}
                  </div>
                  <p className="text-base sm:text-lg font-semibold leading-relaxed">{tdCardText}</p>
                </div>

                <div className="flex items-center gap-2.5 mt-6 w-full max-w-sm">
                  <button
                    type="button"
                    onClick={() => {
                      onAddCoupleXP(
                        tdAction === 'truth' ? 15 : 25,
                        `${tdCurrentPlayer} выполнил(а) задание (${tdAction === 'truth' ? 'Правда' : 'Действие'})`,
                        'bonus'
                      );
                      onTriggerConfetti();
                      handleNextPlayer();
                    }}
                    className="flex-1 min-h-[44px] py-3 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-semibold text-xs cursor-pointer active:scale-[0.98] transition-colors"
                  >
                    Справился (+{tdAction === 'truth' ? '15' : '25'} XP)
                  </button>
                  <button
                    type="button"
                    onClick={handleNextPlayer}
                    className="min-h-[44px] py-3 px-4 rounded-xl bg-[var(--stone-tint)] border border-[var(--stone-border)] font-semibold text-[var(--text)] hover:bg-[var(--surface-hover)] text-xs cursor-pointer active:scale-[0.98] transition-colors"
                  >
                    Пропустить
                  </button>
                </div>
              </div>
            )}

            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => setActiveGame(null)}
                className="text-xs text-[var(--text-2)] hover:text-[var(--text)] font-semibold cursor-pointer"
              >
                ← Выбрать другую игру
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-[var(--surface-solid)] p-5 sm:p-6 rounded-[20px] border border-[var(--divider)] relative min-h-[420px] flex flex-col justify-between">
            <div className="text-center pt-2">
              <span className="px-3 py-1 bg-[var(--stone-tint)] text-[var(--text-2)] rounded-full text-xs font-semibold">
                {activeGame === 'deep_talks'
                  ? 'Глубокие беседы'
                  : activeGame === 'spicy'
                  ? 'Пикантные вопросы 18+'
                  : 'Или / Или'}
              </span>
            </div>

            <div className="flex flex-col items-center justify-center my-auto py-4 animate-fadeIn">
              <div
                className={`p-6 sm:p-8 rounded-2xl border w-full max-w-sm text-center ${
                  activeGame === 'deep_talks'
                    ? 'bg-[var(--burgundy-tint)] border-[var(--burgundy-border)]'
                    : activeGame === 'spicy'
                    ? 'bg-[var(--surface-blush)] border-[var(--surface-blush-border)]'
                    : 'bg-[var(--taupe-tint)] border-[var(--taupe-border)]'
                }`}
              >
                <div
                  className={`w-12 h-12 mx-auto rounded-xl flex items-center justify-center mb-4 text-white ${
                    activeGame === 'deep_talks'
                      ? 'bg-[var(--burgundy)]'
                      : activeGame === 'spicy'
                      ? 'bg-[var(--accent)]'
                      : 'bg-[var(--taupe)]'
                  }`}
                >
                  {activeGame === 'deep_talks' ? (
                    <MessageCircle className="w-6 h-6" />
                  ) : activeGame === 'spicy' ? (
                    <Flame className="w-6 h-6" />
                  ) : (
                    <Sparkles className="w-6 h-6" />
                  )}
                </div>

                <p className="text-base sm:text-lg font-semibold text-[var(--text)] leading-relaxed min-h-[80px] flex items-center justify-center">
                  {simpleGameText}
                </p>
              </div>

              <div className="flex flex-col gap-2.5 mt-6 w-full max-w-sm">
                <button
                  type="button"
                  onClick={() => {
                    onAddCoupleXP(5, 'Ответили на вопрос в игре', 'bonus');
                    triggerHaptic('light');
                    if (activeGame !== null) {
                      handleDrawSimpleCard(activeGame as 'deep_talks' | 'spicy' | 'this_or_that');
                    }
                  }}
                  className="w-full min-h-[44px] py-3.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-semibold text-xs cursor-pointer active:scale-[0.98] transition-colors"
                >
                  Следующий вопрос (+5 XP)
                </button>
                <button
                  type="button"
                  onClick={() => setActiveGame(null)}
                  className="w-full min-h-[44px] py-2.5 rounded-xl bg-[var(--stone-tint)] text-[var(--text-2)] hover:text-[var(--text)] text-xs font-semibold cursor-pointer transition-colors"
                >
                  Закончить раунд
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </PageLayout>
  );
};
