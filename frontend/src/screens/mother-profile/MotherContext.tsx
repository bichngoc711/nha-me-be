import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getProfile } from '../../api/authApi';
import { getRole, normalizeRole, Role, saveRole } from '../../api/roleStore';
import { useAuth } from '../../context/AuthContext';
import { profileToMother } from './profileMapper';

export type { Role } from '../../api/roleStore';
export type MotherRole = Role;

export type Mother = {
  id?: string;
  role?: Role;
  fullName: string;
  publicName?: string;
  email?: string;
  phone?: string;
  birth?: string;
  gender?: string;
  bloodType?: string;
  avatarUri?: string;
  createdAt: Date;
};

export const firstName = (full?: string | null): string => {
  const parts = (full ?? '').trim().split(/\s+/).filter(Boolean);
  return parts.length ? parts[parts.length - 1] : '';
};

type Ctx = {
  mother: Mother | null;
  role: Role | null;
  roleReady: boolean;
  profileReady: boolean;
  refresh: () => Promise<void>;
  setMother: (m: Mother | null) => void;
};

const MotherContext = createContext<Ctx | null>(null);

export function MotherProvider({ children }: { children: ReactNode }) {
  const auth = useAuth() as any;
  const userId: string | null = auth?.userId ? String(auth.userId) : null;

  const [profile, setProfile] = useState<Mother | null>(null);
  const [storedRole, setStoredRole] = useState<Role | null>(null);
  const [roleReady, setRoleReady] = useState(false);
  const [profileReady, setProfileReady] = useState(false);

  useEffect(() => {
    let alive = true;
    setRoleReady(false);
    if (!userId) {
      setStoredRole(null);
      setRoleReady(true);
      return;
    }
    getRole(userId).then((r) => {
      if (alive) {
        setStoredRole(r);
        setRoleReady(true);
      }
    });
    return () => {
      alive = false;
    };
  }, [userId]);

  const refresh = useCallback(async () => {
    if (!userId) {
      setProfile(null);
      setProfileReady(true);
      return;
    }
    try {
      const res: any = await getProfile(userId);
      const p = res?.data ?? res;
      const serverRole = normalizeRole(p?.role ?? p?.type ?? p?.userType);
      if (serverRole) {
        await saveRole(userId, serverRole);
        setStoredRole(serverRole);
      }
      setProfile((prev) => profileToMother(p, prev, userId, serverRole));
    } catch {
      setProfile((prev) => prev ?? profileToMother({}, prev, userId, null));
    } finally {
      setProfileReady(true);
    }
  }, [userId]);

  useEffect(() => {
    setProfile((prev) => (prev && (!prev.id || prev.id === userId) ? prev : null));
    setProfileReady(false);
    refresh();
  }, [refresh, userId]);

  const setMother = useCallback((m: Mother | null) => {
    setProfile(m);
  }, []);

  const role: Role | null = storedRole;

  const mother = useMemo<Mother | null>(
    () => (profile ? { ...profile, role: role ?? undefined } : null),
    [profile, role],
  );

  const value = useMemo<Ctx>(
    () => ({ mother, role, roleReady, profileReady, refresh, setMother }),
    [mother, role, roleReady, profileReady, refresh, setMother],
  );

  return <MotherContext.Provider value={value}>{children}</MotherContext.Provider>;
}

export function useMother() {
  const ctx = useContext(MotherContext);
  if (!ctx) throw new Error('useMother phải nằm trong <MotherProvider>');
  return ctx;
}
