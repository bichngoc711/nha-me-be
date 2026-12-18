export const MAX_RETRY = 5;

export type FailureDecision =
  | { kind: 'keep-and-stop' }
  | { kind: 'done' }
  | { kind: 'retry-later'; retryCount: number; status: 'pending' | 'failed'; error: string }
  | { kind: 'fail'; retryCount: number; error: string };

export const messageOf = (raw: unknown, fallback = 'Lỗi không xác định'): string => {
  if (Array.isArray(raw)) return raw.map(String).join('; ') || fallback;
  if (raw == null || raw === '') return fallback;
  return String(raw);
};

export const isRouteMissing = (message: unknown) => /^cannot\s/i.test(messageOf(message, ''));

export function decideFailure(i: {
  method: string;
  retryCount: number;
  isNetworkError: boolean;
  status?: number;
  message?: unknown;
}): FailureDecision {
  const { method, retryCount, isNetworkError, status } = i;
  const error = messageOf(i.message);

  if (isNetworkError || status === 401) return { kind: 'keep-and-stop' };
  if (method === 'DELETE' && status === 404 && !isRouteMissing(i.message)) return { kind: 'done' };

  if (status && status >= 500) {
    const next = retryCount + 1;
    return { kind: 'retry-later', retryCount: next, status: next >= MAX_RETRY ? 'failed' : 'pending', error };
  }

  return { kind: 'fail', retryCount: retryCount + 1, error };
}
