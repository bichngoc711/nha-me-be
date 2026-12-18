import { storage } from './storage';

const KEY = 'offline:idmap';
const TEMP = /tmp_[0-9a-f-]+/g;
let map: Record<string, string | number> = {};
let loaded = false;

async function load() {
  if (!loaded) {
    map = (await storage.get<Record<string, string | number>>(KEY)) ?? {};
    loaded = true;
  }
}

export const idMap = {
  async set(temp: string, real: string | number) {
    await load();
    map[temp] = real;
    await storage.set(KEY, map);
  },
  async resolveUrl(url: string) {
    await load();
    return url.replace(TEMP, (m) => String(map[m] ?? m));
  },
  async resolveBody<T>(body: T): Promise<T> {
    await load();
    const walk = (v: any): any => {
      if (typeof v === 'string' && map[v] !== undefined) return map[v];
      if (Array.isArray(v)) return v.map(walk);
      if (v && typeof v === 'object') {
        return Object.fromEntries(Object.entries(v).map(([a, b]) => [a, walk(b)]));
      }
      return v;
    };
    return walk(body);
  },
  hasUnresolved(s: string) {
    return /tmp_[0-9a-f-]+/.test(s);
  },
  reset() {
    map = {};
    loaded = false;
  },
};