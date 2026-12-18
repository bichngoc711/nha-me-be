import axios from 'axios';
import { ENDPOINT } from './config';
import { getToken, isTokenExpired, notifyUnauthorized } from './session';
import { EP } from './endpoints';

export const api = axios.create({
  baseURL: ENDPOINT,
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  if (__DEV__) console.log(`[API] ${config.method?.toUpperCase()} ${config.url}`);

  const token = getToken();
  if (token && isTokenExpired(token) && !String(config.url ?? '').startsWith(EP.auth.prefix)) {
    notifyUnauthorized();
  }
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (__DEV__) {
      console.log(
        `[API ERROR] ${err?.config?.method?.toUpperCase()} ${err?.config?.url} |`,
        `status=${err?.response?.status ?? '-'} code=${err?.code ?? '-'}`,
      );
      try {
        console.log('[API ERROR BODY]', JSON.stringify(err?.response?.data));
        if (err?.config?.data) console.log('[API REQUEST BODY]', String(err.config.data));
      } catch {}
    }
    const url = String(err?.config?.url ?? '');
    if (err?.response?.status === 401 && getToken() && !url.startsWith(EP.auth.prefix)) {
      notifyUnauthorized();
    }
    return Promise.reject(err);
  },
);

export const getErrorMessage = (e: unknown): string => {
  if (axios.isAxiosError(e)) {
    if (!e.response) {
      return 'Không kết nối được máy chủ. Kiểm tra mạng và địa chỉ API.';
    }
    const data: any = e.response.data;
    const msg = data?.message;
    if (Array.isArray(msg)) return msg.join('\n');
    if (typeof msg === 'string') return msg;
    if (msg && typeof msg === 'object') return JSON.stringify(msg);
    return `Lỗi ${e.response.status}${data?.errorCode ? ` (${data.errorCode})` : ''}`;
  }
  if (e instanceof Error && e.message) return e.message;
  return 'Đã có lỗi xảy ra. Vui lòng thử lại.';
};