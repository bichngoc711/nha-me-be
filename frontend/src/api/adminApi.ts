// API quản trị dữ liệu tham chiếu y tế. Chỉ gọi từ các màn hình /admin (đã bọc RoleGuard allow="admin").
// Backend chỉ có CRUD cho MŨI TIÊM và chỉ số WHO; loại vắc xin chỉ đọc (xem BACKEND_TODO.md).
import { cache } from '../services/offline/cache';
import { parseVaccines } from '../utils/recommendations';
import { api } from './client';
import { EP } from './endpoints';
import { toList } from './http';

export type Rec = Record<string, any>;

const REC = EP.medical.injectionRecommendations;
const WHO = EP.medical.whoGrowth;
const clearRecs = () => cache.remove('vaccine:recommendations:v3'); // để app người dùng lấy lại bản mới

export const adminApi = {
  vaccines: async () => parseVaccines(toList(await api.get(REC))),
  saveInjection: async (id: string | null, body: Rec) => {
    if (id) await api.put(`${REC}/${id}`, body);
    else await api.post(REC, body);
    await clearRecs();
  },
  removeInjection: async (id: string) => {
    await api.delete(`${REC}/${id}`);
    await clearRecs();
  },

  who: async (gender: string) => toList<Rec>(await api.get(WHO, { params: { gender } })),
  saveWho: async (id: string | null, body: Rec) => {
    if (id) await api.put(`${WHO}/${id}`, body);
    else await api.post(WHO, body);
    await cache.remove(`who:v2:${body.gender}`);
  },
  removeWho: async (id: string, gender: string) => {
    await api.delete(`${WHO}/${id}`);
    await cache.remove(`who:v2:${gender}`);
  },
};
