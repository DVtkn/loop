import React, { Component, ReactNode, ErrorInfo } from 'react';
import { RefreshCw, Sparkles } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
  variant?: 'app' | 'view';
  resetKey?: string | number;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, error: undefined });
    }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('[Loop ErrorBoundary]', error, errorInfo);
  }

  private handleRetry = () => {
    this.setState({ hasError: false, error: undefined });
  };

  private handleReload = () => {
    this.setState({ hasError: false, error: undefined });
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const isView = this.props.variant === 'view';

    return (
      <div
        role="alert"
        className={
          isView
            ? 'flex-1 flex flex-col items-center justify-center p-6 text-center min-h-[320px]'
            : 'min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col items-center justify-center p-6 text-center'
        }
      >
        <div className="w-16 h-16 rounded-2xl bg-[var(--accent-light)] text-[var(--accent)] flex items-center justify-center mb-4 border border-[var(--accent)]/20">
          <Sparkles className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-[var(--text)] mb-2">
          {isView ? 'Не удалось отобразить раздел' : 'Loop • Гармония пары'}
        </h2>
        <p className="text-sm text-[var(--text-2)] max-w-sm mb-6">
          {isView
            ? 'Произошла небольшая техническая заминка. Попробуйте обновить этот экран.'
            : 'Произошла небольшая заминка при загрузке. Нажмите кнопку ниже для обновления.'}
        </p>
        <div className="flex items-center gap-3">
          {isView && (
            <button
              type="button"
              onClick={this.handleRetry}
              className="min-h-[44px] px-5 py-2.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-semibold rounded-xl text-sm transition-colors shadow-md inline-flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              Повторить
            </button>
          )}
          <button
            type="button"
            onClick={this.handleReload}
            className={
              isView
                ? 'min-h-[44px] px-5 py-2.5 bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--text)] font-semibold rounded-xl text-sm transition-colors border border-[var(--divider)] cursor-pointer'
                : 'min-h-[44px] px-5 py-2.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-semibold rounded-xl text-sm transition-colors shadow-md cursor-pointer'
            }
          >
            Перезагрузить приложение
          </button>
        </div>
      </div>
    );
  }
}
