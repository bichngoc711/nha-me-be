import { addMonths, planVaccineReminders } from '../services/reminders/vaccinePlan';

const recs = [
  { injectionName: 'Viêm gan B', purpose: 'Phòng viêm gan B', recommendedMonthOldBegin: 0 },
  { injectionName: '5 trong 1', purpose: 'Phòng 5 bệnh', recommendedMonthOldBegin: 2 },
  { injectionName: 'Sởi', recommendedMonthOldBegin: 9 },
];
const birth = new Date(2026, 9, 10);

describe('addMonths', () => {
  it('ngày không tồn tại thì lùi về cuối tháng', () => {
    expect(addMonths(new Date(2026, 0, 31), 1).getDate()).toBe(28);
  });
});

describe('planVaccineReminders', () => {
  const now = new Date(2026, 11, 5, 12);

  it('bỏ mũi đã quá hạn, nhắc 8:00 hôm trước ngày đến hạn', () => {
    const out = planVaccineReminders({ birth, recs, records: [], now });
    expect(out.map((r) => r.title)).toEqual(['Sắp đến lịch tiêm: 5 trong 1', 'Sắp đến lịch tiêm: Sởi']);
    expect(out[0].at.getTime()).toBe(new Date(2026, 11, 9, 8).getTime());
  });

  it('bỏ mũi đã tiêm (khớp tên không dấu, không phân biệt hoa thường)', () => {
    const out = planVaccineReminders({ birth, recs, records: [{ name: '5 TRONG 1', status: 'done' }], now });
    expect(out).toHaveLength(1);
  });

  it('mũi chỉ có bản ghi chưa tiêm thì vẫn nhắc', () => {
    const out = planVaccineReminders({ birth, recs, records: [{ name: '5 trong 1', status: 'upcoming' }], now });
    expect(out).toHaveLength(2);
  });

  it('hôm trước đã qua nhưng ngày đến hạn chưa tới thì nhắc đúng ngày đến hạn', () => {
    const late = new Date(2026, 11, 9, 20);
    const out = planVaccineReminders({ birth, recs, records: [], now: late });
    expect(out[0].at.getTime()).toBe(new Date(2026, 11, 10, 8).getTime());
  });

  it('thiếu ngày sinh hoặc ngày sinh sai thì không nhắc', () => {
    expect(planVaccineReminders({ birth: null, recs, records: [], now })).toHaveLength(0);
    expect(planVaccineReminders({ birth: 'abc', recs, records: [], now })).toHaveLength(0);
  });

  it('giới hạn số lần nhắc', () => {
    expect(planVaccineReminders({ birth, recs, records: [], now, limit: 1 })).toHaveLength(1);
  });
});
