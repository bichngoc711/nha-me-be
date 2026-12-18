import { cachedGet } from '../services/offline/cachedGet';
import { FRESH_MS, REFERENCE_MS } from '../services/offline/freshness';
import { offlineCreateChecked, offlineRemove, offlineUpdate } from '../services/offline/mutate';
import { api } from './client';
import { EP } from './endpoints';
import { toArray } from './utils';
import { flattenInjections } from '../utils/recommendations';

export type VaccinationRecordDto = {
  id?: string;
  ID?: string;
  name: string;
  purpose: string;
  status: string;
  vaccinatorName: string;
  medicalContactPhoneNumber: string;
  note: string;
  childID: string;
  injectionDate?: string;
};

export type InjectionRecommendation = {
  ID: string;
  vaccineID: string;
  injectionName: string;
  purpose: string;
  recommendedMonthOldBegin: number;
  recommededMonthOldEnd: number; 
};

const URL = EP.children.vaccineRoot;
const key = (childID: string) => `vaccine:${childID}`;

export const vaccineApi = {
  listByChild: (childID: string) =>
    cachedGet(
      key(childID),
      async () => {
        const res = await api.get(EP.children.vaccines(childID));
        return toArray<VaccinationRecordDto>(res.data);
      },
      FRESH_MS,
    ),

  create: (b: Record<string, any>) =>
    offlineCreateChecked({ url: URL, body: b, cacheKey: key(b.childID) }),
  update: (id: string, b: Record<string, any>, childID: string) =>
    offlineUpdate({ url: URL, id, body: b, cacheKey: key(childID) }),

  remove: (id: string, childID: string) =>
    offlineRemove({ url: URL, id, cacheKey: key(childID) }),

  // Bảng khuyến nghị của Bộ Y tế lấy từ backend (danh sách vắc xin kèm các mũi).
  recommendations: (): Promise<InjectionRecommendation[]> =>
    cachedGet(
      'vaccine:recommendations:v3',
      async () => {
        const res = await api.get(EP.medical.injectionRecommendations);
        return flattenInjections(toArray(res.data)) as InjectionRecommendation[];
      },
      REFERENCE_MS,
    ),
};
