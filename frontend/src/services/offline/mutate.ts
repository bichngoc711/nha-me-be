import { newTempId } from '../../utils/uuid';
import { cache } from './cache';
import { outbox, OutboxItem } from './outbox';
import { flush } from './syncEngine';

type Rec = Record<string, any>;
export const idOf = (r: Rec) => {
  const v = r?.ID ?? r?.id;
  return v == null ? undefined : String(v);
};

export async function offlineCreate(o: { url: string; body: Rec; cacheKey: string }) {
  const tempId = newTempId();
  const local = { ...o.body, ID: tempId, id: tempId };
  await cache.update<Rec[]>(o.cacheKey, (old) => [local, ...(old ?? [])]);
  await outbox.enqueue({ method: 'POST', url: o.url, body: o.body, entityId: tempId });
  flush();
  return local;
}

export async function offlineCreateChecked(o: { url: string; body: Rec; cacheKey: string }) {
  const local = await offlineCreate(o);
  await flush();

  const rejected = (await outbox.getAll()).find(
    (x) => x.method === 'POST' && x.entityId === local.ID && x.status === 'failed',
  );
  if (rejected) {
    await outbox.remove(rejected.id);
    await cache.update<Rec[]>(o.cacheKey, (old) => (old ?? []).filter((r) => idOf(r) !== local.ID));
    throw new Error(rejected.error ?? 'Máy chủ từ chối dữ liệu này.');
  }
  return local;
}

export async function offlineUpdate(o: {
  url: string;
  id: string;
  body: Rec;
  cacheKey: string;
  detailKey?: string;
}) {
  await cache.update<Rec[]>(o.cacheKey, (old) =>
    (old ?? []).map((r) => (idOf(r) === o.id ? { ...r, ...o.body } : r)),
  );
  if (o.detailKey) {
    await cache.update<Rec>(o.detailKey, (old) => ({ ...(old ?? {}), ...o.body }));
  }
  await outbox.enqueue({
    method: 'PUT',
    url: `${o.url}/${o.id}`,
    body: { ...o.body, ID: o.id },
    entityId: o.id,
  });
  flush();
  return { ...o.body, ID: o.id, id: o.id };
}

export async function offlineRemove(o: {
  url: string;
  id: string;
  cacheKey: string;
  detailKey?: string;
}) {
  await cache.update<Rec[]>(o.cacheKey, (old) => (old ?? []).filter((r) => idOf(r) !== o.id));
  if (o.detailKey) await cache.remove(o.detailKey);
  await outbox.enqueue({ method: 'DELETE', url: `${o.url}/${o.id}`, entityId: o.id });
  flush();
}

export async function offlineRaw(o: {
  method: OutboxItem['method'];
  url: string;
  body?: Rec;
  entityId?: string;
  apply?: () => Promise<void>;
}) {
  if (o.apply) await o.apply();
  await outbox.enqueue({ method: o.method, url: o.url, body: o.body, entityId: o.entityId });
  flush();
}