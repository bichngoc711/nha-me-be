import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { familyApi, familySkip, Rec } from '../../api/familyApi';
import { getErrorMessage } from '../../api/client';
import { loadRole } from '../../api/roleStore';
import { IonName } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { useMother } from '../mother-profile/MotherContext';

export type FamilyPermission = 'babyInfo' | 'vaccination' | 'growth' | 'diaries' | 'notes';

export const PERMISSIONS: { key: FamilyPermission; icon: IonName; title: string; desc: string }[] = [
  { key: 'babyInfo', icon: 'happy-outline', title: 'Thông tin bé', desc: 'Tên, ngày sinh, giới tính, cân nặng lúc sinh.' },
  { key: 'vaccination', icon: 'medkit-outline', title: 'Lịch sử tiêm chủng', desc: 'Các mũi đã tiêm và lịch sắp tới.' },
  { key: 'growth', icon: 'trending-up-outline', title: 'Thông tin tăng trưởng', desc: 'Chiều cao, cân nặng, biểu đồ phát triển.' },
  { key: 'diaries', icon: 'book-outline', title: 'Nhật ký chăm con', desc: 'Chỉ những nhật ký mẹ đặt ở chế độ công khai.' },
  { key: 'notes', icon: 'document-text-outline', title: 'Ghi chú liên quan đến bé', desc: 'Các ghi chú mẹ chia sẻ về bé.' },
];

export const ALL_PERMISSIONS = PERMISSIONS.map((p) => p.key);

export type InviteStatus = 'invited' | 'accepted' | 'revoked' | 'declined';
export type FamilyInvite = {
  id: string;
  contact: string;
  permissions: FamilyPermission[];
  status: InviteStatus;
  createdAt: number;
};
export type IncomingRequest = { id: string; name: string; contact: string; createdAt: number };
export type IncomingInvite = {
  id: string;
  motherName: string;
  motherContact: string;
  permissions: FamilyPermission[];
  createdAt: number;
};
export type Connection = {
  status: 'none' | 'skipped' | 'pending' | 'approved';
  requestId?: string;
  motherID?: string;
  motherContact?: string;
  permissions: FamilyPermission[];
};

type FamilyData = {
  invites: FamilyInvite[];
  requests: IncomingRequest[];
  incomingInvites: IncomingInvite[];
  connection: Connection;
};

const EMPTY: FamilyData = {
  invites: [],
  requests: [],
  incomingInvites: [],
  connection: { status: 'none', permissions: [] },
};

export const isValidContact = (v: string) => {
  const t = v.trim();
  return /^\S+@\S+\.\S+$/.test(t) || /^0\d{9}$/.test(t.replace(/\s/g, ''));
};

/* ───────── Server → app ───────── */
const pick = (...v: any[]) => v.find((x) => x !== undefined && x !== null);
const ts = (v: any) => {
  const t = v ? new Date(v).getTime() : NaN;
  return Number.isNaN(t) ? Date.now() : t;
};
const perms = (v: any): FamilyPermission[] =>
  Array.isArray(v) ? v.filter((k): k is FamilyPermission => ALL_PERMISSIONS.includes(k)) : [];

const toInvite = (r: Rec): FamilyInvite => {
  const st = String(pick(r.status, 'invited')).toLowerCase();
  return {
    id: String(pick(r.ID, r.id)),
    contact: String(pick(r.contact, r.email, r.phoneNumber, '')),
    permissions: perms(r.permissions),
    status: st === 'accepted' || st === 'revoked' || st === 'declined' ? st : 'invited',
    createdAt: ts(pick(r.createdAt, r.datetime)),
  };
};

const toRequest = (r: Rec): IncomingRequest => ({
  id: String(pick(r.ID, r.id)),
  name: String(pick(r.requesterName, r.name, 'Người thân')),
  contact: String(pick(r.requesterContact, r.contact, '')),
  createdAt: ts(pick(r.createdAt, r.datetime)),
});

const toIncomingInvite = (r: Rec): IncomingInvite => ({
  id: String(pick(r.ID, r.id)),
  motherName: String(pick(r.motherName, 'Mẹ')),
  motherContact: String(pick(r.motherContact, '')),
  permissions: perms(r.permissions),
  createdAt: ts(pick(r.createdAt, r.datetime)),
});

const toConnection = (r: Rec | null | undefined): Connection => {
  if (!r || typeof r !== 'object') return EMPTY.connection;
  const st = String(pick(r.status, 'none')).toLowerCase();
  const status = st === 'pending' || st === 'approved' ? st : 'none';
  return {
    status,
    requestId: pick(r.requestID, r.ID, r.id) != null ? String(pick(r.requestID, r.ID, r.id)) : undefined,
    motherID: pick(r.motherID) != null ? String(r.motherID) : undefined,
    motherContact: pick(r.motherContact, r.contact),
    permissions: perms(r.permissions),
  };
};

type Ctx = FamilyData & {
  ready: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  sendInvite: (contact: string, permissions: FamilyPermission[]) => Promise<void>;
  revokeInvite: (id: string) => Promise<void>;
  updateInvitePermissions: (id: string, permissions: FamilyPermission[]) => Promise<void>;
  approveRequest: (id: string, permissions: FamilyPermission[]) => Promise<void>;
  rejectRequest: (id: string) => Promise<void>;
  requestAccess: (motherContact: string) => Promise<void>;
  cancelRequest: () => Promise<void>;
  acceptInvite: (id: string) => Promise<void>;
  declineInvite: (id: string) => Promise<void>;
  skip: () => void;
  can: (p: FamilyPermission) => boolean;
};

const FamilyContext = createContext<Ctx | null>(null);

const resolved = <T,>(v: T): Promise<T> => Promise.resolve(v);

export function FamilyProvider({ children }: { children: ReactNode }) {
  const { mother } = useMother();
  const auth = useAuth() as any;
  const [data, setData] = useState<FamilyData>(EMPTY);
  const [skipped, setSkipped] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const userId = auth?.userId ? String(auth.userId) : null;
  const m = mother as any;

  const identityRef = useRef<{ email: any; phone: any; name: any }>({
    email: null,
    phone: null,
    name: null,
  });
  identityRef.current = {
    email: auth?.email ?? m?.email ?? null,
    phone: auth?.phone ?? m?.phone ?? m?.phoneNumber ?? null,
    name: m?.name ?? m?.fullName ?? auth?.name ?? null,
  };

  const reqSeq = useRef(0);

  const refresh = useCallback(async () => {
    const seq = ++reqSeq.current;
    if (!userId) {
      setData(EMPTY);
      setReady(true);
      return;
    }
    setError(null);
    try {
      const { email, phone, name } = identityRef.current;
      await familyApi.rememberUser({ id: userId, email, phone, name }).catch(() => {});

      const role = await loadRole(userId);
      const isMother = role === 'mother';
      const isRelative = role === 'relative';

      const [inv, req, conn, incInv] = await Promise.allSettled([
        isRelative ? resolved<Rec[]>([]) : familyApi.invitesOfMother(userId),
        isRelative ? resolved<Rec[]>([]) : familyApi.requestsOfMother(userId),
        isMother ? resolved<Rec | null>(null) : familyApi.connectionOfUser(userId),
        isMother ? resolved<Rec[]>([]) : familyApi.invitesOfUser(userId),
      ]);

      if (seq !== reqSeq.current) return;

      setData({
        invites: inv.status === 'fulfilled' ? (inv.value as Rec[]).map(toInvite) : [],
        requests: req.status === 'fulfilled' ? (req.value as Rec[]).map(toRequest) : [],
        incomingInvites: incInv.status === 'fulfilled' ? (incInv.value as Rec[]).map(toIncomingInvite) : [],
        connection: conn.status === 'fulfilled' ? toConnection(conn.value as any) : EMPTY.connection,
      });
      const failed = [inv, req, conn, incInv].find((r) => r.status === 'rejected') as PromiseRejectedResult | undefined;
      if (failed) setError(getErrorMessage(failed.reason));
    } finally {
      if (seq === reqSeq.current) setReady(true);
    }
  }, [userId]);

  useEffect(() => {
    setData(EMPTY);
    setReady(false);
    refresh();
  }, [refresh]);

  useEffect(() => {
    let alive = true;
    setSkipped(false);
    if (userId) {
      familySkip.get(userId).then((v) => {
        if (alive) setSkipped(v);
      });
    }
    return () => {
      alive = false;
    };
  }, [userId]);

  /** Gọi API, xong thì nạp lại dữ liệu. Lỗi được ném ra để màn hình hiện thông báo. */
  const run = useCallback(
    async (fn: () => Promise<unknown>) => {
      await fn();
      await refresh();
    },
    [refresh],
  );

  const sendInvite = useCallback(
    (contact: string, permissions: FamilyPermission[]) =>
      run(() => familyApi.sendInvite({ motherID: userId, contact: contact.trim(), permissions })),
    [run, userId],
  );
  const revokeInvite = useCallback((id: string) => run(() => familyApi.updateInvite(id, { status: 'revoked' })), [run]);
  const updateInvitePermissions = useCallback(
    (id: string, permissions: FamilyPermission[]) => run(() => familyApi.updateInvite(id, { permissions })),
    [run],
  );
  const approveRequest = useCallback(
    (id: string, permissions: FamilyPermission[]) => run(() => familyApi.answerRequest(id, { action: 'approve', permissions })),
    [run],
  );
  const rejectRequest = useCallback((id: string) => run(() => familyApi.answerRequest(id, { action: 'reject' })), [run]);

  const requestAccess = useCallback(
    async (motherContact: string) => {
      await run(() => familyApi.sendRequest({ requesterID: userId, motherContact: motherContact.trim() }));
      if (userId) {
        familySkip.clear(userId);
        setSkipped(false);
      }
    },
    [run, userId],
  );
  const cancelRequest = useCallback(async () => {
    const id = data.connection.requestId;
    if (!id) return;
    await run(() => familyApi.cancelRequest(id));
  }, [run, data.connection.requestId]);

  const acceptInvite = useCallback((id: string) => run(() => familyApi.updateInvite(id, { status: 'accepted' })), [run]);
  const declineInvite = useCallback((id: string) => run(() => familyApi.updateInvite(id, { status: 'declined' })), [run]);

  const skip = useCallback(() => {
    setSkipped(true);
    if (userId) familySkip.set(userId);
  }, [userId]);

  const connection = useMemo<Connection>(
    () => (skipped && data.connection.status === 'none' ? { ...data.connection, status: 'skipped' } : data.connection),
    [data.connection, skipped],
  );

  const can = useCallback(
    (p: FamilyPermission) => connection.status === 'approved' && connection.permissions.includes(p),
    [connection],
  );

  const value = useMemo(
    () => ({
      invites: data.invites,
      requests: data.requests,
      incomingInvites: data.incomingInvites,
      connection,
      ready,
      error,
      refresh,
      sendInvite,
      revokeInvite,
      updateInvitePermissions,
      approveRequest,
      rejectRequest,
      requestAccess,
      cancelRequest,
      acceptInvite,
      declineInvite,
      skip,
      can,
    }),
    [
      data.invites, data.requests, data.incomingInvites, connection, ready, error, refresh,
      sendInvite, revokeInvite, updateInvitePermissions, approveRequest, rejectRequest,
      requestAccess, cancelRequest, acceptInvite, declineInvite, skip, can,
    ],
  );

  return <FamilyContext.Provider value={value}>{children}</FamilyContext.Provider>;
}

export function useFamily() {
  const ctx = useContext(FamilyContext);
  if (!ctx) throw new Error('useFamily phải nằm trong <FamilyProvider>');
  return ctx;
}