import { getUserId } from '../../api/session';
import { isTempId } from '../../utils/uuid';
import { offlineEvents } from './events';
import { withLock } from './lock';
import { storage } from './storage';

export type OutboxItem = {
  id: string;
  method: 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  url: string;
  body?: any;
  entityId?: string;
  createdAt: number;
  retryCount: number;
  status: 'pending' | 'sending' | 'failed';
  error?: string;
};

const key = () => `offline:outbox:${getUserId() ?? 'anon'}`;

const R = '/users/scheduled-tasks';
const fixUrl = (x: OutboxItem): string => {
  let u = x.url.replace(`${R}/tasks/`, `${R}/`).replace(`${R}/task/`, `${R}/`);
  if (x.method === 'POST') {
    if (u.endsWith(`${R}/task`)) u = u.slice(0, -5);
    else if (u.endsWith(R) && x.body?.date && !x.body?.title) u = `${u}/day`;
  }
  return u;
};

const migrate = (list: OutboxItem[]): OutboxItem[] =>
  list.map((x) => {
    const url = fixUrl(x);
    if (url === x.url) return x;
    return { ...x, url, status: x.status === 'failed' ? 'pending' : x.status, retryCount: 0, error: undefined };
  });

const load = async () => migrate((await storage.get<OutboxItem[]>(key())) ?? []);
let counted: { k: string; n: number } | null = null;
const pendingOf = (list: OutboxItem[]) => list.filter((x) => x.status !== 'failed').length;
const save = (list: OutboxItem[]) => {
  counted = { k: key(), n: pendingOf(list) };
  return storage.set(key(), list);
};
const newId = () => `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

export const outbox = {
  getAll: load,

  async enqueue(it: Omit<OutboxItem, 'id' | 'createdAt' | 'retryCount' | 'status' | 'error'>) {
    await withLock(async () => {
      let list = await load();
      const temp = it.entityId && isTempId(it.entityId) ? it.entityId : null;

      if (temp) {
        const create = list.find((x) => x.method === 'POST' && x.entityId === temp);
        if (create && create.status === 'pending') {
          if (it.method === 'PUT' || it.method === 'PATCH') {
            const { ID, id, ...rest } = it.body ?? {};
            create.body = { ...create.body, ...rest };
            await save(list);
            return;
          }
          if (it.method === 'DELETE') {
            list = list.filter(
              (x) => x.entityId !== temp && !JSON.stringify([x.url, x.body]).includes(temp),
            );
            await save(list);
            return;
          }
        }
      }
      list.push({ ...it, id: newId(), createdAt: Date.now(), retryCount: 0, status: 'pending' });
      await save(list);
    });
    offlineEvents.emit('outbox');
  },

  claimNext: () =>
    withLock(async () => {
      const list = await load();
      const item = list.find((x) => x.status === 'pending');
      if (!item) return null;
      item.status = 'sending';
      await save(list);
      return { ...item };
    }),

  async remove(id: string) {
    await withLock(async () => save((await load()).filter((x) => x.id !== id)));
    offlineEvents.emit('outbox');
  },

  async patch(id: string, p: Partial<OutboxItem>) {
    await withLock(async () => save((await load()).map((x) => (x.id === id ? { ...x, ...p } : x))));
    offlineEvents.emit('outbox');
  },

  async resetSending() {
    await withLock(async () =>
      save((await load()).map((x) => (x.status === 'sending' ? { ...x, status: 'pending' as const } : x))),
    );
  },

  async retryFailed() {
    await withLock(async () =>
      save(
        (await load()).map((x) =>
          x.status === 'failed' ? { ...x, status: 'pending' as const, retryCount: 0, error: undefined } : x,
        ),
      ),
    );
    offlineEvents.emit('outbox');
  },

  async discardFailed() {
    await withLock(async () => save((await load()).filter((x) => x.status !== 'failed')));
    offlineEvents.emit('outbox');
  },

  async count() {
    if (counted && counted.k === key()) return counted.n;
    const n = pendingOf(await load());
    counted = { k: key(), n };
    return n;
  },
  async failedCount() {
    return (await load()).filter((x) => x.status === 'failed').length;
  },
};