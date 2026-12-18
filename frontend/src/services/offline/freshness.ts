import { getUserId } from '../../api/session';
import { offlineEvents } from './events';

export const FRESH_MS = 5000;
export const REFERENCE_MS = 10 * 60 * 1000;

const stamps = new Map<string, number>();
const versions = new Map<string, number>();

const scoped = (key: string) => `${getUserId() ?? 'anon'}:${key}`;

offlineEvents.subscribe((kind) => {
  if (kind === 'synced') stamps.clear();
});

export const freshness = {
  version: (key: string) => versions.get(scoped(key)) ?? 0,
  isFresh: (key: string, ttl: number) => {
    const at = stamps.get(scoped(key));
    return at !== undefined && Date.now() - at < ttl;
  },
  mark: (key: string) => {
    stamps.set(scoped(key), Date.now());
  },
  drop: (key: string) => {
    const s = scoped(key);
    versions.set(s, (versions.get(s) ?? 0) + 1);
    stamps.delete(s);
  },
  clear: () => stamps.clear(),
};
