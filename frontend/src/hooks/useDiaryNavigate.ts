import { useRouter } from 'expo-router';
import { useCallback } from 'react';

const ROUTES: Record<string, string> = {
  'add-feeding': '/diary/add-feeding',
  'add-sleep': '/diary/add-sleep',
  'add-diaper': '/diary/add-diaper',
  summary: '/diary/summary',
  todayLog: '/diary/summary',

  babyDiary: '/tabs/diary',
  momDiary: '/tabs/diary',

  growth: '/growth',
  growthChart: '/growth',
  notifications: '/notifications',
  vaccine: '/tabs/vaccine',
  vaccineSchedule: '/tabs/vaccine',
  chatbot: '/chatbot',
  reminders: '/tasks',
  switchBaby: '/baby-profile/manage',
};

export function useDiaryNavigate() {
  const router = useRouter();
  return useCallback(
    (key: string) => {
      const path = ROUTES[key];
      if (!path) {
        console.warn('[navigate] key chưa có route:', key);
        return;
      }
      try {
        router.push(path as any);
      } catch (e) {
        console.warn('[navigate] push lỗi:', path, e);
      }
    },
    [router],
  );
}