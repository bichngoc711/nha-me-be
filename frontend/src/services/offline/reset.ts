import AsyncStorage from '@react-native-async-storage/async-storage';
import { getUserId } from '../../api/session';
import { idMap } from './idMap';
import { outbox } from './outbox';

export async function pendingChanges(): Promise<number> {
  return outbox.count();
}

export async function clearOfflineData(userId?: string | null): Promise<void> {
  const uid = userId ?? getUserId();
  if (uid) {
    const keys = await AsyncStorage.getAllKeys();
    const mine = keys.filter(
      (k) => k.startsWith(`cache:${uid}:`) || k === `offline:outbox:${uid}`,
    );
    if (mine.length) await AsyncStorage.multiRemove(mine);
  }
  idMap.reset();
  await AsyncStorage.removeItem('offline:idmap');
}