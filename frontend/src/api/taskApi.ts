import { cache } from '../services/offline/cache';
import { cachedGet } from '../services/offline/cachedGet';
import { FRESH_MS } from '../services/offline/freshness';
import { idOf, offlineCreate, offlineCreateChecked, offlineRaw } from '../services/offline/mutate';
import { isOnline } from '../services/offline/network';
import { isTempId } from '../utils/uuid';
import { api } from './client';
import { EP } from './endpoints';

export const STATUS_DONE = 'done';
export const STATUS_PENDING = 'pending';
export const TASK_TYPE = 'daily';
export const TASK_TARGET = 'child';

const DAYS = EP.tasks.days;
const TASK_URL = EP.tasks.create;
const TASK = EP.tasks.byId;
const DAYS_KEY = 'task-days';
const dayKey = (dayID: string) => `task-day:${dayID}`;

export type TaskBody = {
  title: string;
  content: string;
  datetime: string; 
  status: string;
  type: string;
  target: string;
  isPublic: boolean;
  alarming: boolean;
};

type Row = Record<string, any>;
const toRows = (d: any): Row[] => {
  if (Array.isArray(d)) return d;
  if (!d || typeof d !== 'object') return [];
  for (const k of ['data', 'scheduledTasks', 'tasks', 'items', 'rows', 'result']) {
    if (Array.isArray(d[k])) return d[k];
  }
  return (Object.values(d).find(Array.isArray) as Row[]) ?? [];
};

const p2 = (n: number) => String(n).padStart(2, '0');
const localYmd = (iso: unknown) => {
  const raw = String(iso);
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw; // ngày thuần từ backend: không đổi múi giờ
  const d = new Date(raw);
  return isNaN(d.getTime()) ? '' : `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
};

export const listDays = async (userID: string) => ({
  data: await cachedGet<Row[]>(
    DAYS_KEY,
    async () => toRows((await api.get(EP.tasks.ofUser(userID))).data),
    FRESH_MS,
  ),
});

export const listDayTasks = async (dayID: string) => {
  if (isTempId(dayID)) return { data: (await cache.get<Row[]>(dayKey(dayID))) ?? [] };
  return {
    data: await cachedGet<Row[]>(
      dayKey(dayID),
      async () => toRows((await api.get(EP.tasks.day(dayID))).data),
      FRESH_MS,
    ),
  };
};

const mapTaskCaches = async (dayID: string | undefined, fn: (rows: Row[]) => Row[]) => {
  if (dayID) {
    await cache.update<Row[] | null>(dayKey(dayID), (old) => (old ? fn(old) : old));
  }
  await cache.update<Row[] | null>(DAYS_KEY, (old) =>
    old
      ? old.map((d) => (Array.isArray(d.scheduledTasks) ? { ...d, scheduledTasks: fn(d.scheduledTasks) } : d))
      : old,
  );
};


const dayOfTask = async (taskID: string): Promise<string | undefined> => {
  const days = (await cache.get<Row[]>(DAYS_KEY)) ?? [];
  for (const d of days) {
    const dayID = idOf(d);
    if (!dayID) continue;
    const rows: Row[] = Array.isArray(d.scheduledTasks)
      ? d.scheduledTasks
      : (await cache.get<Row[]>(dayKey(dayID))) ?? [];
    if (rows.some((r) => idOf(r) === taskID)) return dayID;
  }
  return undefined;
};

const unwrapRow = (d: any): Row => (d && typeof d === 'object' && d.data && !Array.isArray(d.data) ? d.data : d) ?? {};

// Có mạng: gọi thẳng server (ngày -> việc) để dùng ID thật và hiện đúng lỗi server trả về,
// thay vì xếp hàng chờ rồi ghép ID tạm (dễ lỗi "bản ghi liên quan chưa được đồng bộ").
const createOnline = async (userID: string, date: string, body: TaskBody) => {
  // Lấy danh sách ngày MỚI từ server (không dùng cache cũ) để không tạo trùng scheduled day.
  let days: Row[];
  try {
    days = toRows((await api.get(EP.tasks.ofUser(userID))).data);
    await cache.update<Row[] | null>(DAYS_KEY, () => days);
  } catch {
    days = (await listDays(userID)).data;
  }
  // Backend bắt buộc có scheduled day trước, rồi mới tạo task với dayID của ngày đó.
  let dayID = idOf(days.find((d) => localYmd(d.date) === date) ?? {});
  if (!dayID) {
    const day = unwrapRow((await api.post(DAYS, { userID, date })).data);
    dayID = idOf(day);
    if (!dayID) throw new Error('Máy chủ không trả về ID của ngày công việc.');
    await cache.update<Row[] | null>(DAYS_KEY, (old) => [day, ...(old ?? [])]);
  }
  const task = unwrapRow((await api.post(TASK_URL, { dayID, ...body })).data);
  const id = dayID;
  await cache.update<Row[] | null>(dayKey(id), (old) => [task, ...(old ?? [])]);
  await cache.update<Row[] | null>(DAYS_KEY, (old) =>
    old
      ? old.map((d) =>
          idOf(d) === id && Array.isArray(d.scheduledTasks) ? { ...d, scheduledTasks: [task, ...d.scheduledTasks] } : d,
        )
      : old,
  );
  return task;
};

export const createScheduledTask = async (userID: string, date: string, body: TaskBody) => {
  if (await isOnline()) return createOnline(userID, date, body);
  let days: Row[] = [];
  try {
    days = (await listDays(userID)).data;
  } catch (e) {
    if (await isOnline()) throw e;
  }

  let dayID = idOf(days.find((d) => localYmd(d.date) === date) ?? {});
  if (!dayID) {
    const day = await offlineCreate({ url: DAYS, body: { userID, date }, cacheKey: DAYS_KEY });
    dayID = String(day.ID);
  }

  const task = await offlineCreateChecked({
    url: TASK_URL,
    body: { dayID, ...body },
    cacheKey: dayKey(dayID),
  });

  const id = dayID;
  await cache.update<Row[] | null>(DAYS_KEY, (old) =>
    old
      ? old.map((d) =>
          idOf(d) === id && Array.isArray(d.scheduledTasks)
            ? { ...d, scheduledTasks: [task, ...d.scheduledTasks] }
            : d,
        )
      : old,
  );

  return task;
};

export const updateScheduledTask = async (taskID: string, body: Partial<TaskBody>) => {
  const dayID = await dayOfTask(taskID);
  await offlineRaw({
    method: 'PUT',
    url: TASK(taskID),
    body,
    entityId: taskID,
    apply: () =>
      mapTaskCaches(dayID, (rows) => rows.map((r) => (idOf(r) === taskID ? { ...r, ...body } : r))),
  });
};

export const deleteScheduledTask = async (taskID: string) => {
  const dayID = await dayOfTask(taskID);
  await offlineRaw({
    method: 'DELETE',
    url: TASK(taskID),
    entityId: taskID,
    apply: () => mapTaskCaches(dayID, (rows) => rows.filter((r) => idOf(r) !== taskID)),
  });
};