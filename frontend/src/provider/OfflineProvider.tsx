import NetInfo from '@react-native-community/netinfo';
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { AppState } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { offlineEvents } from '../services/offline/events';
import { outbox } from '../services/offline/outbox';
import { prefetchReference } from '../services/offline/prefetch';
import { flush } from '../services/offline/syncEngine';

type OfflineCtx = {
  isOnline: boolean;
  pendingCount: number; 
  failedCount: number; 
  syncVersion: number;
  syncNow: () => Promise<void>;
};

const Ctx = createContext<OfflineCtx>({
  isOnline: true,
  pendingCount: 0,
  failedCount: 0,
  syncVersion: 0,
  syncNow: async () => {},
});

export const useOffline = () => useContext(Ctx);

export function OfflineProvider({ children }: { children: ReactNode }) {
  const { userId } = useAuth();
  const [isOnline, setIsOnline] = useState(true);
  const [pendingCount, setPending] = useState(0);
  const [failedCount, setFailed] = useState(0);
  const [syncVersion, setSyncVersion] = useState(0);

  const refreshCounts = useCallback(async () => {
    setPending(await outbox.count());
    setFailed(await outbox.failedCount());
  }, []);

  useEffect(() => {
    return offlineEvents.subscribe((kind) => {
      refreshCounts();
      if (kind === 'synced') setSyncVersion((v) => v + 1);
    });
  }, [refreshCounts]);

  useEffect(() => {
    if (!userId) {
      setPending(0);
      setFailed(0);
      return;
    }
    (async () => {
      await outbox.resetSending();
      await refreshCounts();
      await flush();
      await prefetchReference();
    })();
  }, [userId, refreshCounts]);


  useEffect(() => {
    const offNet = NetInfo.addEventListener((s) => {
      const online = !!s.isConnected && s.isInternetReachable !== false;
      setIsOnline(online);
      if (online) {
        flush();
        if (userId) prefetchReference();
      }
    });
    const offApp = AppState.addEventListener('change', (st) => {
      if (st === 'active') flush();
    });
    return () => {
      offNet();
      offApp.remove();
    };
  }, [userId]);

  const value = useMemo(
    () => ({ isOnline, pendingCount, failedCount, syncVersion, syncNow: flush }),
    [isOnline, pendingCount, failedCount, syncVersion],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}