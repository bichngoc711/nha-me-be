
import { AppState } from 'react-native';
import { notificationsApi } from '../../api/notificationApi';
import { getToken, getUserId, loadSession } from '../../api/session';
import { storage } from '../offline/storage';

let N: any = null;
let TM: any = null;
let BT: any = null;
try {
  N = require('expo-notifications');
} catch {}
try {
  TM = require('expo-task-manager');
  BT = require('expo-background-task');
} catch {}

const TASK = 'baby-poll-notifications';
const CHANNEL = 'reminders';
const SEEN_KEY = (uid: string) => `notify:shown:${uid}`;
const MAX_AGE_MS = 3 * 24 * 3600 * 1000;
const FOREGROUND_MS = 60 * 1000;

const titleOf = (type?: string) => {
  const t = String(type ?? '').toLowerCase();
  if (t.includes('injection')) return 'Lịch tiêm chủng của bé';
  if (t.includes('health')) return 'Lịch khám của mẹ';
  if (t.includes('task')) return 'Nhắc việc';
  return 'Thông báo';
};

let polling: Promise<number> | null = null;

async function run(): Promise<number> {
  if (!getToken()) await loadSession(); 
  const uid = getUserId();
  if (!getToken() || !uid) return 0;

  const list = await notificationsApi.listOfUser(String(uid));
  const seen = new Set((await storage.get<string[]>(SEEN_KEY(uid))) ?? []);
  const now = Date.now();
  const fresh = list.filter((n) => {
    const t = new Date(n.datetime ?? n.createdAt ?? now).getTime();
    return !n.isRead && !seen.has(String(n.ID)) && now - t < MAX_AGE_MS;
  });
  if (!fresh.length) return 0;

  let shown = 0;
  if (N) {
    const perm = await N.getPermissionsAsync();
    if (perm.granted) {
      for (const n of fresh) {
        await N.scheduleNotificationAsync({
          content: { title: titleOf(n.type), body: String(n.content ?? ''), data: { kind: 'server-notification', id: String(n.ID), route: '/notifications' } },
          trigger: null,
        });
        shown++;
      }
    }
  }
  for (const n of fresh) seen.add(String(n.ID));
  await storage.set(SEEN_KEY(uid), Array.from(seen).slice(-300));
  return shown;
}

export const pollNotifications = (): Promise<number> => {
  polling = (polling ?? run().catch(() => 0)).finally(() => {
    polling = null;
  });
  return polling;
};


if (TM && BT) {
  try {
    TM.defineTask(TASK, async () => {
      try {
        await pollNotifications();
        return BT.BackgroundTaskResult?.Success ?? 1;
      } catch {
        return BT.BackgroundTaskResult?.Failed ?? 2;
      }
    });
  } catch {}
}

let timer: ReturnType<typeof setInterval> | null = null;
let sub: { remove: () => void } | null = null;

export async function startNotificationPolling(): Promise<void> {
  if (N) {
    try {
      N.setNotificationHandler?.({
        handleNotification: async () => ({
          shouldShowAlert: true, shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false,
        }),
      });
      await N.setNotificationChannelAsync?.(CHANNEL, { name: 'Nhắc việc', importance: N.AndroidImportance?.HIGH ?? 4 });
      const perm = await N.getPermissionsAsync();
      if (!perm.granted && perm.canAskAgain !== false) await N.requestPermissionsAsync();
    } catch {}
  }

  stopForeground();
  pollNotifications();
  timer = setInterval(() => AppState.currentState === 'active' && pollNotifications(), FOREGROUND_MS);
  sub = AppState.addEventListener('change', (s) => s === 'active' && pollNotifications());

  if (TM && BT) {
    try {
      if (!(await TM.isTaskRegisteredAsync(TASK))) await BT.registerTaskAsync(TASK, { minimumInterval: 15 });
    } catch {}
  }
}

function stopForeground() {
  if (timer) clearInterval(timer);
  timer = null;
  sub?.remove();
  sub = null;
}

export async function stopNotificationPolling(): Promise<void> {
  stopForeground();
  if (TM && BT) {
    try {
      if (await TM.isTaskRegisteredAsync(TASK)) await BT.unregisterTaskAsync(TASK);
    } catch {}
  }
}
