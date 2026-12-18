import { dueWithin2Days, readAppointmentTag } from './reminder.js';

const now = new Date('2026-12-13T03:00:00Z');
const d = (s: string) => new Date(s);

describe('nhắc lịch tiêm', () => {
  it('theo ngày hẹn, trong 2 ngày tới', () => {
    expect(dueWithin2Days(d('2026-12-15T01:00:00Z'), null, null, now)).toBe('2026-12-15');
    expect(dueWithin2Days(d('2026-12-16T01:00:00Z'), null, null, now)).toBeNull();
    expect(dueWithin2Days(d('2026-12-12T01:00:00Z'), null, null, now)).toBeNull();
  });
  it('chưa có ngày hẹn thì tính từ ngày sinh', () => {
    expect(dueWithin2Days(null, d('2026-10-14T00:00:00Z'), '2', now)).toBe('2026-12-14');
    expect(dueWithin2Days(null, d('2026-01-01T00:00:00Z'), 2, now)).toBeNull();
  });
});

describe('thẻ ngày hẹn từ app', () => {
  it('đọc [HEN|dd/mm/yyyy] và dùng làm ngày hẹn', () => {
    const appt = readAppointmentTag('[HEN|15/12/2026] mang sổ tiêm');
    expect(appt).not.toBeNull();
    expect(dueWithin2Days(appt, null, null, now)).toBe('2026-12-15');
  });
  it('không có thẻ hoặc sai ngày thì null', () => {
    expect(readAppointmentTag('mang sổ tiêm')).toBeNull();
    expect(readAppointmentTag(null)).toBeNull();
    expect(readAppointmentTag('[HEN|31/02/2026]')).toBeNull();
  });
});
