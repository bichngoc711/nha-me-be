import { storage } from '../offline/storage';

let LA: any = null;
try {
  LA = require('expo-local-authentication');
} catch {
  LA = null;
}

const KEY = 'app_lock_enabled_v1';

/** Máy có cảm biến (hoặc mật mã thiết bị) và đã đăng ký sinh trắc học. */
export async function isLockAvailable(): Promise<boolean> {
  if (!LA) return false;
  try {
    return !!(await LA.hasHardwareAsync()) && !!(await LA.isEnrolledAsync());
  } catch {
    return false;
  }
}

export const isLockEnabled = async () => (await storage.get<boolean>(KEY)) === true;
export const setLockEnabled = (on: boolean) => storage.set(KEY, on);

/** Cả bật lẫn khả dụng: dùng để quyết định có khóa hay không (thư viện bị gỡ thì không khóa nhầm). */
export const isLockActive = async () => (await isLockEnabled()) && (await isLockAvailable());

/** Cho phép dùng mật mã thiết bị khi vân tay/Face ID thất bại, để mẹ không bị khóa ngoài app. */
export async function authenticate(prompt = 'Mở khóa Nhà Mẹ Bé'): Promise<boolean> {
  if (!LA) return true;
  try {
    const r = await LA.authenticateAsync({ promptMessage: prompt, cancelLabel: 'Hủy', fallbackLabel: 'Dùng mật mã' });
    return !!r?.success;
  } catch {
    return false;
  }
}
