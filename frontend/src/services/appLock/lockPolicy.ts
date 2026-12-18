
export const GRACE_MS = 30_000; 

export function shouldLock(o: {
  enabled: boolean;
  signedIn: boolean;
  backgroundedAt: number | null;
  now: number;
  graceMs?: number;
}): boolean {
  if (!o.enabled || !o.signedIn || o.backgroundedAt === null) return false;
  return o.now - o.backgroundedAt >= (o.graceMs ?? GRACE_MS);
}
