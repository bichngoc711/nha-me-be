import { loadAppSettings } from '../settings/appSettings';
import { planReminders, ReminderTask } from './plan';
import { AppointmentRecord, planVaccineAppointments, planVaccineReminders } from './vaccinePlan';

let N: any = null;
try {
  N = require('expo-notifications');
} catch {
  N = null;
}

const KIND = 'task-reminder';
const VACCINE_KIND = 'vaccine-reminder';
const VACCINE_APPT_KIND = 'vaccine-appt-reminder';
const NOTI_ROUTE = '/notifications';
const EXAM_KIND = 'exam-reminder';
const DIARY_KIND = 'diary-reminder';
const CHANNEL = 'reminders';
let ready = false;

type VaccineOpts = Parameters<typeof planVaccineReminders>[0];

let lastTasks: { tasks: ReminderTask[]; done: Record<string, unknown> } | null = null;
let lastVaccine: VaccineOpts | null = null;
let lastAppts: AppointmentRecord[] | null = null;
type ExamRow = { ID?: unknown; title?: string; scheduledDate?: string; reminder?: boolean; examinationSite?: string };
let lastExams: ExamRow[] | null = null;

let chain: Promise<unknown> = Promise.resolve();
const enqueue = (fn: () => Promise<void>): Promise<void> => {
  const run = chain.then(fn, fn).catch(() => {});
  chain = run;
  return run;
};

async function ensureReady(): Promise<boolean> {
  if (!N) return false;
  if (ready) return true;
  try {
    N.setNotificationHandler?.({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });
    await N.setNotificationChannelAsync?.(CHANNEL, {
      name: 'Nhắc việc',
      importance: N.AndroidImportance?.HIGH ?? 4,
    });
    let perm = await N.getPermissionsAsync();
    if (!perm.granted && perm.canAskAgain !== false) perm = await N.requestPermissionsAsync();
    ready = !!perm.granted;
    return ready;
  } catch {
    return false;
  }
}

async function cancelOurs(kind: string) {
  if (!N) return;
  const all: any[] = (await N.getAllScheduledNotificationsAsync?.()) ?? [];
  await Promise.all(
    all
      .filter((n) => n?.content?.data?.kind === kind)
      .map((n) => N.cancelScheduledNotificationAsync(n.identifier).catch(() => {})),
  );
}

const schedule = (kind: string, r: { key: string; title: string; body: string; at: Date }, route?: string) =>
  N.scheduleNotificationAsync({
    content: { title: r.title, body: r.body, data: { kind, key: r.key, ...(route ? { route } : {}) } },
    trigger: { type: N.SchedulableTriggerInputTypes?.DATE ?? 'date', date: r.at, channelId: CHANNEL },
  });

/** Xóa rồi lập lại toàn bộ lịch nhắc từ danh sách việc hiện tại (đơn giản, không bị lệch trạng thái). */
export function syncReminders(tasks: ReminderTask[], done: Record<string, unknown>): Promise<void> {
  lastTasks = { tasks, done };
  return enqueue(async () => {
    if (!N) return;
    const { remindTasks } = await loadAppSettings();
    if (!remindTasks) {
      await cancelOurs(KIND);
      return;
    }
    if (!(await ensureReady())) return;
    await cancelOurs(KIND);
    for (const r of planReminders(tasks, done)) await schedule(KIND, r, NOTI_ROUTE);
  });
}

/** Lập lại lịch nhắc tiêm chủng của bé từ ngày sinh + khuyến cáo Bộ Y tế (mẹ không phải nhập tay). */
export function syncVaccineReminders(opts: VaccineOpts): Promise<void> {
  lastVaccine = opts;
  return enqueue(async () => {
    if (!N) return;
    const { remindVaccine } = await loadAppSettings();
    if (!remindVaccine) {
      await cancelOurs(VACCINE_KIND);
      return;
    }
    if (!(await ensureReady())) return;
    await cancelOurs(VACCINE_KIND);
    for (const r of planVaccineReminders(opts)) await schedule(VACCINE_KIND, r, NOTI_ROUTE);
  });
}

/** Nhắc đúng NGÀY HẸN tiêm mẹ đã nhập (8:00 hôm trước ngày hẹn). Gọi mỗi khi danh sách mũi tiêm tải lại. */
export function syncVaccineAppointments(records: AppointmentRecord[]): Promise<void> {
  lastAppts = records;
  return enqueue(async () => {
    if (!N) return;
    const { remindVaccine } = await loadAppSettings();
    if (!remindVaccine) {
      await cancelOurs(VACCINE_APPT_KIND);
      return;
    }
    if (!(await ensureReady())) return;
    await cancelOurs(VACCINE_APPT_KIND);
    for (const r of planVaccineAppointments(records)) await schedule(VACCINE_APPT_KIND, r, NOTI_ROUTE);
  });
}

/** Nhắc lịch khám của mẹ: 8:00 sáng hôm trước ngày khám (nếu đã qua thì 8:00 đúng ngày). Chỉ nhắc lịch có bật nhắc. */
export function syncExamReminders(exams: ExamRow[]): Promise<void> {
  lastExams = exams;
  return enqueue(async () => {
    if (!N) return;
    const { remindExam } = await loadAppSettings();
    if (!remindExam) {
      await cancelOurs(EXAM_KIND);
      return;
    }
    if (!(await ensureReady())) return;
    await cancelOurs(EXAM_KIND);
    const now = Date.now();
    let n = 0;
    for (const x of exams) {
      if (!x.reminder || !x.scheduledDate) continue;
      const d = new Date(x.scheduledDate);
      if (Number.isNaN(d.getTime())) continue;
      let at = new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1, 8, 0);
      if (at.getTime() <= now) at = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 8, 0);
      if (at.getTime() <= now) continue;
      if (n++ >= 10) break;
      const when = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
      await schedule(EXAM_KIND, {
        key: String(x.ID ?? n),
        title: 'Sắp đến lịch khám của mẹ',
        body: `${x.title ?? 'Lịch khám'}${x.examinationSite ? ' · ' + x.examinationSite : ''} (${when})`,
        at,
      });
    }
  });
}

/** Nhắc ghi nhật ký mỗi tối 20:00 (theo công tắc "Nhắc ghi nhật ký" trong Cài đặt). */
export function syncDiaryReminder(): Promise<void> {
  return enqueue(async () => {
    if (!N) return;
    const { remindDiary } = await loadAppSettings();
    await cancelOurs(DIARY_KIND);
    if (!remindDiary) return;
    if (!(await ensureReady())) return;
    await N.scheduleNotificationAsync({
      content: { title: 'Ghi nhật ký hôm nay', body: 'Mẹ ghi lại một chút về ngày hôm nay của bé nhé.', data: { kind: DIARY_KIND } },
      trigger: { type: N.SchedulableTriggerInputTypes?.DAILY ?? 'daily', hour: 20, minute: 0, channelId: CHANNEL },
    });
  });
}

/** Gọi sau khi mẹ đổi công tắc nhắc nhở trong Cài đặt: áp dụng ngay, không đợi lần mở màn hình sau. */
export async function applyReminderSettings(): Promise<void> {
  const s = await loadAppSettings();
  if (!s.remindTasks) await enqueue(() => cancelOurs(KIND));
  else if (lastTasks) await syncReminders(lastTasks.tasks, lastTasks.done);
  if (!s.remindVaccine) {
    await enqueue(() => cancelOurs(VACCINE_KIND));
    await enqueue(() => cancelOurs(VACCINE_APPT_KIND));
  } else {
    if (lastVaccine) await syncVaccineReminders(lastVaccine);
    if (lastAppts) await syncVaccineAppointments(lastAppts);
  }
  if (!s.remindExam) await enqueue(() => cancelOurs(EXAM_KIND));
  else if (lastExams) await syncExamReminders(lastExams);
  await syncDiaryReminder();
}

/** Gọi khi đăng xuất để không nhắc việc của tài khoản cũ. */
export async function cancelAllReminders() {
  lastTasks = null;
  lastVaccine = null;
  lastAppts = null;
  lastExams = null;
  await enqueue(async () => {
    await cancelOurs(KIND);
    await cancelOurs(VACCINE_KIND);
    await cancelOurs(VACCINE_APPT_KIND);
    await cancelOurs(EXAM_KIND);
    await cancelOurs(DIARY_KIND);
  });
}