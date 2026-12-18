
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { getErrorMessage } from '../../api/client';
import { growthApi, Rec } from '../../api/growthApi';
import { useBabyProfile } from '../baby-profile/BabyProfileContext';
import { fromISO, interpolateBand, interpolateRef, META, Metric, monthsBetween, RefRow, SDBand, toISO } from './growthData';
import {
  assessWithModel,
  buildModel,
  conclude,
  Conclusion,
  percentileValues,
  RefModel,
  trendOf,
  Trend,
  ZAssessment,
} from './whoZScore';

export type Measurement = {
  id: string;
  date: string; 
  weightKg?: number;
  heightCm?: number;
  headCm?: number;
};

export type MeasurementInput = Omit<Measurement, 'id'>;

/** Đánh giá WHO của lần đo gần nhất cho một chỉ số. */
export type LatestAssessment = ZAssessment & { date: string; trend?: Trend };

export type GrowthSummary = {
  weight?: LatestAssessment;
  height?: LatestAssessment;
  conclusion?: Conclusion;
};

type Ctx = {
  items: Measurement[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  get: (id: string) => Measurement | undefined;
  add: (m: MeasurementInput) => Promise<void>;
  update: (id: string, m: MeasurementInput) => Promise<void>;
  remove: (id: string) => Promise<void>;
  refAt: (metric: Metric, months: number) => number | undefined;
  bandAt: (metric: Metric, months: number) => SDBand | undefined;
  /** Mô hình LMS của WHO tại một tháng tuổi (undefined nếu chưa có bảng chuẩn). */
  modelAt: (metric: Metric, months: number) => RefModel | undefined;
  /** z-score, percentile và phân loại của một số đo tại tháng tuổi cho trước. */
  assessAt: (metric: Metric, value: number, months: number) => ZAssessment | undefined;
  /** Giá trị các đường P3, P15, P50, P85, P97 tại một tháng tuổi (để vẽ biểu đồ). */
  curvesAt: (metric: Metric, months: number) => { p: number; v: number }[] | undefined;
  /** Đánh giá lần đo gần nhất + kết luận chung; null khi chưa có ngày sinh. */
  summary: GrowthSummary | null;
  /** Trạng thái bảng chuẩn WHO: để UI báo rõ nguyên nhân thay vì chỉ hiện "Chưa có chuẩn". */
  refStatus: 'loading' | 'ok' | 'empty' | 'error';
  refError: string | null;
  reloadRefs: () => void;
};

const GrowthContext = createContext<Ctx | null>(null);

const pick = (...v: any[]) => v.find((x) => x !== undefined && x !== null);
const pos = (v: any) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : undefined;
};

const dateOf = (v: any) => {
  const s = String(v ?? '');
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  const d = new Date(s);
  return toISO(Number.isNaN(d.getTime()) ? new Date() : d);
};

const toMeasurement = (r: Rec): Measurement => ({
  id: String(pick(r.ID, r.id)),
  date: dateOf(r.date),
  weightKg: pos(r.weight),
  heightCm: pos(r.height),
  headCm: pos(r.headCircumference),
});


const toBody = (m: MeasurementInput) => ({
  date: `${m.date}T00:00:00.000Z`,
  height: m.heightCm ?? 0,
  weight: m.weightKg ?? 0,
  headCircumference: m.headCm ?? 0,
});

const bandRaw = (r: Rec, p: 'weight' | 'height') => ({
  m3: Number(r[`${p}_minus3SD`]),
  m2: Number(r[`${p}_minus2SD`]),
  m1: Number(r[`${p}_minus1SD`]),
  p1: Number(r[`${p}_1SD`]),
  p2: Number(r[`${p}_2SD`]),
  p3: Number(r[`${p}_3SD`]),
});


const toBand = (r: Rec, p: 'weight' | 'height', median?: number): SDBand | undefined => {
  const raw = bandRaw(r, p);
  const vals = Object.values(raw).filter((v) => Number.isFinite(v));
  if (vals.length === 0) return undefined;
  const isOffset =
    vals.some((v) => v < 0) || (median !== undefined && median > 0 && vals.every((v) => Math.abs(v) < median * 0.5));
  const conv = (v: number) => {
    if (!Number.isFinite(v)) return undefined;
    const x = isOffset ? (median ?? 0) + v : v;
    return x > 0 ? x : undefined;
  };
  const b: SDBand = {
    m3: conv(raw.m3),
    m2: conv(raw.m2),
    m1: conv(raw.m1),
    p1: conv(raw.p1),
    p2: conv(raw.p2),
    p3: conv(raw.p3),
  };
  return b.m2 !== undefined && b.p2 !== undefined ? b : undefined;
};

const toRefRow = (r: Rec): RefRow => {
  const weight = pos(r.standardWeight);
  const height = pos(r.standardHeight);
  return {
    month: Number(pick(r.monthOld, r.month, 0)),
    weight,
    height,
    weightBand: toBand(r, 'weight', weight),
    heightBand: toBand(r, 'height', height),
  };
};

const genderKey = (g?: string) => (g === 'female' ? 'female' : 'male');

export function GrowthProvider({ children }: { children: ReactNode }) {
  const { profile } = useBabyProfile();
  const babyId = profile?.id ?? null;
  const gender = genderKey(profile?.gender);

  const [list, setList] = useState<Measurement[]>([]);
  const [refs, setRefs] = useState<RefRow[]>([]);
  const [refStatus, setRefStatus] = useState<'loading' | 'ok' | 'empty' | 'error'>('loading');
  const [refError, setRefError] = useState<string | null>(null);
  const [refTick, setRefTick] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const reqRef = useRef(0);

  const refresh = useCallback(async () => {
    const req = ++reqRef.current;
    if (!babyId) {
      setList([]);
      setError(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = (await growthApi.listOfChild(babyId)).map(toMeasurement);
      if (req === reqRef.current) setList(data);
    } catch (e) {
      if (req === reqRef.current) setError(getErrorMessage(e));
    } finally {
      if (req === reqRef.current) setLoading(false);
    }
  }, [babyId]);

 
  useEffect(() => {
    setList([]);
    refresh();
  }, [refresh]);


  useEffect(() => {
    let cancelled = false;
    setRefStatus('loading');
    setRefError(null);
    growthApi
      .whoReferences(gender)
      .then((rows) => {
        if (cancelled) return;
        const mine = rows.filter((r) => !r.gender || String(r.gender).toLowerCase() === gender);
        const mapped = mine.map(toRefRow);
        const usable = mapped.some((r) => r.weightBand || r.heightBand || r.weight || r.height);
        setRefs(mapped);
        setRefStatus(usable ? 'ok' : 'empty');
      })
      .catch((e) => {
        if (cancelled) return;
        setRefs([]);
        setRefStatus('error');
        setRefError(getErrorMessage(e));
      });
    return () => {
      cancelled = true;
    };
  }, [gender, refTick]);

  const reloadRefs = useCallback(() => setRefTick((t) => t + 1), []);

  const items = useMemo(
    () => [...list].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)),
    [list],
  );

  const get = useCallback((id: string) => list.find((m) => m.id === id), [list]);

    
const add = useCallback(
  async (m: MeasurementInput) => {
    if (!babyId) throw new Error('Chưa có hồ sơ bé');
    await growthApi.create({
      ...toBody(m),
      childID: String(babyId),
    });
    await refresh();
  },
  [babyId, refresh],
);


  const update = useCallback(
    async (id: string, m: MeasurementInput) => {
      const old = list.find((x) => x.id === id);
      if (!babyId) throw new Error('Chưa có hồ sơ bé');
      await growthApi.update(id, { ...toBody({ ...m, headCm: m.headCm ?? old?.headCm }), childID: String(babyId) }, String(babyId));
      await refresh();
    },
    [list, babyId, refresh],
  );

  const remove = useCallback(
    async (id: string) => {
      if (!babyId) throw new Error('Chưa có hồ sơ bé');
      await growthApi.remove(id, String(babyId));
      await refresh();
    },
    [babyId, refresh],
  );

  const refAt = useCallback((metric: Metric, months: number) => interpolateRef(refs, metric, months), [refs]);

  const bandAt = useCallback((metric: Metric, months: number) => interpolateBand(refs, metric, months), [refs]);

  const modelAt = useCallback(
    (metric: Metric, months: number) => {
      const m = Math.max(0, months);
      return buildModel(metric, interpolateBand(refs, metric, m), interpolateRef(refs, metric, m));
    },
    [refs],
  );

  const assessAt = useCallback(
    (metric: Metric, v: number, months: number) => {
      const model = modelAt(metric, months);
      return model ? assessWithModel(metric, v, Math.max(0, months), model) : undefined;
    },
    [modelAt],
  );

  const curvesAt = useCallback(
    (metric: Metric, months: number) => {
      const model = modelAt(metric, months);
      return model ? percentileValues(model).map(({ p, v }) => ({ p, v })) : undefined;
    },
    [modelAt],
  );

  const birth = useMemo(() => {
    if (!profile?.birthDate) return null;
    const d = new Date(profile.birthDate);
    return Number.isNaN(d.getTime()) ? null : d;
  }, [profile?.birthDate]);

  const summary = useMemo<GrowthSummary | null>(() => {
    if (!birth) return null;
    const latestOf = (metric: Metric): LatestAssessment | undefined => {
      const key = META[metric].key;
      const rows = items.filter((i) => typeof i[key] === 'number');
      const cur = rows[0];
      if (!cur) return undefined;
      const a = assessAt(metric, cur[key] as number, monthsBetween(birth, fromISO(cur.date)));
      if (!a) return undefined;
      let trend: Trend | undefined;
      const prev = rows[1];
      if (prev) {
        const ap = assessAt(metric, prev[key] as number, monthsBetween(birth, fromISO(prev.date)));
        const days = (fromISO(cur.date).getTime() - fromISO(prev.date).getTime()) / 86400000;
        if (ap) trend = trendOf(ap.z, a.z, days);
      }
      return { ...a, date: cur.date, trend };
    };
    const weight = latestOf('weight');
    const height = latestOf('height');
    return { weight, height, conclusion: conclude(weight?.cls, height?.cls) };
  }, [birth, items, assessAt]);

  const value = useMemo(
    () => ({
      items, loading, error, refresh, get, add, update, remove,
      refAt, bandAt, modelAt, assessAt, curvesAt, summary, refStatus, refError, reloadRefs,
    }),
    [items, loading, error, refresh, get, add, update, remove, refAt, bandAt, modelAt, assessAt, curvesAt, summary, refStatus, refError, reloadRefs],
  );
  return <GrowthContext.Provider value={value}>{children}</GrowthContext.Provider>;
}

export function useGrowth() {
  const ctx = useContext(GrowthContext);
  if (!ctx) throw new Error('useGrowth phải nằm trong <GrowthProvider>');
  return ctx;
}
