
import { useEffect, useSyncExternalStore } from 'react';
import { getUserId } from '../../api/session';
import { syncReminders } from '../../services/reminders';
import {
  createScheduledTask,
  deleteScheduledTask,
  listDays,
  listDayTasks,
  STATUS_DONE,
  STATUS_PENDING,
  TASK_TARGET,
  TASK_TYPE,
  updateScheduledTask,
  type TaskBody,
} from '../../api/taskApi';

export type Repeat = 'none' | 'daily' | 'weekly';
export type Task = {
  id: string;
  dayID?: string;
  title: string;
  desc?: string;
  date: string; 
  time: string; 
  repeat: Repeat;
  repeatDays: number[];
  remind: number; 
  tag?: string;
};
export type Completion = { time: string; note?: string; tag?: string };
export type Occ = { key: string; task: Task; date: Date; dateStr: string; time: string; done?: Completion };
export type TaskState = { tasks: Task[]; done: Record<string, Completion>; loading: boolean; error: string | null };


const p2 = (n: number) => String(n).padStart(2, '0');
export const fmt = (d: Date) => `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()}`;
export const parse = (s: string): Date | null => {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s.trim());
  if (!m) return null;
  const d = new Date(+m[3], +m[2] - 1, +m[1]);
  return isNaN(d.getTime()) || d.getDate() !== +m[1] ? null : d;
};
export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
export const nowHHmm = () => {
  const n = new Date();
  return `${p2(n.getHours())}:${p2(n.getMinutes())}`;
};
const toMin = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
};
const atTime = (d: Date, t: string) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), Math.floor(toMin(t) / 60), toMin(t) % 60);

export const DOW_FULL = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
export const DOW_SHORT = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
export const DOW_ORDER = [1, 2, 3, 4, 5, 6, 0];
export const shortDateVN = (d: Date) => `${DOW_FULL[d.getDay()]}, ${d.getDate()} tháng ${d.getMonth() + 1}`;
export const fullDateVN = (d: Date) => `${shortDateVN(d)} năm ${d.getFullYear()}`;
export const dm = (d: Date) => `${p2(d.getDate())}/${p2(d.getMonth() + 1)}`;
export const dayLabel = (d: Date, today = new Date()) =>
  sameDay(d, today) ? `Hôm nay (${dm(d)})` : sameDay(d, addDays(today, 1)) ? `Ngày mai (${DOW_FULL[d.getDay()]}, ${dm(d)})` : shortDateVN(d);

export const isoWeek = (d: Date) => {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return Math.ceil(((+t - +y0) / 86400000 + 1) / 7);
};

export const REMIND_OPTIONS = [
  { label: 'Không nhắc', min: 0 },
  { label: 'Có nhắc', min: 15 },
];

export const occursOn = (t: Task, d: Date) => {
  const start = parse(t.date);
  return !!start && sameDay(startOfDay(d), start);
};

const mk = (s: TaskState, t: Task, d: Date): Occ => {
  const dateStr = fmt(d);
  const key = `${t.id}@${dateStr}`;
  return { key, task: t, date: d, dateStr, time: t.time, done: s.done[key] };
};

export const occurrencesOn = (s: TaskState, d: Date): Occ[] =>
  s.tasks
    .filter((t) => occursOn(t, d))
    .map((t) => mk(s, t, startOfDay(d)))
    .sort((a, b) => toMin(a.time) - toMin(b.time));

/** Việc đã quá giờ mà chưa làm */
export const overdueOccurrences = (s: TaskState, now = new Date()): (Occ & { lateMin: number })[] => {
  const out: (Occ & { lateMin: number })[] = [];
  for (const t of s.tasks) {
    const d = parse(t.date);
    if (!d) continue;
    const o = mk(s, t, startOfDay(d));
    const when = atTime(d, t.time);
    if (when < now && !o.done) out.push({ ...o, lateMin: Math.round((+now - +when) / 60000) });
  }
  return out.sort((a, b) => b.lateMin - a.lateMin);
};
export const lateText = (min: number) => (min < 60 ? `Trễ ${min} phút` : min < 1440 ? `Trễ ${Math.floor(min / 60)} giờ` : `Trễ ${Math.floor(min / 1440)} ngày`);

export function weekStats(s: TaskState, now = new Date()) {
  const today = startOfDay(now);
  const dow = (today.getDay() + 6) % 7;
  let total = 0;
  let done = 0;
  for (let i = 0; i <= dow; i++) {
    const occ = occurrencesOn(s, addDays(today, -i));
    total += occ.length;
    done += occ.filter((o) => o.done).length;
  }
  return { total, done, pct: total ? Math.round((done / total) * 100) : 0 };
}

const raw = (r: any, ...keys: string[]) => keys.map((k) => r?.[k]).find((v) => v !== undefined && v !== null);

const asList = (d: any): any[] => {
  if (Array.isArray(d)) return d;
  if (!d || typeof d !== 'object') return [];
  for (const k of ['data', 'scheduledTasks', 'tasks', 'items', 'rows', 'result']) {
    if (Array.isArray(d[k])) return d[k];
  }
  return (Object.values(d).find(Array.isArray) as any[]) ?? [];
};

const toTask = (r: any, dayID?: string, dayDate?: string): Task | null => {
  let dt = new Date(raw(r, 'datetime', 'dateTime', 'scheduledAt', 'startTime') as string);
  if (isNaN(dt.getTime())) {
    const t = String(raw(r, 'time', 'datetime', 'startTime') ?? '');
    const m = /(\d{1,2}):(\d{2})/.exec(t);
    const base = dayDate ? new Date(dayDate) : null;
    if (!m || !base || isNaN(base.getTime())) return null;
    dt = new Date(base.getFullYear(), base.getMonth(), base.getDate(), +m[1], +m[2]);
  }
  return {
    id: String(raw(r, 'ID', 'id')),
    dayID: String(raw(r, 'dayID', 'scheduledDayID') ?? dayID ?? ''),
    title: String(r.title ?? ''),
    desc: r.content || undefined,
    date: fmt(dt),
    time: `${p2(dt.getHours())}:${p2(dt.getMinutes())}`,
    repeat: 'none',
    repeatDays: [],
    remind: r.alarming ? 15 : 0,
  };
};

const isDone = (r: any) => String(r.status ?? '').toLowerCase() === STATUS_DONE;

const toBody = (t: Omit<Task, 'id'> | Task, status = STATUS_PENDING): { date: string; body: TaskBody } => {
  const d = parse(t.date) ?? new Date();
  const [h, m] = t.time.split(':').map(Number);
  const when = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h || 0, m || 0);
  return {
    date: `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`,
    body: {
      title: t.title.slice(0, 20),
      content: (t.desc || t.title).slice(0, 100),
      datetime: when.toISOString(),
      status,
      type: TASK_TYPE,
      target: TASK_TARGET,
      isPublic: false,
      alarming: t.remind > 0,
    },
  };
};

let state: TaskState = { tasks: [], done: {}, loading: false, error: null };
const subs = new Set<() => void>();
const set = (n: TaskState) => {
  state = n;
  subs.forEach((f) => f());
};
const errText = (e: any) =>
  e?.response?.data?.message ? ([] as string[]).concat(e.response.data.message).join('\n') : e?.message ?? 'Lỗi không xác định';

export const taskStore = {
  get: () => state,
  subscribe: (f: () => void) => {
    subs.add(f);
    return () => subs.delete(f);
  },

  refresh: async () => {
    const userID = getUserId();
    if (!userID) return;
    set({ ...state, loading: true, error: null });
    try {
      const daysRes = await listDays(userID);
      const days = asList(daysRes.data);

      const lists = await Promise.all(
        days.map(async (d) => {
          const dayID = String(raw(d, 'ID', 'id'));
          const dayDate = raw(d, 'date') as string | undefined;
          if (Array.isArray(d.scheduledTasks)) return { dayID, dayDate, rows: d.scheduledTasks as any[] };
          const res = await listDayTasks(dayID);
          return { dayID, dayDate, rows: asList(res.data) };
        }),
      );

      const tasks: Task[] = [];
      const done: Record<string, Completion> = {};
      for (const { dayID, dayDate, rows } of lists) {
        for (const r of rows) {
          const t = toTask(r, dayID, dayDate);
          if (!t) continue;
          tasks.push(t);
          if (isDone(r)) {
            const key = `${t.id}@${t.date}`;
            done[key] = state.done[key] ?? { time: t.time };
          }
        }
      }
      set({ tasks, done, loading: false, error: null });
      void syncReminders(tasks, done);
    } catch (e) {
      set({ ...state, loading: false, error: errText(e) });
    }
  },

  addTask: async (t: Omit<Task, 'id'>) => {
    const userID = getUserId();
    if (!userID) throw new Error('Chưa đăng nhập');
    const { date, body } = toBody(t);
    await createScheduledTask(userID, date, body);
    await taskStore.refresh();
  },

  updateTask: async (id: string, patch: Partial<Task>) => {
    const cur = state.tasks.find((x) => x.id === id);
    if (!cur) return;
    const status = state.done[`${id}@${cur.date}`] ? STATUS_DONE : STATUS_PENDING;
    const { body } = toBody({ ...cur, ...patch }, status);
    await updateScheduledTask(id, body);
    await taskStore.refresh();
  },

  deleteTask: async (id: string) => {
    await deleteScheduledTask(id);
    await taskStore.refresh();
  },

  complete: async (key: string, c: Completion) => {
    const before = state;
    set({ ...state, done: { ...state.done, [key]: c } });
    void syncReminders(state.tasks, state.done);
    try {
      await updateScheduledTask(key.split('@')[0], { status: STATUS_DONE });
    } catch (e) {
      set({ ...before, error: errText(e) });
    }
  },

  uncomplete: async (key: string) => {
    const before = state;
    const { [key]: _, ...rest } = state.done;
    set({ ...state, done: rest });
    void syncReminders(state.tasks, state.done);
    try {
      await updateScheduledTask(key.split('@')[0], { status: STATUS_PENDING });
    } catch (e) {
      set({ ...before, error: errText(e) });
    }
  },
};

export const useTasks = () => useSyncExternalStore(taskStore.subscribe, taskStore.get, taskStore.get);

export const useTaskSync = () => {
  useEffect(() => {
    taskStore.refresh();
  }, []);
};