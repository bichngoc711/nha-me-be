import NetInfo from '@react-native-community/netinfo';

let online: boolean | null = null;
NetInfo.addEventListener((s) => {
  online = !!s.isConnected && s.isInternetReachable !== false;
});

export async function isOnline(): Promise<boolean> {
  if (online !== null) return online;
  const s = await NetInfo.fetch();
  online = !!s.isConnected && s.isInternetReachable !== false;
  return online;
}

export function isNetworkError(e: any): boolean {
  if (!e) return false;
  if (e.response) return false;
  if (e.isAxiosError || e.request) return true;
  if (e.code === 'ERR_NETWORK' || e.code === 'ECONNABORTED' || e.code === 'ETIMEDOUT') return true;
  const msg = String(e.message ?? '').toLowerCase();
  return (
    msg.includes('network') ||
    msg.includes('timeout') ||
    msg.includes('failed to fetch') ||
    msg.includes('máy chủ') ||
    msg.includes('kết nối')
  );
}