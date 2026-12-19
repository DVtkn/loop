import React, { useState, useEffect } from 'react';
import { Share, PlusSquare, X, Smartphone, Download } from 'lucide-react';
import { isIOSDevice, isStandaloneApp, safeGetStorage, safeSetStorage } from '../utils/safeStorage.ts';
import { triggerHaptic } from '../utils/haptics.ts';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface IOSInstallPromptProps {
  forceOpen?: boolean;
  onClose?: () => void;
}

export const IOSInstallPrompt: React.FC<IOSInstallPromptProps> = ({ forceOpen = false, onClose }) => {
  const [isIOS, setIsIOS] = useState<boolean>(false);
  const [isStandalone, setIsStandalone] = useState<boolean>(false);
  const [dismissed, setDismissed] = useState<boolean>(false);
  const [showFullModal, setShowFullModal] = useState<boolean>(forceOpen);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    try {
      setIsIOS(isIOSDevice());
      setIsStandalone(isStandaloneApp());
      const wasDismissed = safeGetStorage('together_ios_prompt_dismissed', false);
      if (wasDismissed && !forceOpen) {
        setDismissed(true);
      }
    } catch {
      // safe fallback
    }
  }, [forceOpen]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setIsStandalone(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  useEffect(() => {
    setShowFullModal(Boolean(forceOpen));
  }, [forceOpen]);

  const handleDismiss = () => {
    setShowFullModal(false);
    if (!forceOpen) {
      setDismissed(true);
      safeSetStorage('together_ios_prompt_dismissed', true);
    }
    if (onClose) onClose();
  };

  const handleNativeInstall = async () => {
    if (!deferredPrompt) {
      setShowFullModal(true);
      return;
    }
    triggerHaptic('selection');
    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
      }
    } catch {
      // fallback silently
    }
  };

  const canInstallNative = Boolean(deferredPrompt) && !isStandalone && !dismissed;
  const canShowIOS = isIOS && !isStandalone && !dismissed;
  const isVisible = forceOpen || canInstallNative || canShowIOS;

  if (!isVisible) return null;

  return (
    <>
      {!showFullModal && (
        <aside
          aria-label="Установка приложения"
          className="w-full bg-[var(--surface-blush)] border-b border-[var(--surface-blush-border)] px-3 py-0.5 sm:px-4 sm:py-1.5 z-20"
        >
          <div className="max-w-4xl mx-auto flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                if (canInstallNative) {
                  void handleNativeInstall();
                } else {
                  triggerHaptic('selection');
                  setShowFullModal(true);
                }
              }}
              className="flex items-center gap-2 min-w-0 flex-1 min-h-[34px] text-left cursor-pointer"
            >
              <div className="w-6 h-6 rounded-lg bg-[var(--surface-solid)] border border-[var(--surface-blush-border)] text-[var(--accent)] flex items-center justify-center shrink-0">
                {canInstallNative ? <Download className="w-3 h-3" /> : <Smartphone className="w-3 h-3" />}
              </div>
              <div className="min-w-0 flex items-center gap-2 flex-wrap">
                <span className="text-[11px] sm:text-xs font-semibold text-[var(--text)] leading-tight truncate">
                  {canInstallNative ? 'Установить Loop на устройство' : 'Добавьте на экран «Домой»'}
                </span>
                <span className="text-[11px] text-[var(--text-2)] hidden sm:inline">
                  Полноэкранный режим и быстрый запуск
                </span>
              </div>
            </button>

            <div className="flex items-center gap-0.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (canInstallNative) {
                    void handleNativeInstall();
                  } else {
                    triggerHaptic('selection');
                    setShowFullModal(true);
                  }
                }}
                className="text-[11px] sm:text-xs font-semibold text-[var(--accent)] hover:underline px-2 py-1 min-h-[34px] whitespace-nowrap flex items-center cursor-pointer"
              >
                {canInstallNative ? 'Установить' : 'Инструкция'}
              </button>
              <button
                type="button"
                onClick={handleDismiss}
                className="w-8 h-8 rounded-full hover:bg-[var(--surface-2)] text-[var(--text-2)] hover:text-[var(--text)] flex items-center justify-center transition-colors shrink-0 cursor-pointer active:scale-95"
                aria-label="Закрыть"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </aside>
      )}

      {showFullModal && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end sm:justify-center items-center">
          <div
            onClick={handleDismiss}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity animate-fadeIn"
          />

          <div className="relative z-10 w-full max-w-md bg-[var(--surface-solid)] rounded-t-[32px] sm:rounded-3xl p-5 sm:p-6 border border-[var(--divider)] shadow-2xl space-y-4 animate-slideUp pb-[max(1.25rem,calc(env(safe-area-inset-bottom,0px)+1rem))]">
            <div className="w-10 h-1 rounded-full bg-[var(--divider)] mx-auto sm:hidden mb-1 shrink-0" />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-rose-500/15 text-[var(--accent)] flex items-center justify-center shrink-0">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-base text-[var(--text)]">
                    Добавьте на экран «Домой»
                  </h4>
                  <p className="text-xs text-[var(--text-2)]">
                    Работает на весь экран как нативное приложение
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleDismiss}
                className="w-10 h-10 min-w-[40px] min-h-[40px] rounded-full bg-[var(--surface-2)] text-[var(--text-2)] hover:text-[var(--text)] flex items-center justify-center cursor-pointer transition-colors"
                aria-label="Закрыть"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-[var(--surface-2)] border border-[var(--divider)] space-y-3 text-xs">
              <div className="flex items-center gap-3 text-[var(--text)]">
                <span className="w-6 h-6 rounded-full bg-[var(--surface-solid)] text-[var(--accent)] flex items-center justify-center font-bold text-xs shrink-0 shadow-xs border border-[var(--accent)]/20">
                  1
                </span>
                <span>
                  Нажмите кнопку <strong className="font-bold">«Поделиться»</strong> внизу экрана Safari{' '}
                  <Share className="w-3.5 h-3.5 inline-block text-[var(--accent)] -mt-0.5 ml-0.5" />
                </span>
              </div>

              <div className="flex items-center gap-3 text-[var(--text)]">
                <span className="w-6 h-6 rounded-full bg-[var(--surface-solid)] text-[var(--accent)] flex items-center justify-center font-bold text-xs shrink-0 shadow-xs border border-[var(--accent)]/20">
                  2
                </span>
                <span>
                  Прокрутите вниз и выберите <strong className="font-bold">«На экран „Домой“»</strong>{' '}
                  <PlusSquare className="w-3.5 h-3.5 inline-block text-[var(--accent)] -mt-0.5 ml-0.5" />
                </span>
              </div>

              <div className="flex items-center gap-3 text-[var(--text)]">
                <span className="w-6 h-6 rounded-full bg-[var(--surface-solid)] text-[var(--accent)] flex items-center justify-center font-bold text-xs shrink-0 shadow-xs border border-[var(--accent)]/20">
                  3
                </span>
                <span>
                  Нажмите <strong className="text-[var(--accent)] font-bold">«Добавить»</strong> в правом верхнем углу
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDismiss}
              className="w-full min-h-[44px] py-3 rounded-2xl bg-[var(--accent)] text-white font-bold text-sm shadow-md transition-all active:scale-98 cursor-pointer"
            >
              Понятно
            </button>
          </div>
        </div>
      )}
    </>
  );
};
