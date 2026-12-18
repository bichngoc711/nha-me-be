export const decodeJwtPayload = (token: string): Record<string, any> | null => {
  try {
    const part = token.split('.')[1];
    if (!part) return null;
    const base64 = part.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    return JSON.parse(atob(padded));
  } catch {
    return null;
  }
};

const EXPIRY_SKEW_SEC = 30;
export const isTokenExpired = (token?: string | null, nowMs: number = Date.now()): boolean => {
  if (!token) return true;
  const exp = Number(decodeJwtPayload(token)?.exp);
  if (!Number.isFinite(exp)) return false;
  return nowMs / 1000 >= exp - EXPIRY_SKEW_SEC;
};
