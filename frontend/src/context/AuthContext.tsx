import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  clearSession,
  getToken,
  getUserId,
  loadSession,
  saveSession,
  setUnauthorizedHandler,
} from '../api/session';
import { outbox } from '../services/offline/outbox';
import { clearOfflineData } from '../services/offline/reset';
import { flush } from '../services/offline/syncEngine';
import { cancelAllReminders } from '../services/reminders';

type AuthCtx = {
  ready: boolean;
  userId: string | null;
  sessionExpired: boolean;
  signIn: (token: string, userId?: string | null) => Promise<void>;
  logout: () => Promise<void>;
};

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [sessionExpired, setSessionExpired] = useState(false);

  useEffect(() => {
    (async () => {
      await loadSession();
      setUserId(getUserId());
      setReady(true);
    })();
  }, []);

  useEffect(() => {
    let handling = false;
    setUnauthorizedHandler(() => {
      if (handling || !getToken()) return;
      handling = true;
      clearSession()
        .then(() => {
          setSessionExpired(true);
          setUserId(null);
        })
        .finally(() => {
          handling = false;
        });
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  const signIn = useCallback(async (token: string, uid?: string | null) => {
    await saveSession(token, uid);
    setSessionExpired(false);
    setUserId(getUserId());
  }, []);

  const logout = useCallback(async () => {
    const uid = getUserId();
    try {
      await flush();
      const left = (await outbox.count()) + (await outbox.failedCount());
      if (left === 0) await clearOfflineData(uid);
    } catch {
    }
    await cancelAllReminders(); 
    await clearSession();
    setSessionExpired(false);
    setUserId(null);
  }, []);

  const value = useMemo(
    () => ({ ready, userId, sessionExpired, signIn, logout }),
    [ready, userId, sessionExpired, signIn, logout],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAuth phải nằm trong <AuthProvider>');
  return ctx;
}
