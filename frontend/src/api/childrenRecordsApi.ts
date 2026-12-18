import { cache } from '../services/offline/cache';
import { cachedGet } from '../services/offline/cachedGet';
import { FRESH_MS } from '../services/offline/freshness';
import { isOnline } from '../services/offline/network';
import { isTempId } from '../utils/uuid';
import { api } from './client';
import { toArray } from './utils';
import { EP } from './endpoints';

const cachedList = async <T,>(key: string, url: string, tempId?: string): Promise<T[]> => {
  if (tempId && isTempId(tempId)) return (await cache.get<T[]>(key)) ?? [];
  try {
    return await cachedGet<T[]>(key, async () => toArray<T>((await api.get(url)).data), FRESH_MS);
  } catch (e) {
    if (await isOnline()) throw e; 
    return [];
  }
};

export type GrowUpRecordDto = {
  ID: string;
  date: string;
  height: number | string;
  weight: number | string;
  headCircumference: number | string;
  childID: string;
  [k: string]: any;
};

export type VaccinationRecordDto = {
  ID: string;
  name: string;
  purpose?: string;
  status?: string;
  vaccinatorName?: string;
  medicalContactPhoneNumber?: string;
  note?: string;
  childID: string;
  [k: string]: any;
};

export type ChildDiaryDto = { ID: string; title?: string; childID: string; [k: string]: any };

export type SleepingRecordDto = {
  ID: string; datetime?: string; description?: string; startTime?: string; endTime?: string;
  [k: string]: any;
};

export type DiaperingRecordDto = {
  ID: string; datetime?: string; type?: string; quantity?: number | string;
  color?: string; structure?: string; description?: string;
  [k: string]: any;
};

export type EatingRecordDto = {
  ID: string; datetime?: string; type?: string; description?: string;
  startTime?: string; endTime?: string;
  [k: string]: any;
};


export const listGrowUpRecords = (childID: string) =>
  cachedList<GrowUpRecordDto>(`growth:${childID}`, EP.children.growth(childID), childID);

export const listVaccinationRecords = (childID: string) =>
  cachedList<VaccinationRecordDto>(`vaccine:${childID}`, EP.children.vaccines(childID), childID);

export const listChildDiaries = (childID: string) =>
  cachedList<ChildDiaryDto>(`diaries:${childID}`, EP.children.diaries(childID), childID);

export const listSleepingRecords = (diaryID: string) =>
  cachedList<SleepingRecordDto>(
    `sleeping:${diaryID}`,
    EP.children.sleeping(diaryID),
    diaryID,
  );

export const listDiaperingRecords = (diaryID: string) =>
  cachedList<DiaperingRecordDto>(
    `diapering:${diaryID}`,
    EP.children.diapering(diaryID),
    diaryID,
  );

export const listEatingRecords = (diaryID: string) =>
  cachedList<EatingRecordDto>(
    `eating:${diaryID}`,
    EP.children.eating(diaryID),
    diaryID,
  );