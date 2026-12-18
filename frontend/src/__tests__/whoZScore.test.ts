import {
  buildModel,
  classify,
  conclude,
  fitLMS,
  fmtPercentile,
  fmtZ,
  lmsValueAt,
  LMS,
  normCdf,
  percentileValues,
  trendOf,
  zToPercentile,
} from '../screens/growth/whoZScore';
import type { SDBand } from '../screens/growth/growthData';

const BOY_BIRTH_WEIGHT: LMS = { L: 0.3487, M: 3.3464, S: 0.14602 };
const BOY_12M_HEIGHT: LMS = { L: 1, M: 75.7, S: 0.0316 };

const Z_KEYS: [keyof SDBand, number][] = [['m3', -3], ['m2', -2], ['m1', -1], ['p1', 1], ['p2', 2], ['p3', 3]];
const bandOf = (lms: LMS, round = false): SDBand => {
  const out: SDBand = {};
  for (const [k, z] of Z_KEYS) {
    const v = lmsValueAt(lms, z) as number;
    out[k] = round ? Math.round(v * 10) / 10 : v;
  }
  return out;
};

describe('normCdf / percentile', () => {
  it('các điểm quen thuộc', () => {
    expect(normCdf(0)).toBeCloseTo(0.5, 6);
    expect(normCdf(1.96)).toBeCloseTo(0.975, 3);
    expect(zToPercentile(-1.8808)).toBeCloseTo(3, 1);
    expect(zToPercentile(1.0364)).toBeCloseTo(85, 0);
  });
  it('đối xứng', () => {
    expect(normCdf(-1.3) + normCdf(1.3)).toBeCloseTo(1, 6);
  });
});

describe('fitLMS', () => {
  it('khôi phục L, S từ các mốc SD chính xác', () => {
    const f = fitLMS(bandOf(BOY_BIRTH_WEIGHT), BOY_BIRTH_WEIGHT.M)!;
    expect(f.L).toBeCloseTo(BOY_BIRTH_WEIGHT.L, 1);
    expect(f.S).toBeCloseTo(BOY_BIRTH_WEIGHT.S, 3);
  });
  it('chiều cao (L = 1) → L xấp xỉ 1', () => {
    const f = fitLMS(bandOf(BOY_12M_HEIGHT), BOY_12M_HEIGHT.M)!;
    expect(f.L).toBeCloseTo(1, 1);
  });
  it('thiếu trung vị hoặc thiếu mốc → undefined', () => {
    expect(fitLMS(bandOf(BOY_BIRTH_WEIGHT), undefined)).toBeUndefined();
    expect(fitLMS({ m2: 2.5, p2: 4.4 }, 3.3)).toBeUndefined();
    expect(fitLMS(undefined, 3.3)).toBeUndefined();
  });
});

describe('buildModel – z-score', () => {
  const model = buildModel('weight', bandOf(BOY_BIRTH_WEIGHT), BOY_BIRTH_WEIGHT.M)!;

  it('đúng trung vị → z = 0, P50', () => {
    expect(model.zOf(BOY_BIRTH_WEIGHT.M)).toBeCloseTo(0, 3);
    expect(zToPercentile(model.zOf(BOY_BIRTH_WEIGHT.M))).toBeCloseTo(50, 1);
  });
  it('khớp công thức LMS của WHO', () => {
    const { L, M, S } = BOY_BIRTH_WEIGHT;
    const x = 4;
    const expected = (Math.pow(x / M, L) - 1) / (L * S);
    expect(model.zOf(x)).toBeCloseTo(expected, 2);
  });
  it('đi qua đúng các mốc ±SD', () => {
    expect(model.zOf(lmsValueAt(BOY_BIRTH_WEIGHT, -2) as number)).toBeCloseTo(-2, 1);
    expect(model.zOf(lmsValueAt(BOY_BIRTH_WEIGHT, 1) as number)).toBeCloseTo(1, 1);
  });
  it('bảng làm tròn 0.1 vẫn cho z sai lệch nhỏ (< 0.2)', () => {
    const r = buildModel('weight', bandOf(BOY_BIRTH_WEIGHT, true), Math.round(BOY_BIRTH_WEIGHT.M * 10) / 10)!;
    for (const x of [2.5, 3.0, 3.6, 4.2]) {
      expect(Math.abs(r.zOf(x) - model.zOf(x))).toBeLessThan(0.2);
    }
  });
  it('cân nặng: ngoài ±3SD ngoại suy tuyến tính (không bị LMS làm cong)', () => {
    const sd3 = lmsValueAt(BOY_BIRTH_WEIGHT, 3) as number;
    const sd2 = lmsValueAt(BOY_BIRTH_WEIGHT, 2) as number;
    expect(model.zOf(sd3 + (sd3 - sd2))).toBeCloseTo(4, 1);
  });
  it('chiều cao: z đơn điệu theo giá trị đo', () => {
    const h = buildModel('height', bandOf(BOY_12M_HEIGHT), BOY_12M_HEIGHT.M)!;
    expect(h.zOf(70)).toBeLessThan(h.zOf(75.7));
    expect(h.zOf(75.7)).toBeLessThan(h.zOf(80));
    expect(h.zOf(75.7 - 2 * 0.0316 * 75.7)).toBeCloseTo(-2, 1);
  });
  it('không có band → undefined', () => {
    expect(buildModel('weight', undefined, 3.3)).toBeUndefined();
  });
});

describe('percentileValues', () => {
  it('P3 < P15 < P50 < P85 < P97 và P50 = trung vị', () => {
    const m = buildModel('weight', bandOf(BOY_BIRTH_WEIGHT), BOY_BIRTH_WEIGHT.M)!;
    const v = percentileValues(m);
    expect(v.map((x) => x.p)).toEqual([3, 15, 50, 85, 97]);
    for (let i = 1; i < v.length; i++) expect(v[i].v).toBeGreaterThan(v[i - 1].v);
    expect(v[2].v).toBeCloseTo(BOY_BIRTH_WEIGHT.M, 3);
  });
});

describe('dự phòng tuyến tính khi không dựng được LMS', () => {
  it('chỉ có ±2SD + trung vị vẫn tính được z', () => {
    const m = buildModel('weight', { m2: 2.5, p2: 4.4 }, 3.3)!;
    expect(m.kind).toBe('linear');
    expect(m.zOf(3.3)).toBeCloseTo(0, 6);
    const m2 = buildModel('weight', { m3: 2.1, m2: 2.5, p2: 4.4 }, 3.3)!;
    expect(m2.kind).toBe('linear');
    expect(m2.zOf(3.3)).toBeCloseTo(0, 6);
    expect(m2.zOf(2.5)).toBeCloseTo(-2, 6);
    expect(m2.zOf(4.4)).toBeCloseTo(2, 6);
  });
});

describe('classify', () => {
  it('cân nặng: ngưỡng −3 / −2 / +2 / +3', () => {
    expect(classify('weight', -3.2)).toMatchObject({ label: 'Nhẹ cân nặng', tone: 'danger', seeDoctor: true });
    expect(classify('weight', -2.1)).toMatchObject({ label: 'Nhẹ cân', tone: 'warn', seeDoctor: true });
    expect(classify('weight', -2)).toMatchObject({ label: 'Bình thường', tone: 'ok' });
    expect(classify('weight', 2)).toMatchObject({ label: 'Bình thường', tone: 'ok' });
    expect(classify('weight', 2.5)).toMatchObject({ label: 'Cân nặng cao', tone: 'warn' });
    expect(classify('weight', 3.5)).toMatchObject({ tone: 'danger', seeDoctor: true });
  });
  it('chiều cao: thấp còi khi z < −2', () => {
    expect(classify('height', -2.5)).toMatchObject({ label: 'Thấp còi', tone: 'warn', seeDoctor: true });
    expect(classify('height', -3.5)).toMatchObject({ label: 'Thấp còi nặng', tone: 'danger' });
    expect(classify('height', 0.4)).toMatchObject({ label: 'Bình thường' });
  });
});

describe('conclude', () => {
  it('không có số đo → undefined', () => {
    expect(conclude()).toBeUndefined();
  });
  it('cả hai bình thường → Bình thường', () => {
    expect(conclude(classify('weight', 0), classify('height', 0.5))).toMatchObject({ label: 'Bình thường', tone: 'ok', seeDoctor: false });
  });
  it('nhẹ cân nhưng cao bình thường → Nhẹ cân', () => {
    const c = conclude(classify('weight', -2.4), classify('height', -0.5))!;
    expect(c.label).toBe('Nhẹ cân');
    expect(c.seeDoctor).toBe(true);
  });
  it('thấp còi + nhẹ cân → gộp nhãn, lấy mức nặng nhất', () => {
    const c = conclude(classify('weight', -2.4), classify('height', -3.2))!;
    expect(c.label).toBe('Nhẹ cân • Thấp còi nặng');
    expect(c.tone).toBe('danger');
  });
  it('mới có một chỉ số → nhắc nhập thêm', () => {
    expect(conclude(classify('weight', 0))!.advice).toContain('chiều cao');
  });
});

describe('trendOf', () => {
  it('cách nhau < 14 ngày → chưa kết luận', () => {
    expect(trendOf(0, -1.5, 10)).toBeUndefined();
  });
  it('z giảm ≥ 1 → tụt đường', () => {
    expect(trendOf(0.2, -1.1, 30)).toMatchObject({ tone: 'warn' });
  });
  it('z đổi < 1 → ổn định', () => {
    expect(trendOf(0.2, -0.4, 30)).toMatchObject({ tone: 'ok', label: 'Giữ đường tăng trưởng ổn định' });
  });
});

describe('định dạng', () => {
  it('fmtZ', () => {
    expect(fmtZ(1.234)).toBe('+1.2');
    expect(fmtZ(-0.76)).toBe('-0.8');
    expect(fmtZ(0.01)).toBe('0.0');
  });
  it('fmtPercentile', () => {
    expect(fmtPercentile(0.2)).toBe('dưới P1');
    expect(fmtPercentile(99.6)).toBe('trên P99');
    expect(fmtPercentile(12.4)).toBe('P12');
  });
});
