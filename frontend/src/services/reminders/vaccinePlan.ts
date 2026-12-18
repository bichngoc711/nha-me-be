import { parseVnDate, readVaccineDate } from '../../utils/vaccineDateTag';
import type { PlannedReminder } from './plan';

export type VaccineRec = {
  injectionName: string;
  purpose?: string;
  recommendedMonthOldBegin: number;
  recommededMonthOldEnd?: number;
};
export type VaccineRecord = { name: string; status?: string; note?: string };

export const MAX_VACCINE_REMINDERS = 20;
const REMIND_HOUR = 8;

const norm = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').trim();

/** Cộng tháng, ngày không có trong tháng đích (31/1 + 1 tháng) thì lùi về ngày cuối tháng. */
export const addMonths = (d: Date, months: number): Date => {
  const out = new Date(d.getFullYear(), d.getMonth() + months, 1);
  const last = new Date(out.getFullYear(), out.getMonth() + 1, 0).getDate();
  out.setDate(Math.min(d.getDate(), last));
  return out;
};

const isDone = (rec: VaccineRec, records: VaccineRecord[]) => {
  const k = norm(rec.injectionName);
  return records.some((r) => {
    const n = norm(r.name ?? '');
    const covered = r.status === 'done' || !!readVaccineDate(r.note).date;
    return covered && !!n && (n.includes(k) || k.includes(n));
  });
};

/**
 * Mỗi mũi chưa tiêm và chưa đến hạn có một lần nhắc lúc 8:00 trước ngày đến hạn 1 ngày
 * (nếu lúc đó đã qua nhưng ngày đến hạn chưa tới thì nhắc 8:00 đúng ngày đến hạn).
 * Mũi đã quá hạn không nhắc ở đây (màn hình tiêm chủng đã báo "quá hạn").
 */
export function planVaccineReminders(opts: {
  birth: Date | string | null | undefined;
  recs: VaccineRec[];
  records: VaccineRecord[];
  babyName?: string;
  now?: Date;
  limit?: number;
}): PlannedReminder[] {
  const { recs, records, babyName = 'bé', now = new Date(), limit = MAX_VACCINE_REMINDERS } = opts;
  if (!opts.birth) return [];
  const birth = opts.birth instanceof Date ? opts.birth : new Date(opts.birth);
  if (isNaN(birth.getTime())) return [];

  const out: PlannedReminder[] = [];
  for (const r of recs) {
    const m = r?.recommendedMonthOldBegin;
    if (!r?.injectionName || !Number.isFinite(m) || m < 0) continue;
    if (isDone(r, records)) continue;

    const due = addMonths(birth, m);
    const dueAt = new Date(due.getFullYear(), due.getMonth(), due.getDate(), REMIND_HOUR);
    const eve = new Date(dueAt.getTime() - 24 * 3600_000);
    const at = eve.getTime() > now.getTime() ? eve : dueAt;
    if (at.getTime() <= now.getTime()) continue;

    const y = due.getFullYear();
    const key = `vaccine:${norm(r.injectionName)}@${y}-${due.getMonth() + 1}-${due.getDate()}`;
    out.push({
      key,
      title: `Sắp đến lịch tiêm: ${r.injectionName}`,
      body: `${babyName} đến mốc ${m} tháng tuổi.${r.purpose ? ` ${r.purpose}.` : ''} Mẹ đặt lịch tại cơ sở tiêm chủng nhé.`.slice(0, 160),
      at,
    });
  }
  return out.sort((a, b) => a.at.getTime() - b.at.getTime()).slice(0, limit);
}

export type AppointmentRecord = { ID?: unknown; id?: unknown; name?: string; purpose?: string; status?: string; note?: string };

/**
 * Nhắc theo NGÀY HẸN mẹ nhập cho từng mũi (lưu trong thẻ ở note): 8:00 hôm trước ngày hẹn
 * (nếu đã qua thì 8:00 đúng ngày hẹn). Mũi đã tiêm hoặc ngày hẹn đã qua thì không nhắc.
 */
export function planVaccineAppointments(
  records: AppointmentRecord[],
  now: Date = new Date(),
  limit: number = MAX_VACCINE_REMINDERS,
): PlannedReminder[] {
  const out: PlannedReminder[] = [];
  for (const r of records ?? []) {
    if (!r?.name || r.status === 'done') continue;
    const { date } = readVaccineDate(r.note);
    const due = parseVnDate(date);
    if (!date || !due) continue;

    const dueAt = new Date(due.getFullYear(), due.getMonth(), due.getDate(), REMIND_HOUR);
    const eve = new Date(dueAt.getTime() - 24 * 3600_000);
    const at = eve.getTime() > now.getTime() ? eve : dueAt;
    if (at.getTime() <= now.getTime()) continue;

    out.push({
      key: `vaccine-appt:${String(r.ID ?? r.id ?? norm(r.name))}@${date}`,
      title: `Lịch hẹn tiêm: ${r.name}`,
      body: `Ngày hẹn ${date}.${r.purpose ? ` ${r.purpose}.` : ''} Mẹ nhớ đưa bé đi tiêm đúng hẹn nhé.`.slice(0, 160),
      at,
    });
  }
  return out.sort((a, b) => a.at.getTime() - b.at.getTime()).slice(0, limit);
}
