import { http } from '../../api/http';
import { getUserId } from '../../api/session';
import { isTempId } from '../../utils/uuid';
import { offlineEvents } from './events';
import { idMap } from './idMap';
import { isNetworkError, isOnline } from './network';
import { outbox } from './outbox';
import { decideFailure } from './syncPolicy';

const extractId = (data: any) =>
  data?.data?.ID ?? data?.data?.id ?? data?.ID ?? data?.id ?? null;

async function run() {
  if (!getUserId()) return;
  if (!(await isOnline())) return;

  let synced = false;

  for (;;) {
    const item = await outbox.claimNext();
    if (!item) break;


    const url = await idMap.resolveUrl(item.url);
    const body = item.body === undefined ? undefined : await idMap.resolveBody(item.body);

    if (
      idMap.hasUnresolved(url) ||
      (body !== undefined && idMap.hasUnresolved(JSON.stringify(body)))
    ) {
      await outbox.patch(item.id, { status: 'failed', error: 'Bản ghi liên quan chưa được đồng bộ' });
      continue;
    }

    
    try {
      const res = await http.request({ method: item.method, url, data: body });

      if (item.method === 'POST' && item.entityId && isTempId(item.entityId)) {
        const real = extractId(res.data);
        if (real != null) await idMap.set(item.entityId, real);
        else console.warn('[sync] POST thành công nhưng không đọc được ID từ response:', url);
      }

      await outbox.remove(item.id);
      synced = true;
    } catch (e: any) {
      if (__DEV__) {
        console.log('[SYNC FAIL]', item.method, url, '| status =', e?.response?.status);
      }

      const d = decideFailure({
        method: item.method,
        retryCount: item.retryCount,
        isNetworkError: isNetworkError(e),
        status: e?.response?.status,
        message: e?.response?.data?.message ?? e?.message,
      });

      if (d.kind === 'keep-and-stop') {
        await outbox.patch(item.id, { status: 'pending' });
        break;
      }
      if (d.kind === 'done') {
        await outbox.remove(item.id);
        synced = true;
        continue;
      }
      if (d.kind === 'retry-later') {
        await outbox.patch(item.id, { status: d.status, retryCount: d.retryCount, error: d.error });
        break;
      }
      await outbox.patch(item.id, { status: 'failed', retryCount: d.retryCount, error: d.error });
    }
  }

  if (synced) offlineEvents.emit('synced');
}

let running: Promise<void> | null = null;
let again = false;

export function flush(): Promise<void> {
  if (running) {
    again = true;
    return running;
  }
  running = (async () => {
    do {
      again = false;
      await run().catch((e) => console.warn('[sync] lỗi:', e));
    } while (again);
  })().finally(() => {
    running = null;
  });
  return running;
}