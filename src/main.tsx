import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';
import { ErrorBoundary } from './components/ErrorBoundary';
import { initServiceWorker } from './utils/pushManager';

// Bounded, noise-filtered client error reporting (replaces legacy inline script in index.html)
if (typeof window !== 'undefined') {
  let reportedCount = 0;
  const MAX_REPORTS_PER_SESSION = 5;
  const IGNORED_PATTERNS = /ResizeObserver loop|Script error\.?|Extension context invalidated/i;

  const reportClientError = (payload: Record<string, unknown>) => {
    if (reportedCount >= MAX_REPORTS_PER_SESSION) return;
    const msg = typeof payload.message === 'string' ? payload.message : '';
    if (!msg || IGNORED_PATTERNS.test(msg)) return;
    reportedCount += 1;
    fetch('/api/log-error', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).catch(() => {});
  };

  window.addEventListener('error', (event) => {
    reportClientError({
      type: 'error',
      message: event.message,
      filename: event.filename,
      lineno: event.lineno,
      colno: event.colno,
      stack: event.error instanceof Error ? event.error.stack : undefined,
    });
  });

  window.addEventListener('unhandledrejection', (event) => {
    const reason = event.reason;
    const message = reason instanceof Error ? reason.message : String(reason || 'Unhandled rejection');
    console.warn('[Loop Safe Handler] Handled rejection:', reason);
    reportClientError({
      type: 'unhandledrejection',
      message,
      stack: reason instanceof Error ? reason.stack : undefined,
    });
  });
}

const rootElement = document.getElementById('root');
if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <ErrorBoundary variant="app">
        <App />
      </ErrorBoundary>
    </StrictMode>,
  );
}

// Register service worker asynchronously only outside cross-origin iframes
if (typeof window !== 'undefined') {
  window.addEventListener('load', () => {
    try {
      if (window.self === window.top) {
        initServiceWorker().catch(() => {});
      }
    } catch {
      // ignore cross-origin iframe restriction
    }
  });
}
