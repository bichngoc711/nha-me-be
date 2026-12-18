import { http, toList, unwrap } from './http';
import { EP } from './endpoints';

export type Rec = Record<string, any>;

const base = EP.children.diaryRoot;
const RECORD_ROOT = { feed: EP.children.eatingRoot, sleep: EP.children.sleepingRoot, diaper: EP.children.diaperingRoot };

export const babyDiaryApi = {
  listDiaries: async (childID: string) => toList<Rec>(await http.get(EP.children.diaries(childID))),
  createDiary: async (body: Rec) => unwrap<Rec>(await http.post(base, body)),

  eating: async (diaryID: string) => toList<Rec>(await http.get(EP.children.eating(diaryID))),
  sleeping: async (diaryID: string) => toList<Rec>(await http.get(EP.children.sleeping(diaryID))),
  diapering: async (diaryID: string) => toList<Rec>(await http.get(EP.children.diapering(diaryID))),

  removeRecord: async (group: 'feed' | 'sleep' | 'diaper', id: string) => {
    await http.delete(`${RECORD_ROOT[group]}/${id}`);
  },

  createEating: async (body: Rec) => unwrap<Rec>(await http.post(EP.children.eatingRoot, body)),
  createSleeping: async (body: Rec) => unwrap<Rec>(await http.post(EP.children.sleepingRoot, body)),
  createDiapering: async (body: Rec) => unwrap<Rec>(await http.post(EP.children.diaperingRoot, body)),
};