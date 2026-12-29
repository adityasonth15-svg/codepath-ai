export interface SafeJsonResult<T = Record<string, unknown>> {
  ok: boolean;
  status: number;
  data: T | null;
  error?: string;
}

/**
 * Parses a fetch Response as JSON without throwing raw SyntaxError messages
 * when a proxy or gateway returns an HTML error page (e.g. 502/504 timeout).
 */
export async function parseJsonResponse<T = Record<string, unknown>>(
  res: Response,
  fallbackError = 'Server returned an unexpected response. Please try again.'
): Promise<SafeJsonResult<T>> {
  let raw = '';
  try {
    raw = await res.text();
  } catch {
    return { ok: false, status: res.status, data: null, error: fallbackError };
  }

  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      ok: res.ok,
      status: res.status,
      data: null,
      error: res.ok ? undefined : `${fallbackError} (HTTP ${res.status})`,
    };
  }

  let parsed: unknown = null;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    const looksLikeHtml =
      trimmed.startsWith('<') ||
      (res.headers.get('content-type') ?? '').toLowerCase().includes('text/html');
    const message = looksLikeHtml
      ? res.status === 504 || res.status === 502 || res.status === 503
        ? 'The server took too long to respond or is temporarily busy. Please try again in a moment.'
        : `Server returned an unexpected HTML response (HTTP ${res.status}). Please retry in a moment.`
      : `${fallbackError} (HTTP ${res.status})`;
    return { ok: false, status: res.status, data: null, error: message };
  }

  if (!res.ok) {
    const errField =
      parsed && typeof parsed === 'object' && 'error' in parsed
        ? (parsed as { error?: unknown }).error
        : undefined;
    return {
      ok: false,
      status: res.status,
      data: parsed as T,
      error: typeof errField === 'string' && errField.trim() ? errField : fallbackError,
    };
  }

  return { ok: true, status: res.status, data: parsed as T };
}
