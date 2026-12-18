import { cachedGet } from '../services/offline/cachedGet';
import { FRESH_MS, REFERENCE_MS } from '../services/offline/freshness';
import { offlineCreate, offlineRemove, offlineUpdate } from '../services/offline/mutate';
import { flush } from '../services/offline/syncEngine';
import { http, toList } from './http';
import { EP } from './endpoints';

export type Rec = Record<string, any>;

const URL = EP.children.growthRoot;
const key = (childID: string) => `growth:${childID}`;

export const growthApi = {
  listOfChild: async (childID: string) => {
    await flush();
    return cachedGet(
      key(childID),
      async () => toList<Rec>(await http.get(EP.children.growth(childID))),
      FRESH_MS,
    );
  },

  create: (body: Rec) => offlineCreate({ url: URL, body, cacheKey: key(body.childID) }),

  update: (id: string, body: Rec, childID?: string) =>
    offlineUpdate({ url: URL, id, body, cacheKey: key(childID ?? body.childID) }),

  remove: (id: string, childID: string) =>
    offlineRemove({ url: URL, id, cacheKey: key(childID) }),

  // Bảng chuẩn WHO lấy từ backend. Backend không sắp xếp nên sắp theo tháng tuổi ở đây.
  whoReferences: (gender: string): Promise<Rec[]> =>
    cachedGet(
      `who:v2:${gender}`,
      async () =>
        toList<Rec>(await http.get(EP.medical.whoGrowth, { params: { gender } })).sort(
          (a, b) => Number(a.monthOld) - Number(b.monthOld),
        ),
      REFERENCE_MS,
    ),
};
