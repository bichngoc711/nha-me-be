import { api } from './client';
import { EP } from './endpoints';
export type NotificationDto = Record<string, any>;

const toList = <T,>(payload: any): T[] => {
  if (Array.isArray(payload)) return payload as T[];
  const inner = payload?.data ?? payload?.items ?? payload?.notifications ?? payload?.results;
  if (Array.isArray(inner)) return inner as T[];
  const deeper = inner?.items ?? inner?.notifications ?? inner?.results;
  if (Array.isArray(deeper)) return deeper as T[];
  return [];
};

export const notificationsApi = {
  listOfUser: async (userID: string) => {
    const res = await api.get(EP.notifications.ofUser(userID, 0, 100));
    return toList<NotificationDto>(res.data);
  },


  markAllRead: async (userID: string) => {
    const res = await api.get(EP.notifications.ofUser(userID, 0, 100));
    const ids = toList<NotificationDto>(res.data)
      .filter((n) => !n.isRead)
      .map((n) => String(n.ID));
    if (ids.length) await api.patch(EP.notifications.markRead, ids);
  },
  remove: async (ids: string[]) => {
    if (!ids.length) return;
    await api.delete(EP.notifications.byId(ids[0]), { data: ids });
  },
  markRead: async (ids: string[]) => {
    await api.patch(EP.notifications.markRead, ids);
  },
};