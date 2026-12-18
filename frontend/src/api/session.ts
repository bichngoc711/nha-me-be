import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { decodeJwtPayload, isTokenExpired } from './jwt';

const TOKEN_KEY = 'accessToken';
const USER_ID_KEY = 'userId';

let memoryToken: string | null = null;
let memoryUserId: string | null = null;
export const getToken = () => memoryToken;
export const getUserId = () => memoryUserId;
export { isTokenExpired };

let unauthorizedHandler: (() => void) | null = null;
export const setUnauthorizedHandler = (fn: (() => void) | null) => {
  unauthorizedHandler = fn;
};
export const notifyUnauthorized = () => unauthorizedHandler?.();

const userIdFromToken = (token: string): string | null => {
  const p = decodeJwtPayload(token);
  const id = p?.userID ?? p?.ID ?? p?.userId ?? p?.sub ?? p?.id;
  return id ? String(id) : null;
};

const readItem = async (key: string) =>
  Platform.OS === 'web' ? localStorage.getItem(key) : SecureStore.getItemAsync(key);

const writeItem = async (key: string, value: string) =>
  Platform.OS === 'web'
    ? localStorage.setItem(key, value)
    : SecureStore.setItemAsync(key, value);

const removeItem = async (key: string) =>
  Platform.OS === 'web' ? localStorage.removeItem(key) : SecureStore.deleteItemAsync(key);

export const loadSession = async () => {
  try {
    memoryToken = await readItem(TOKEN_KEY);
    memoryUserId = await readItem(USER_ID_KEY);
    if (memoryToken && !memoryUserId) memoryUserId = userIdFromToken(memoryToken);
    if (memoryToken && isTokenExpired(memoryToken)) {
      memoryToken = null;
      memoryUserId = null;
      await removeItem(TOKEN_KEY).catch(() => {});
      await removeItem(USER_ID_KEY).catch(() => {});
    }
  } catch {
    memoryToken = null;
    memoryUserId = null;
  }
  return memoryToken;
};


export const saveSession = async (token: string, userId?: string | null) => {
  memoryToken = token;
  memoryUserId = userId ? String(userId) : userIdFromToken(token);
  try {
    await writeItem(TOKEN_KEY, token);
    if (memoryUserId) await writeItem(USER_ID_KEY, memoryUserId);
  } catch {

  }
};

export const clearSession = async () => {
  memoryToken = null;
  memoryUserId = null;
  try {
    await removeItem(TOKEN_KEY);
    await removeItem(USER_ID_KEY);
  } catch {}
};