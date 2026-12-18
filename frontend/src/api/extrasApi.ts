import { cache } from '../services/offline/cache';
import { cachedGet } from '../services/offline/cachedGet';
import { api } from './client';
import { EP } from './endpoints';
import { toList, unwrap } from './http';
import { vaccineApi } from './vaccineApi';
import { parseVaccines } from '../utils/recommendations';

export type Rec = Record<string, any>;

const p2 = (n: number) => String(n).padStart(2, '0');
const ymd = (v: unknown) => {
  const d = new Date(String(v));
  return Number.isNaN(d.getTime()) ? '' : `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
};

const NO_PHONE = '0';

export const applyVaccineRecommendations = async (childID: string) => {
  const vaccines = parseVaccines(toList(await api.get(EP.medical.injectionRecommendations)));
  if (!vaccines.length) throw new Error('Máy chủ chưa có bảng khuyến nghị tiêm chủng.');

  const existing = await vaccineApi.listByChild(childID);
  const have = new Set(existing.map((r) => String(r.name ?? '').trim().toLowerCase()));
  let added = 0;
  const failed: string[] = [];

  for (const v of vaccines) {
    const name = v.vaccineName.trim().slice(0, 50);
    const k = name.toLowerCase();
    if (!name || have.has(k)) continue;
    have.add(k);
    try {
      await vaccineApi.create({
        childID,
        name,
        purpose: v.purpose.slice(0, 50),
        status: 'not started',
        note: '',
        medicalContactPhoneNumber: NO_PHONE,
      });
      added++;
    } catch {
      failed.push(name);
    }
  }

  await cache.remove(`vaccine:${childID}`);
  if (failed.length) {
    throw new Error(`Đã thêm ${added} vắc xin, không thêm được ${failed.length}: ${failed.join(', ')}`);
  }
  return added;
};

/* ───── Lịch khám sức khỏe của mẹ ───── */
const examKey = (userID: string) => `healthExam:${userID}`;
export const healthExamApi = {
  list: (userID: string) =>
    cachedGet<Rec[]>(examKey(userID), async () => toList<Rec>(await api.get(EP.mothers.healthExamsOfUser(userID)))),
  create: async (body: Rec) => {
    const r = unwrap<Rec>(await api.post(EP.mothers.healthExamRoot, body));
    await cache.remove(examKey(String(body.userID)));
    return r;
  },
  remove: async (userID: string, id: string) => {
    await api.delete(`${EP.mothers.healthExamRoot}/${id}`);
    await cache.remove(examKey(userID));
  },
};


export const momentApi = {
  list: async (diaryID: string) => toList<Rec>(await api.get(EP.children.dailyMoments(diaryID))),
  create: async (
    diaryID: string,
    p: { datetime: Date; title: string; description: string; images: { uri: string; description: string }[] },
  ) => {
    const fd = new FormData();
    fd.append('datetime', p.datetime.toISOString());
    fd.append('title', p.title);
    fd.append('description', p.description);
    fd.append('childDiaryID', diaryID);
    p.images.forEach((im, i) => {
      fd.append(`listCreateMomentImageDto[${i}][description]`, im.description);
      fd.append('files', { uri: im.uri, name: `moment-${i}.jpg`, type: 'image/jpeg' } as any);
    });
    return unwrap<Rec>(await api.post(EP.children.momentRoot, fd, { headers: { 'Content-Type': 'multipart/form-data' } }));
  },
  remove: (id: string) => api.delete(`${EP.children.momentRoot}/${id}`),
};
