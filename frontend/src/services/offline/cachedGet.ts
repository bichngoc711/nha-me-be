import { cache } from './cache';
import { freshness } from './freshness';
import { isOnline } from './network';
import { outbox } from './outbox';
import { flush } from './syncEngine';

const inflight = new Map<string, Promise<unknown>>();

async function load<T>(key: string, fetcher: () => Promise<T>, ttl: number): Promise<T> {
  if (ttl > 0 && freshness.isFresh(key, ttl)) {
    const hit = await cache.get<T>(key);
    if (hit !== null) return hit;
  }

  if (await isOnline()) {
    if ((await outbox.count()) > 0) {
      flush();
      const local = await cache.get<T>(key);
      if (local !== null) return local;
    }

    try {
      const before = freshness.version(key);
      const fresh = await fetcher();
      const untouched = freshness.version(key) === before;
      const saving = cache.set(key, fresh);
      const after = freshness.version(key);
      await saving;
      if (ttl > 0 && untouched && freshness.version(key) === after) freshness.mark(key);
      return fresh;
    } catch (e: any) {
      const status: number | undefined = e?.response?.status;
      if (status && status >= 400 && status < 500) throw e;

      const stale = await cache.get<T>(key);
      if (stale !== null) return stale;
      throw e;
    }
  }

  const cached = await cache.get<T>(key);
  if (cached !== null) return cached;
  throw new Error('Cần kết nối mạng để tải dữ liệu lần đầu.');
}

export function cachedGet<T>(key: string, fetcher: () => Promise<T>, ttl = 0): Promise<T> {
  const running = inflight.get(key) as Promise<T> | undefined;
  if (running) return running;
  const p = load(key, fetcher, ttl).finally(() => inflight.delete(key));
  inflight.set(key, p);
  return p;
}
