/**
 * @file: src/utils/api.ts
 * @description: Безопасный сетевой клиент для вызовов Express REST API приложения Loop.
 * @responsibilities:
 *  - Автоматическая подстановка JWT токена (loop_auth_token) в заголовок Authorization
 *  - Безопасное URI-кодирование путей с кириллицей и спецсимволами во избежание 400/401 ошибок синтаксиса GFE
 *  - Обработка 401 Unauthorized с очисткой недействительного токена и оповещением loop:auth_unauthorized
 */

import { safeGetStorage, safeSetStorage } from './safeStorage.ts';

export const API_BASE = (import.meta.env.VITE_API_BASE || import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

function getCleanToken(): string | null {
  const rawToken = safeGetStorage<string | null>('loop_auth_token', null);
  if (!rawToken || typeof rawToken !== 'string') return null;
  const trimmed = rawToken.trim();
  if (trimmed === '' || trimmed === 'null' || trimmed === 'undefined') return null;
  return trimmed;
}

export async function apiFetch(resource: RequestInfo | URL, config?: RequestInit): Promise<Response> {
  const token = getCleanToken();
  
  let targetResource: RequestInfo | URL = resource;
  if (typeof resource === 'string') {
    let urlStr = resource;
    if (urlStr.startsWith('/api')) {
      urlStr = `${API_BASE}${urlStr}`;
    }
    // Защита от синтаксических ошибок HTTP URI (кириллица, спецсимволы, пробелы)
    try {
      if (/[^\x00-\x7F\s]/.test(urlStr) || urlStr.includes(' ')) {
        urlStr = encodeURI(urlStr);
      }
    } catch {
      // Fallback
    }
    targetResource = urlStr;
  }

  if (token && typeof targetResource === 'string' && (targetResource.startsWith('/api') || (API_BASE && targetResource.startsWith(API_BASE)))) {
    config = config || {};
    const headers = new Headers(config.headers || {});
    if (!headers.has('Authorization')) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    config.headers = headers;
  }

  const response = await fetch(targetResource, config);

  // Если сервер вернул 401 и токен использовался — токен недействителен или сессия завершена
  if (response.status === 401 && token) {
    safeSetStorage('loop_auth_token', null);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('loop:auth_unauthorized', {
          detail: { url: typeof targetResource === 'string' ? targetResource : 'api' },
        })
      );
    }
  }
  
  return response;
}
