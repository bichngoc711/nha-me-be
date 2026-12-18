import AsyncStorage from '@react-native-async-storage/async-storage';
export type Role = 'mother' | 'relative' | 'admin';
const ROLES_KEY = 'user_roles_v1';
export function normalizeRole(v: unknown): Role | null {
  const s = String(v ?? '').trim().toLowerCase();
  if (['admin', 'administrator', 'quantri', 'quản trị', 'quan tri'].includes(s)) return 'admin';
  if (['relative', 'family', 'nguoinha', 'người nhà', 'nguoi nha', 'người thân'].includes(s)) return 'relative';
  if (['mother', 'mom', 'me', 'mẹ'].includes(s)) return 'mother';
  return null;
}


export function hasAdminRole(userId: unknown, ...sources: unknown[]): boolean {
  const ids = String(process.env.EXPO_PUBLIC_ADMIN_USER_IDS ?? '').split(',').map((x) => x.trim()).filter(Boolean);
  if (ids.includes(String(userId))) return true;
  const seen = new Set<unknown>();
  const walk = (v: any, depth: number): boolean => {
    if (v == null || depth > 4 || seen.has(v)) return false;
    if (typeof v === 'string') return normalizeRole(v) === 'admin';
    if (typeof v !== 'object') return false;
    seen.add(v);
    if (Array.isArray(v)) return v.some((x) => walk(x, depth + 1));
    return ['role', 'roles', 'userRoles', 'type', 'userType'].some((k) => walk(v[k], depth + 1));
  };
  return sources.some((s) => walk(s, 0));
}

const validId = (v: unknown) => v !== undefined && v !== null && String(v) !== '';
async function readMap(): Promise<Record<string, Role>> {
  try {
    const raw = await AsyncStorage.getItem(ROLES_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

let queue: Promise<unknown> = Promise.resolve();

export function saveRole(userId: unknown, role: unknown): Promise<void> {
  const r = normalizeRole(role);
  if (!validId(userId) || !r) return Promise.resolve();
  const job = queue.then(async () => {
    const map = await readMap();
    map[String(userId)] = r;
    await AsyncStorage.setItem(ROLES_KEY, JSON.stringify(map)).catch(() => {});
  });
  queue = job.catch(() => {});
  return job;
}

export async function getRole(userId: unknown): Promise<Role | null> {
  if (!validId(userId)) return null;
  await queue; 
  const map = await readMap();
  return map[String(userId)] ?? null;
}

export const loadRole = getRole;

const DEV_ADMINS = 'admin.test@mevabe.local,0900000000';
export function isAdminLogin(loginId: string): boolean {
  const raw = process.env.EXPO_PUBLIC_ADMIN_LOGINS ?? (__DEV__ ? DEV_ADMINS : '');
  return raw.split(',').map((x) => x.trim().toLowerCase()).filter(Boolean).includes(loginId.toLowerCase());
}

/** Gỡ vai trò admin còn lưu trên máy khi tài khoản không còn trong cấu hình. */
export function clearAdminRole(userId: unknown): Promise<void> {
  const job = queue.then(async () => {
    const map = await readMap();
    if (map[String(userId)] !== 'admin') return;
    delete map[String(userId)];
    await AsyncStorage.setItem(ROLES_KEY, JSON.stringify(map)).catch(() => {});
  });
  queue = job.catch(() => {});
  return job;
}