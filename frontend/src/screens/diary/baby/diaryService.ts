import { babyDiaryApi, Rec } from '../../../api/babyDiaryApi';
import { fmtDuration } from '../../../utils/date';
import { isTempId } from '../../../utils/uuid';
import { cache } from '../../../services/offline/cache';
import { cachedGet } from '../../../services/offline/cachedGet';
import { offlineCreate } from '../../../services/offline/mutate';
import { isOnline } from '../../../services/offline/network';
import { BabyActivity } from '../types';
import {
  decodeFeeding,
  decodeSleep,
  DIAPER_EMPTY,
  diaperKindFromApi,
  encodeDiaper,
  encodeFeeding,
  encodeSleep,
  FEED_TYPE_API,
} from './diaryCodec';

const p2 = (n: number) => String(n).padStart(2, '0');
const pick = (...v: any[]) => v.find((x) => x !== undefined && x !== null);

export const dayKey = (d: Date) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;

const idOf = (v: string | number) => String(v);
const rid = (r: Rec) => String(pick(r.ID, r.id));
const hm = (d: Date) => `${p2(d.getHours())}:${p2(d.getMinutes())}`;


const URL_DIARY = '/children/child-diary';
const URL_EATING = '/children/child-diary/eating-records';
const URL_SLEEPING = '/children/child-diary/sleeping-records';
const URL_DIAPERING = '/children/child-diary/diapering-records';

const diaryKey = (childId: string) => `diaries:${childId}`;
const eatingKey = (diaryId: string) => `eating:${diaryId}`;
const sleepingKey = (diaryId: string) => `sleeping:${diaryId}`;
const diaperingKey = (diaryId: string) => `diapering:${diaryId}`;
export const combine = (date: Date, time: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate(), time.getHours(), time.getMinutes(), 0, 0);

const when = (r: Rec): Date => {
  for (const v of [r.startTime, r.datetime, r.createdAt]) {
    if (v) {
      const d = new Date(v);
      if (!Number.isNaN(d.getTime())) return d;
    }
  }
  return new Date();
};

const join = (parts: any[], sep = '. ') => parts.filter((x) => !!x && x !== 'Không rõ').join(sep);


const FEED_LABEL: Record<string, string> = {
  breast: 'Sữa mẹ',
  formula: 'Sữa công thức',
  mixed: 'Sữa kết hợp',
  solid: 'Ăn dặm',
  other: 'Khác',
};

const toFeed = (r: Rec): BabyActivity => {
  const d = decodeFeeding(r.description, r.type);
  const t = d.kind;
  const at = when(r);
  const ml = t === 'formula' || t === 'mixed' ? d.ml : 0;

  let title = FEED_LABEL[t] ?? 'Ăn / bú';
  if (ml) title += ` ${ml} ml`;
  if (t === 'breast') title = `Bú mẹ: trái ${d.left} phút, phải ${d.right} phút`;
  if (t === 'solid' && d.text) title = `Ăn dặm: ${d.text}`;

  return {
    id: rid(r),
    group: 'feed',
    emoji: '🍼',
    at: at.getTime(),
    time: hm(at),
    kind: 'Ăn / bú',
    title,
    note: t === 'solid' ? '' : d.text,
    ml,
  };
};

const toSleep = (r: Rec): BabyActivity => {
  const d = decodeSleep(r.description);
  const start = when(r);
  const end = new Date(pick(r.endTime, 0));
  const night = d.night;
  const ongoing = d.ongoing;
  const minutes =
    ongoing || Number.isNaN(end.getTime()) ? 0 : Math.max(0, Math.round((end.getTime() - start.getTime()) / 60000));

  return {
    id: rid(r),
    group: 'sleep',
    emoji: '🌙',
    at: start.getTime(),
    time: hm(start),
    kind: 'Giấc ngủ',
    title: ongoing ? 'Bé đang ngủ' : `${night ? 'Ngủ đêm' : 'Ngủ ngày'} ${fmtDuration(minutes)}`,
    note: join([d.tags.join(', '), d.text]),
    minutes,
    night,
  };
};

const DIAPER_LABEL: Record<string, string> = {
  wet: 'Tã ướt',
  dirty: 'Tã bẩn',
  both: 'Tã ướt và bẩn',
  other: 'Kiểm tra tã',
};

const toDiaper = (r: Rec): BabyActivity => {
  const t = diaperKindFromApi(r.type, r.quantity);
  const at = when(r);
  const plainNote = r.description && r.description !== DIAPER_EMPTY ? String(r.description) : '';

  return {
    id: rid(r),
    group: 'diaper',
    emoji: '💧',
    at: at.getTime(),
    time: hm(at),
    kind: 'Thay tã',
    title: DIAPER_LABEL[t] ?? 'Thay tã',
    note: join([r.color, r.structure, plainNote], ', '),
    diaper: t,
  };
};


const findDiary = async (childId: string, key: string) => {
  const list = await cachedGet<Rec[]>(diaryKey(childId), () => babyDiaryApi.listDiaries(childId));
  return list.find((r) => String(pick(r.title, '')) === key);
};

async function loadList(key: string, diaryId: string, fetcher: () => Promise<Rec[]>): Promise<Rec[]> {
  if (isTempId(diaryId)) return (await cache.get<Rec[]>(key)) ?? [];
  try {
    return await cachedGet<Rec[]>(key, fetcher);
  } catch (e) {
    if (await isOnline()) throw e;
    return [];
  }
}

export async function loadDay(childId: string, date: Date): Promise<BabyActivity[]> {
  let diary: Rec | undefined;
  try {
    diary = await findDiary(childId, dayKey(date));
  } catch (e) {
    if (await isOnline()) throw e;
    return []; 
  }
  if (!diary) return [];
  const id = rid(diary);

  const [eat, slp, dia] = await Promise.all([
    loadList(eatingKey(id), id, () => babyDiaryApi.eating(id)),
    loadList(sleepingKey(id), id, () => babyDiaryApi.sleeping(id)),
    loadList(diaperingKey(id), id, () => babyDiaryApi.diapering(id)),
  ]);

  return [...eat.map(toFeed), ...slp.map(toSleep), ...dia.map(toDiaper)].sort((a, b) => b.at - a.at);
}

export async function ensureDiary(childId: string, date: Date): Promise<string> {
  const key = dayKey(date);

  let found: Rec | undefined;
  try {
    found = await findDiary(childId, key);
  } catch (e) {

    if (await isOnline()) throw e;
  }
  if (found) return rid(found);

  const created = await offlineCreate({
    url: URL_DIARY,
    body: { title: key, childID: idOf(childId) },
    cacheKey: diaryKey(childId),
  });
  return rid(created);
}

export type FeedingInput = {
  date: Date;
  start: Date;
  end: Date;
  kind: string;
  ml: number;
  left: number;
  right: number;
  food: string;
  portion: string;
  note: string;
};

export async function saveFeeding(childId: string, f: FeedingInput) {
  const description = encodeFeeding(f);
  const diaryId = await ensureDiary(childId, f.date);
  const start = combine(f.date, f.start);
  const end = combine(f.date, f.end);

  await offlineCreate({
    url: URL_EATING,
    cacheKey: eatingKey(diaryId),
    body: {
      datetime: start.toISOString(),
      type: FEED_TYPE_API[f.kind] ?? 'solid',
      description,
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      childDiaryID: idOf(diaryId),
    },
  });
}

export type SleepInput = {
  date: Date;
  start: Date;
  end: Date;
  kind: string;
  sleeping: boolean;
  tags: string[];
  note: string;
};

export async function saveSleep(childId: string, f: SleepInput) {
  const description = encodeSleep(f);
  const diaryId = await ensureDiary(childId, f.date);
  const start = combine(f.date, f.start);
  let end = combine(f.date, f.end);
  if (f.sleeping) end = start;
  else if (end.getTime() <= start.getTime()) end = new Date(end.getTime() + 86400000);

  await offlineCreate({
    url: URL_SLEEPING,
    cacheKey: sleepingKey(diaryId),
    body: {
      datetime: start.toISOString(),
      description,
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      childDiaryID: idOf(diaryId),
    },
  });
}

export type DiaperInput = {
  date: Date;
  time: Date;
  kind: string;
  skin: string;
  stool: string[];
  note: string;
};

export async function saveDiaper(childId: string, f: DiaperInput) {
  const enc = encodeDiaper(f);
  const diaryId = await ensureDiary(childId, f.date);
  const dt = combine(f.date, f.time);

  await offlineCreate({
    url: URL_DIAPERING,
    cacheKey: diaperingKey(diaryId),
    body: {
      datetime: dt.toISOString(),
      ...enc,
      childDiaryID: idOf(diaryId),
    },
  });
}
