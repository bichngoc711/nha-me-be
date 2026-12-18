import { ENUMS, LIMITS } from '../api/contracts';
import { EP } from '../api/endpoints';
import { encodeDiaper, encodeFeeding, encodeSleep, FEED_TYPE_API } from '../screens/diary/baby/diaryCodec';
import { encodeMomContent } from '../screens/diary/motherCodec';
let seed = 42;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
const text = (max: number) => 'xyz áéộ|,'.repeat(10).slice(0, Math.floor(rnd() * max));
const pickOne = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)];
const attempt = (fn: () => void) => {
  try {
    fn();
  } catch (e: any) {
    expect(/tối đa|quá dài/.test(e.message)).toBe(true);
  }
};

describe('encoder luôn tôn trọng giới hạn cột backend (fuzz)', () => {
  const N = 300;
  it('ăn / bú', () => {
    for (let i = 0; i < N; i++) {
      attempt(() => {
        const kind = pickOne(['breast', 'formula', 'mixed', 'solid', 'other']);
        const d = encodeFeeding({ kind, ml: Math.floor(rnd() * 300), left: 12, right: 9, food: text(20), note: text(20) });
        expect(d.length).toBeLessThanOrEqual(LIMITS.eating.description);
        expect(ENUMS.eatingType).toContain(FEED_TYPE_API[kind]);
      });
    }
  });
  it('giấc ngủ', () => {
    for (let i = 0; i < N; i++) {
      attempt(() => {
        const d = encodeSleep({ kind: pickOne(['day', 'night']), sleeping: rnd() > 0.5, tags: ['Ngủ sâu', 'Quấy khóc', 'Ngủ ngon'], note: text(30) });
        expect(d.length).toBeLessThanOrEqual(LIMITS.sleeping.description);
      });
    }
  });
  it('thay tã', () => {
    const stools = ['Màu vàng sáng', 'Màu xanh', 'Mềm, mịn', 'Lỏng', 'Cứng', 'Có nhầy'];
    for (let i = 0; i < N; i++) {
      attempt(() => {
        const e = encodeDiaper({ kind: pickOne(['wet', 'dirty', 'both', 'other']), skin: pickOne(['Bình thường', 'Hăm tã', 'Hơi đỏ']), stool: stools.filter(() => rnd() > 0.5), note: text(30) });
        expect(ENUMS.diaperingType).toContain(e.type);
        expect(e.quantity.length).toBeLessThanOrEqual(LIMITS.diapering.quantity);
        expect(e.color.length).toBeLessThanOrEqual(LIMITS.diapering.color);
        expect(e.structure.length).toBeLessThanOrEqual(LIMITS.diapering.structure);
        expect(e.description.length).toBeLessThanOrEqual(LIMITS.diapering.description);
      });
    }
  });
  it('nhật ký mẹ', () => {
    for (let i = 0; i < N; i++) {
      attempt(() => {
        const c = encodeMomContent({ kind: pickOne(['meal', 'mood', 'note'] as const), title: text(25), tag: text(10), text: text(110) });
        expect(c.length).toBeLessThanOrEqual(LIMITS.motherDiary.content);
      });
    }
  });
});

describe('EP: bảng đường dẫn khớp route backend', () => {
  it('route task khớp backend', () => {
    expect(EP.tasks.byId('7')).toBe('/users/scheduled-tasks/7');
    expect(EP.tasks.day('5')).toBe('/users/scheduled-tasks/day/5');
    expect(EP.tasks.ofUser('2')).toBe('/users/scheduled-tasks/of-user/2');
  });
  it('route thông báo', () => {
    expect(EP.notifications.ofUser('2', 0, 20)).toBe('/notifications/of-user/2/0/20');
  });
  it('các route con của bé', () => {
    expect(EP.children.vaccines('3')).toBe('/children/3/vaccination-records');
    expect(EP.children.eating('9')).toBe('/children/child-diary/9/eating-records');
  });
  it('unverified-user mã hóa email', () => {
    expect(EP.auth.unverifiedUser('a b@x.com')).toBe('/auth/unverified-user/a%20b%40x.com');
  });
  it('route tham chiếu y tế', () => {
    expect(EP.medical.whoGrowth).toBe('/medical-referenced/WHO/growth-references');
    expect(EP.medical.injectionRecommendations).toBe('/medical-referenced/vietnamMOH/injection-recommendations');
  });
});
