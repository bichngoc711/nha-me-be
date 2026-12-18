// export const ENDPOINT = 'http://16.178.121.50:3000/'.replace(/\/+$/, '');
// export const API_BASE_URL = ENDPOINT;


const DEFAULT_HOST = 'http://192.168.1.14:3000';
const HOST = (process.env.EXPO_PUBLIC_API_URL ?? DEFAULT_HOST).replace(/\/+$/, '');
const PREFIX = process.env.EXPO_PUBLIC_API_PREFIX ?? '';

if (!__DEV__ && !HOST.startsWith('https://')) {
  console.warn('[config] API đang dùng HTTP thường. Hãy đặt EXPO_PUBLIC_API_URL là địa chỉ HTTPS.');
}

export const API_BASE_URL = `${HOST}${PREFIX}`;
export const ENDPOINT = API_BASE_URL;
