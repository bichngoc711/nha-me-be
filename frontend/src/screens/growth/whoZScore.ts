import type { Metric, SDBand } from './growthData';
export type LMS = { L: number; M: number; S: number };
export type Tone = 'ok' | 'warn' | 'danger';

export type Classification = {
  code: 'severe_low' | 'low' | 'normal' | 'high' | 'severe_high';
  label: string;
  tone: Tone;
  seeDoctor: boolean;
};

export type Conclusion = {
  label: string;
  tone: Tone;
  advice: string;
  seeDoctor: boolean;
};

export type Trend = { dz: number; label: string; tone: Tone };
export type RefModel = {
  kind: 'lms' | 'linear';
  lms?: LMS;
  zOf: (value: number) => number;
  valueAt: (z: number) => number | undefined;
};

export type ZAssessment = {
  metric: Metric;
  value: number;
  ageMonths: number;
  z: number;
  /** 0–100 */
  percentile: number;
  median?: number;
  cls: Classification;
  method: RefModel['kind'];
};


export const PERCENTILE_LINES = [
  { p: 3, z: -1.8808 },
  { p: 15, z: -1.0364 },
  { p: 50, z: 0 },
  { p: 85, z: 1.0364 },
  { p: 97, z: 1.8808 },
] as const;

const BAND_Z: [keyof SDBand, number][] = [
  ['m3', -3],
  ['m2', -2],
  ['m1', -1],
  ['p1', 1],
  ['p2', 2],
  ['p3', 3],
];

/** Φ(z) – Zelen & Severo (sai số < 7.5e-8). */
export const normCdf = (z: number): number => {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989422804014327 * Math.exp((-z * z) / 2);
  const p =
    d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return z > 0 ? 1 - p : p;
};

export const zToPercentile = (z: number): number => normCdf(z) * 100;


export const lmsValueAt = ({ L, M, S }: LMS, z: number): number | undefined => {
  if (Math.abs(L) < 1e-9) return M * Math.exp(S * z);
  const base = 1 + L * S * z;
  if (base <= 0) return undefined;
  return M * Math.pow(base, 1 / L);
};

export const lmsZ = ({ L, M, S }: LMS, x: number): number =>
  Math.abs(L) < 1e-9 ? Math.log(x / M) / S : (Math.pow(x / M, L) - 1) / (L * S);

type Pt = { z: number; x: number };

const bandPoints = (band: SDBand): Pt[] =>
  BAND_Z.map(([k, z]) => ({ z, x: band[k] as number }))
    .filter((p) => typeof p.x === 'number' && Number.isFinite(p.x) && p.x > 0);

const evalL = (L: number, M: number, pts: Pt[]) => {
  let szz = 0;
  let szy = 0;
  const zero = Math.abs(L) < 1e-9;
  for (const p of pts) {
    const y = zero ? Math.log(p.x / M) : Math.pow(p.x / M, L) - 1;
    szz += p.z * p.z;
    szy += p.z * y;
  }
  const k = szy / szz;
  let sse = 0;
  for (const p of pts) {
    const model = zero ? M * Math.exp(k * p.z) : 1 + k * p.z > 0 ? M * Math.pow(1 + k * p.z, 1 / L) : NaN;
    if (!Number.isFinite(model)) return undefined;
    sse += ((model - p.x) / M) ** 2;
  }
  const S = zero ? k : k / L;
  return S > 0 ? { L, S, sse } : undefined;
};


export const fitLMS = (band: SDBand | undefined, median: number | undefined): LMS | undefined => {
  if (!band || !median || !(median > 0)) return undefined;
  const pts = bandPoints(band);
  if (pts.length < 4) return undefined;

  type Fit = { L: number; S: number; sse: number };
  const scan = (from: number, to: number, step: number, init?: Fit): Fit | undefined => {
    let best = init;
    for (let L = from; L <= to + 1e-12; L += step) {
      const r = evalL(Math.abs(L) < step / 2 ? 0 : L, median, pts);
      if (r && (!best || r.sse < best.sse)) best = r;
    }
    return best;
  };
  const coarse = scan(-3, 3, 0.02);
  if (!coarse) return undefined;
  const fine = scan(coarse.L - 0.02, coarse.L + 0.02, 0.002, coarse) ?? coarse;
  return { L: fine.L, M: median, S: fine.S };
};

const linearModel = (band: SDBand, median: number | undefined): Omit<RefModel, 'kind' | 'lms'> | undefined => {
  const pts = bandPoints(band);
  if (median && median > 0) pts.push({ z: 0, x: median });
  pts.sort((a, b) => a.z - b.z);
  if (pts.length < 3) return undefined;

  const slope = (a: Pt, b: Pt) => (b.x - a.x) / (b.z - a.z);
  const zOf = (x: number) => {
    for (let i = 0; i < pts.length - 1; i++) {
      if (x <= pts[i + 1].x || i === pts.length - 2) {
        const a = pts[i];
        const b = pts[i + 1];
        return a.z + (x - a.x) / slope(a, b);
      }
    }
    return 0;
  };
  const valueAt = (z: number) => {
    let i = 0;
    while (i < pts.length - 2 && z > pts[i + 1].z) i++;
    const a = pts[i];
    const b = pts[i + 1];
    const v = a.x + slope(a, b) * (z - a.z);
    return v > 0 ? v : undefined;
  };
  return { zOf, valueAt };
};

const adjustBeyond3 = (lms: LMS, x: number, z: number) => {
  if (z > 3) {
    const sd3 = lmsValueAt(lms, 3);
    const sd2 = lmsValueAt(lms, 2);
    if (sd3 && sd2 && sd3 > sd2) return 3 + (x - sd3) / (sd3 - sd2);
  } else if (z < -3) {
    const sd3 = lmsValueAt(lms, -3);
    const sd2 = lmsValueAt(lms, -2);
    if (sd3 && sd2 && sd2 > sd3) return -3 + (x - sd3) / (sd2 - sd3);
  }
  return z;
};

export const buildModel = (
  metric: Metric,
  band: SDBand | undefined,
  median: number | undefined,
): RefModel | undefined => {
  const lms = fitLMS(band, median);
  if (lms) {
    return {
      kind: 'lms',
      lms,
      zOf: (x) => {
        const z = lmsZ(lms, x);
        return metric === 'weight' ? adjustBeyond3(lms, x, z) : z;
      },
      valueAt: (z) => lmsValueAt(lms, z),
    };
  }
  if (!band) return undefined;
  const lin = linearModel(band, median);
  return lin ? { kind: 'linear', ...lin } : undefined;
};

export const percentileValues = (model: RefModel): { p: number; z: number; v: number }[] => {
  const out: { p: number; z: number; v: number }[] = [];
  for (const { p, z } of PERCENTILE_LINES) {
    const v = model.valueAt(z);
    if (typeof v === 'number') out.push({ p, z, v });
  }
  return out;
};

export const classify = (metric: Metric, z: number): Classification => {
  if (metric === 'weight') {
    if (z < -3) return { code: 'severe_low', label: 'Nhẹ cân nặng', tone: 'danger', seeDoctor: true };
    if (z < -2) return { code: 'low', label: 'Nhẹ cân', tone: 'warn', seeDoctor: true };
    if (z <= 2) return { code: 'normal', label: 'Bình thường', tone: 'ok', seeDoctor: false };
    if (z <= 3) return { code: 'high', label: 'Cân nặng cao', tone: 'warn', seeDoctor: false };
    return { code: 'severe_high', label: 'Cân nặng rất cao', tone: 'danger', seeDoctor: true };
  }
  if (z < -3) return { code: 'severe_low', label: 'Thấp còi nặng', tone: 'danger', seeDoctor: true };
  if (z < -2) return { code: 'low', label: 'Thấp còi', tone: 'warn', seeDoctor: true };
  if (z <= 2) return { code: 'normal', label: 'Bình thường', tone: 'ok', seeDoctor: false };
  if (z <= 3) return { code: 'high', label: 'Cao hơn chuẩn', tone: 'ok', seeDoctor: false };
  return { code: 'severe_high', label: 'Rất cao so với chuẩn', tone: 'warn', seeDoctor: true };
};

const TONE_RANK: Record<Tone, number> = { ok: 0, warn: 1, danger: 2 };


export const conclude = (weight?: Classification, height?: Classification): Conclusion | undefined => {
  const list = [weight, height].filter((c): c is Classification => !!c);
  if (list.length === 0) return undefined;

  const issues = list.filter((c) => c.tone !== 'ok');
  const missing = !weight ? 'cân nặng' : !height ? 'chiều cao' : '';
  const more = missing ? ` Mẹ nhập thêm ${missing} để kết luận đầy đủ hơn.` : '';

  if (issues.length === 0) {
    return {
      label: 'Bình thường',
      tone: 'ok',
      seeDoctor: false,
      advice: `Bé đang tăng trưởng trong khoảng chuẩn WHO. Mẹ tiếp tục đo mỗi tháng nhé.${more}`,
    };
  }

  const tone = issues.reduce<Tone>((t, c) => (TONE_RANK[c.tone] > TONE_RANK[t] ? c.tone : t), 'ok');
  const seeDoctor = issues.some((c) => c.seeDoctor);
  const labels = Array.from(new Set(issues.map((c) => c.label)));
  const advice =
    tone === 'danger'
      ? 'Chỉ số lệch xa khoảng chuẩn WHO. Mẹ nên đưa bé đi khám bác sĩ nhi khoa sớm để được đánh giá.'
      : seeDoctor
        ? 'Chỉ số lệch khỏi khoảng chuẩn WHO. Mẹ nên đo lại cho chính xác và gặp bác sĩ nhi khoa ở lần khám gần nhất.'
        : 'Chỉ số cao hơn chuẩn WHO một chút. Mẹ theo dõi thêm và hỏi bác sĩ nếu bé tăng nhanh bất thường.';
  return { label: labels.join(' • '), tone, seeDoctor, advice: advice + more };
};

export const trendOf = (zPrev: number, zCur: number, days: number): Trend | undefined => {
  if (!(days >= 14)) return undefined;
  const dz = zCur - zPrev;
  if (dz <= -1) return { dz, label: 'Đang tụt khỏi đường tăng trưởng trước đó', tone: 'warn' };
  if (dz >= 1) return { dz, label: 'Đang vượt lên so với đường tăng trưởng trước đó', tone: 'ok' };
  return { dz, label: 'Giữ đường tăng trưởng ổn định', tone: 'ok' };
};


export const assessWithModel = (
  metric: Metric,
  value: number,
  ageMonths: number,
  model: RefModel,
): ZAssessment => {
  const z = model.zOf(value);
  return {
    metric,
    value,
    ageMonths,
    z,
    percentile: zToPercentile(z),
    median: model.valueAt(0),
    cls: classify(metric, z),
    method: model.kind,
  };
};


export const fmtZ = (z: number) => (Math.abs(z) < 0.05 ? '0.0' : `${z > 0 ? '+' : ''}${z.toFixed(1)}`);

export const fmtPercentile = (p: number) => (p < 1 ? 'dưới P1' : p > 99 ? 'trên P99' : `P${Math.round(p)}`);

type ToneColors = {
  success: string;
  successBg: string;
  warning: string;
  warningBg: string;
  danger: string;
  dangerBg: string;
};

export const toneColors = (c: ToneColors, tone: Tone) =>
  tone === 'ok'
    ? { fg: c.success, bg: c.successBg }
    : tone === 'warn'
      ? { fg: c.warning, bg: c.warningBg }
      : { fg: c.danger, bg: c.dangerBg };
