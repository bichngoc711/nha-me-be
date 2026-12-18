import { cachedGet } from '../services/offline/cachedGet';
import { offlineCreate, offlineRemove } from '../services/offline/mutate';
import { flush } from '../services/offline/syncEngine';
import { http, toList } from './http';
import { EP } from './endpoints';

export type MotherDiaryDto = Record<string, any>;

const key = (userID: string) => `motherDiary:${userID}`;

export const motherDiaryApi = {
  listOfUser: async (userID: string) => {
    await flush();
    return cachedGet(key(userID), async () =>
      toList<MotherDiaryDto>(await http.get(EP.mothers.diaryOfUser(userID))),
    );
  },

  remove: (userID: string, id: string) => offlineRemove({ url: EP.mothers.diaryRoot, id, cacheKey: key(userID) }),

  create: (body: { datetime: string; content: string; userID: string }) =>
    offlineCreate({ url: EP.mothers.diaryRoot, body, cacheKey: key(body.userID) }),
};