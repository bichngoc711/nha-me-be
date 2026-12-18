import { getUserId } from '../../api/session';
import { freshness } from './freshness';
import { withLock } from './lock';
import { storage } from './storage';

const k = (key: string) => `cache:${getUserId() ?? 'anon'}:${key}`;

export const cache = {
  get: <T>(key: string) => storage.get<T>(k(key)),
  set: (key: string, data: unknown) => {
    freshness.drop(key);
    return withLock(() => storage.set(k(key), data));
  },
  remove: (key: string) => {
    freshness.drop(key);
    return withLock(() => storage.remove(k(key)));
  },
  update: <T>(key: string, fn: (old: T | null) => T) => {
    freshness.drop(key);
    return withLock(async () => {
      const full = k(key);
      const old = await storage.get<T>(full);
      await storage.set(full, fn(old));
      freshness.drop(key);
    });
  },
};