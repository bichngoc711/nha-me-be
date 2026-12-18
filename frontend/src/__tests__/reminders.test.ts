import { MAX_REMINDERS, planReminders, ReminderTask } from '../services/reminders/plan';
const now = new Date(2026, 11, 5, 8, 0);
const task = (o: Partial<ReminderTask> = {}): ReminderTask => ({
  id: '1', title: 'Uống thuốc', date: '05/12/2026', time: '09:00', remind: 15, ...o,
});

describe('planReminders', () => {
  it('nhắc trước giờ bắt đầu đúng số phút', () => {
    const [r] = planReminders([task()], {}, now);
    expect(r.at.getTime()).toBe(new Date(2026, 11, 5, 8, 45).getTime());
    expect(r.key).toBe('1@05/12/2026');
  });
  it('bỏ việc không bật nhắc', () => {
    expect(planReminders([task({ remind: 0 })], {}, now)).toHaveLength(0);
  });
  it('bỏ việc đã hoàn thành', () => {
    expect(planReminders([task()], { '1@05/12/2026': { time: '09:00' } }, now)).toHaveLength(0);
  });
  it('bỏ lần nhắc đã qua', () => {
    expect(planReminders([task({ time: '08:10' })], {}, now)).toHaveLength(0);
  });
  it('bỏ ngày giờ không hợp lệ', () => {
    expect(planReminders([task({ date: '31/02/2026' }), task({ time: 'abc' })], {}, now)).toHaveLength(0);
  });
  it('sắp xếp theo thời gian và giới hạn số lượng', () => {
    const many = Array.from({ length: 80 }, (_, i) => task({ id: String(i), date: `${String((i % 28) + 6).padStart(2, '0')}/12/2026` }));
    const out = planReminders(many, {}, now);
    expect(out).toHaveLength(MAX_REMINDERS);
    for (let i = 1; i < out.length; i++) expect(out[i].at.getTime() >= out[i - 1].at.getTime()).toBe(true);
  });
});
