export type ReminderTask = {
  id: string;
  title: string;
  desc?: string;
  date: string;
  time: string;
  remind: number;
};

export type PlannedReminder = { key: string; title: string; body: string; at: Date };

export const MAX_REMINDERS = 50;

const startOf = (t: ReminderTask): Date | null => {
  const d = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(t.date.trim());
  const h = /^(\d{1,2}):(\d{2})$/.exec(t.time.trim());
  if (!d || !h) return null;
  const out = new Date(+d[3], +d[2] - 1, +d[1], +h[1], +h[2]);
  return Number.isNaN(out.getTime()) || out.getDate() !== +d[1] ? null : out;
};

/**
 * Các lần nhắc sắp tới, theo thứ tự thời gian: việc chưa xong, có bật nhắc, giờ nhắc còn ở tương lai.
 * `done` dùng khóa `${id}@${date}` giống taskStore.
 */
export function planReminders(
  tasks: ReminderTask[],
  done: Record<string, unknown>,
  now: Date = new Date(),
  limit: number = MAX_REMINDERS,
): PlannedReminder[] {
  const out: PlannedReminder[] = [];
  for (const t of tasks) {
    if (!(t.remind > 0)) continue;
    if (done[`${t.id}@${t.date}`]) continue;
    const start = startOf(t);
    if (!start) continue;
    const at = new Date(start.getTime() - t.remind * 60_000);
    if (at.getTime() <= now.getTime()) continue;
    out.push({
      key: `${t.id}@${t.date}`,
      title: t.title || 'Nhắc việc',
      body: `${t.time} · ${t.desc || t.title}`.slice(0, 120),
      at,
    });
  }
  return out.sort((a, b) => a.at.getTime() - b.at.getTime()).slice(0, limit);
}
