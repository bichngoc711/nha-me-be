export type Metric = 'weight' | 'height';

export const META: Record<
  Metric,
  { label: string; unit: string; tol: number; key: 'weightKg' | 'heightCm'; step: number }
> = {
  weight: { label: 'Cân nặng', unit: 'kg', tol: 0.15, key: 'weightKg', step: 0.1 },
  height: { label: 'Chiều cao', unit: 'cm', tol: 0.06, key: 'heightCm', step: 0.5 },
};

export type SDBand = { m3?: number; m2?: number; m1?: number; p1?: number; p2?: number; p3?: number };
const BAND_KEYS: (keyof SDBand)[] = ['m3', 'm2', 'm1', 'p1', 'p2', 'p3'];

export type RefRow = {
  month: number;
  weight?: number;
  height?: number;
  weightBand?: SDBand;
  heightBand?: SDBand;
};

export const interpolateBand = (rows: RefRow[], metric: Metric, months: number): SDBand | undefined => {
  const bk = metric === 'weight' ? 'weightBand' : 'heightBand';
  const pts = rows.filter((r) => r[bk]).sort((a, b) => a.month - b.month);
  if (pts.length === 0 || months < pts[0].month || months > pts[pts.length - 1].month) return undefined;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    if (months >= a.month && months <= b.month) {
      const t = b.month === a.month ? 0 : (months - a.month) / (b.month - a.month);
      const out: SDBand = {};
      for (const k of BAND_KEYS) {
        const x = (a[bk] as SDBand)[k];
        const y = (b[bk] as SDBand)[k];
        if (typeof x === 'number' && typeof y === 'number') out[k] = x + (y - x) * t;
      }
      return out;
    }
  }
  return pts.length === 1 ? (pts[0][bk] as SDBand) : undefined;
};

export const interpolateRef = (rows: RefRow[], metric: Metric, months: number): number | undefined => {
  const pts = rows.filter((r) => typeof r[metric] === 'number').sort((a, b) => a.month - b.month);
  if (pts.length === 0 || months < pts[0].month || months > pts[pts.length - 1].month) return undefined;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    if (months >= a.month && months <= b.month) {
      const t = b.month === a.month ? 0 : (months - a.month) / (b.month - a.month);
      return (a[metric] as number) + ((b[metric] as number) - (a[metric] as number)) * t;
    }
  }
  return pts.length === 1 ? pts[0][metric] : undefined;
};

export const assess = (metric: Metric, value: number, ref?: number, band?: SDBand) => {
  if (band && band.m2 !== undefined && band.p2 !== undefined) {
    if (band.m3 !== undefined && value < band.m3) return { label: 'Rất thấp so với chuẩn', ok: false };
    if (value < band.m2) return { label: 'Dưới chuẩn', ok: false };
    if (band.p3 !== undefined && value > band.p3) return { label: 'Rất cao so với chuẩn', ok: false };
    if (value > band.p2) return { label: 'Trên chuẩn', ok: false };
    return { label: 'Trong khoảng chuẩn', ok: true };
  }
  if (!ref) return { label: 'Chưa có bảng chuẩn WHO', ok: false };
  const r = value / ref;
  const tol = META[metric].tol;
  if (r < 1 - tol) return { label: 'Dưới chuẩn', ok: false };
  if (r > 1 + tol) return { label: 'Trên chuẩn', ok: false };
  return { label: 'Trong khoảng chuẩn', ok: true };
};

const pad = (n: number) => String(n).padStart(2, '0');
export const toISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromISO = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const fmtDate = (s: string) => {
  const d = fromISO(s);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
};
export const monthsBetween = (from: Date, to: Date) => (to.getTime() - from.getTime()) / (86400000 * 30.4375);

export const fmtNum = (n: number) => String(Math.round(n * 10) / 10);
export const fmtDelta = (n: number, unit: string) => `${n > 0 ? '+' : ''}${fmtNum(n)} ${unit}`;