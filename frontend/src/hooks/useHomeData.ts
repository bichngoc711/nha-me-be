import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChildDiaryDto,
  DiaperingRecordDto,
  EatingRecordDto,
  GrowUpRecordDto,
  SleepingRecordDto,
  VaccinationRecordDto,
  listChildDiaries,
  listDiaperingRecords,
  listEatingRecords,
  listGrowUpRecords,
  listSleepingRecords,
  listVaccinationRecords,
} from '../api/childrenRecordsApi';
import { getErrorMessage } from '../api/client';
import { vaccineDateOf } from '../utils/vaccineDateTag';
import { offlineEvents } from '../services/offline/events';

export type HomeData = {
  eating: { count: number; sub: string };
  sleep: { minutes: number; naps: number };
  diaper: { count: number; wet: number; dirty: number };
  growth: { weight: number | null; height: number | null; date: Date | null } | null;
  vaccine: { name: string; desc: string; date: Date | null; daysLeft: number | null } | null;
};



const num = (v: unknown) => {
  const n = Number(String(v ?? '').replace(',', '.'));
  return Number.isFinite(n) && String(v ?? '').trim() !== '' ? n : null;
};

const toDate = (v: unknown): Date | null => {
  if (!v) return null;
  const d = new Date(v as any);
  return Number.isNaN(d.getTime()) ? null : d;
};

const pickDate = (o: any, keys: string[]): Date | null => {
  for (const k of keys) {
    const d = toDate(o?.[k]);
    if (d) return d;
  }
  return null;
};

const idOf = (o: any) => String(o?.ID ?? o?.id ?? '');
const isToday = (d: Date | null) => !!d && d.toDateString() === new Date().toDateString();


const minutesBetween = (a: unknown, b: unknown) => {
  const da = toDate(a);
  const db = toDate(b);
  if (da && db) {
    let m = (db.getTime() - da.getTime()) / 60000;
    if (m < 0) m += 1440;
    return Math.round(m);
  }
  const pa = /^(\d{1,2}):(\d{2})/.exec(String(a ?? ''));
  const pb = /^(\d{1,2}):(\d{2})/.exec(String(b ?? ''));
  if (pa && pb) {
    let m = Number(pb[1]) * 60 + Number(pb[2]) - (Number(pa[1]) * 60 + Number(pa[2]));
    if (m < 0) m += 1440;
    return m;
  }
  return 0;
};

const DIARY_DATE_KEYS = ['date', 'datetime', 'diaryDate', 'createdAt'];
const RECORD_DATE_KEYS = ['datetime', 'date', 'createdAt'];
const VACCINE_DATE_KEYS = ['date', 'scheduledDate', 'injectionDate', 'vaccinationDate', 'datetime'];

const pickTodayDiaries = (ds: ChildDiaryDto[]) => {
  const withDate = ds.map((d) => ({ d, date: pickDate(d, DIARY_DATE_KEYS) }));
  if (withDate.some((x) => x.date)) return withDate.filter((x) => isToday(x.date)).map((x) => x.d);
  return ds.length ? [ds[ds.length - 1]] : [];
};

const todayOnly = <T,>(rs: T[]) =>
  rs.filter((r) => {
    const d = pickDate(r, RECORD_DATE_KEYS);
    return !d || isToday(d);
  });

const WET = /wet|ướt|uot|pee|urine|tiểu/i;
const DIRTY = /dirty|bẩn|poop|stool|\bpoo\b|phân|đại tiện/i;
const VACCINE_DONE = /done|complete|injected|đã|hoàn/i;

const buildHomeData = (p: {
  growth: GrowUpRecordDto[];
  vaccines: VaccinationRecordDto[];
  eating: EatingRecordDto[];
  sleeping: SleepingRecordDto[];
  diapering: DiaperingRecordDto[];
}): HomeData => {
  /* Ăn uống */
  const eating = todayOnly(p.eating);
  const totalMl = eating.reduce((sum, r) => {
    const m = /(\d+(?:[.,]\d+)?)\s*ml/i.exec(String(r.description ?? ''));
    return sum + (m ? Number(m[1].replace(',', '.')) : 0);
  }, 0);

  /* Giấc ngủ */
  const sleeping = todayOnly(p.sleeping);
  const minutes = sleeping.reduce((sum, r) => sum + minutesBetween(r.startTime, r.endTime), 0);

  /* Thay tã */
  const diapering = todayOnly(p.diapering);
  let wet = 0;
  let dirty = 0;
  diapering.forEach((r) => {
    const text = `${r.type ?? ''} ${r.structure ?? ''}`;
    if (WET.test(text)) wet += 1;
    if (DIRTY.test(text)) dirty += 1;
  });

  const latest = [...p.growth].sort(
    (a, b) => (pickDate(b, ['date'])?.getTime() ?? 0) - (pickDate(a, ['date'])?.getTime() ?? 0),
  )[0];

  const startToday = new Date();
  startToday.setHours(0, 0, 0, 0);
  const pending = p.vaccines
    .filter((v) => !VACCINE_DONE.test(String(v.status ?? '')))
    .map((v) => ({ v, date: pickDate(v, VACCINE_DATE_KEYS) ?? vaccineDateOf(v.note) }));
  const upcoming = pending
    .filter((x) => x.date && x.date.getTime() >= startToday.getTime())
    .sort((a, b) => a.date!.getTime() - b.date!.getTime())[0];
  const nextVaccine = upcoming ?? pending.find((x) => !x.date);

  return {
    eating: { count: eating.length, sub: totalMl ? `${totalMl}ml` : 'Hôm nay' },
    sleep: { minutes, naps: sleeping.length },
    diaper: { count: diapering.length, wet, dirty },
    growth: latest
      ? { weight: num(latest.weight), height: num(latest.height), date: pickDate(latest, ['date']) }
      : null,
    vaccine: nextVaccine
      ? {
          name: nextVaccine.v.name,
          desc: nextVaccine.v.purpose ? `Vắc xin: ${nextVaccine.v.name} (${nextVaccine.v.purpose})` : `Vắc xin: ${nextVaccine.v.name}`,
          date: nextVaccine.date,
          daysLeft: nextVaccine.date
            ? Math.ceil((nextVaccine.date.getTime() - startToday.getTime()) / 86400000)
            : null,
        }
      : null,
  };
};

const STALE_MS = 30000;
const safe = <T,>(p: Promise<T[]>) => p.catch(() => [] as T[]);


export function useHomeData(childId: string | null) {
  const [data, setData] = useState<HomeData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const reqRef = useRef(0);
  const dataRef = useRef<HomeData | null>(null);
  const lastRef = useRef<{ id: string | null; at: number }>({ id: null, at: 0 });
  dataRef.current = data;

  useEffect(() => offlineEvents.subscribe(() => { lastRef.current.at = 0; }), []);

  const load = useCallback(async () => {
    const req = ++reqRef.current;

    if (!childId) {
      setData(null);
      setLoading(false);
      setError(null);
      return;
    }

    if (lastRef.current.id !== childId) setData(null);
    if (!dataRef.current || lastRef.current.id !== childId) setLoading(true);
    setError(null);
    try {
      const [growthR, vaccineR, diaryR] = await Promise.allSettled([
        listGrowUpRecords(childId),
        listVaccinationRecords(childId),
        listChildDiaries(childId),
      ]);

      const growth = growthR.status === 'fulfilled' ? growthR.value : [];
      const vaccines = vaccineR.status === 'fulfilled' ? vaccineR.value : [];
      const diaries = diaryR.status === 'fulfilled' ? diaryR.value : [];
      const failed = [growthR, vaccineR, diaryR].find((r) => r.status === 'rejected') as
        | PromiseRejectedResult
        | undefined;

      const todays = pickTodayDiaries(diaries).filter((d) => idOf(d));
      const perDiary = await Promise.all(
        todays.map(async (d) => {
          const id = idOf(d);
          const [e, s, p] = await Promise.all([
            safe(listEatingRecords(id)),
            safe(listSleepingRecords(id)),
            safe(listDiaperingRecords(id)),
          ]);
          return { e, s, p };
        }),
      );

      const eating = perDiary.flatMap((x) => x.e);
      const sleeping = perDiary.flatMap((x) => x.s);
      const diapering = perDiary.flatMap((x) => x.p);

      if (req !== reqRef.current) return;
      setData(buildHomeData({ growth, vaccines, eating, sleeping, diapering }));
      lastRef.current = { id: childId, at: Date.now() };
      if (failed) setError(getErrorMessage(failed.reason));
    } catch (e) {
      if (req === reqRef.current) setError(getErrorMessage(e));
    } finally {
      if (req === reqRef.current) setLoading(false);
    }
  }, [childId]);

  useFocusEffect(
    useCallback(() => {
      const l = lastRef.current;
      if (l.id === childId && Date.now() - l.at < STALE_MS) return;
      load();
    }, [load, childId]),
  );

  return { data, loading, error, reload: load };
}