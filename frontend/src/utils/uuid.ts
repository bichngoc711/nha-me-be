import * as Crypto from 'expo-crypto';

export const newTempId = () => `tmp_${Crypto.randomUUID()}`;
export const isTempId = (v: unknown): v is string =>
  typeof v === 'string' && v.startsWith('tmp_');