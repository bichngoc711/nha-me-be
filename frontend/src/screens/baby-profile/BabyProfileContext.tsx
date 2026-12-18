import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  buildImageFormData,
  ChildDto,
  createChild,
  deleteChild,
  listChildrenOfUser,
  updateChild,
  uploadChildImage,
} from '../../api/childrenApi';
import { getErrorMessage } from '../../api/client';
import { familyApi } from '../../api/familyApi';
import { loadRole } from '../../api/roleStore';
import { useOffline } from '../../provider/OfflineProvider';
import { cachedGet } from '../../services/offline/cachedGet';
import { idMap } from '../../services/offline/idMap';
import { isNetworkError } from '../../services/offline/network';
import { ENUMS, LIMITS } from '../../api/contracts';

export type Gender = 'male' | 'female' | 'unknown';

export type BabyProfile = {
  id: string;
  fullName: string;
  nickname: string;
  gender: Gender;
  birthDate: Date | null;
  dueDate: Date | null;
  avatarUri?: string;
  bloodType?: string;
  birthWeightKg?: string;
};

export type NewBaby = Omit<BabyProfile, 'id'>;

export const GENDER_LABEL: Record<Gender, string> = {
  male: 'Bé trai',
  female: 'Bé gái',
  unknown: 'Chưa rõ',
};

const GENDER_TO_API: Record<Gender, string> = {
  male: 'male',
  female: 'female',
  unknown: 'not set',
};
const GENDER_FROM_API = (v: string): Gender => {
  const s = String(v ?? '').toLowerCase();
  if (s === 'male' || s === 'm' || s === 'nam') return 'male';
  if (s === 'female' || s === 'f' || s === 'nu' || s === 'nữ') return 'female';
  return 'unknown';
};

const pad = (n: number) => String(n).padStart(2, '0');

export const formatDate = (d: Date) =>
  `${pad(d.getDate())} tháng ${pad(d.getMonth() + 1)}, ${d.getFullYear()}`;

export const ageInMonths = (birth: Date, now = new Date()) =>
  Math.max(
    0,
    (now.getFullYear() - birth.getFullYear()) * 12 +
      (now.getMonth() - birth.getMonth()) -
      (now.getDate() < birth.getDate() ? 1 : 0),
  );

export const ageLabel = (baby: BabyProfile): string => {
  const today = new Date();

  if (!baby.birthDate) {
    if (baby.dueDate) {
      const dueDate = new Date(baby.dueDate);
      if (dueDate.getTime() > today.getTime()) {
        const daysLeft = Math.ceil((dueDate.getTime() - today.getTime()) / 86400000);
        return `Còn ${daysLeft} ngày dự sinh`;
      }
    }
    return 'Chưa có ngày sinh';
  }

  const birthDate = new Date(baby.birthDate);
  if (Number.isNaN(birthDate.getTime())) return 'Chưa có ngày sinh';

  const months = ageInMonths(birthDate, today);

  if (months < 1) {
    const days = Math.max(0, Math.floor((today.getTime() - birthDate.getTime()) / 86400000));
    return days === 0 ? 'Mới sinh hôm nay' : `${days} ngày tuổi`;
  }

  if (months < 24) return `${months} tháng tuổi`;

  const years = Math.floor(months / 12);
  const remainingMonths = months % 12;
  return remainingMonths > 0 ? `${years} tuổi ${remainingMonths} tháng` : `${years} tuổi`;
};

export const babyLabel = ({ nickname, fullName }: BabyProfile): string =>
  nickname && nickname !== fullName
    ? `${nickname} (${fullName.split(' ').slice(-2).join(' ')})`
    : fullName || nickname;


const parseDate = (v: string | null | undefined) => {
  if (!v) return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
};

const PLACEHOLDER_AVATAR = 'https://placehold.co/256x256/FFB5C3/FFFFFF?text=Be';

const avatarOf = (c: ChildDto) => {
  const url = c.childImages?.find((i) => i.isPresentativeImage)?.URL ?? c.presentativeImageURL;
  return url && url !== PLACEHOLDER_AVATAR ? url : undefined;
};

const toBaby = (c: ChildDto): BabyProfile => {
  const birth = parseDate(c.birthDate);
  return {
    id: String(c.ID),
    fullName: c.name ?? '',
    nickname: c.nickName ?? c.name ?? '',
    gender: GENDER_FROM_API(c.gender),
    birthDate: birth && birth.getTime() <= Date.now() ? birth : null,
    dueDate: parseDate(c.EDD),
    avatarUri: avatarOf(c),
    bloodType: c.bloodType || undefined,
    birthWeightKg: c.birthWeight ? String(c.birthWeight) : undefined,
  };
};

const parseWeight = (v?: string) => {
  if (!v?.trim()) return null;
  const n = Number(v.trim().replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? n : null;
};

const validateBaby = (p: NewBaby) => {
  if (!p.fullName.trim()) throw new Error('Vui lòng nhập tên của bé.');
  if (p.fullName.trim().length > LIMITS.child.name) throw new Error(`Họ tên bé tối đa ${LIMITS.child.name} ký tự.`);
  if (p.nickname.trim().length > LIMITS.child.nickName) throw new Error(`Biệt danh của bé tối đa ${LIMITS.child.nickName} ký tự.`);
  if (p.gender !== 'male' && p.gender !== 'female') throw new Error('Vui lòng chọn giới tính của bé.');
  if (!p.birthDate && !p.dueDate) throw new Error('Vui lòng chọn ngày sinh hoặc ngày dự sinh.');
  if (!(ENUMS.childBloodType as readonly string[]).includes(p.bloodType ?? '')) throw new Error('Vui lòng chọn nhóm máu của bé.');
  if (p.birthDate && parseWeight(p.birthWeightKg) === null) throw new Error('Vui lòng nhập cân nặng lúc sinh (kg).');
};

const toFields = (p: NewBaby) => {
  validateBaby(p);
  const birth = (p.birthDate ?? p.dueDate)!.toISOString();
  const due = (p.dueDate ?? p.birthDate)!.toISOString();

  return {
    name: p.fullName.trim(),
    nickName: p.nickname.trim() || p.fullName.trim(),
    gender: GENDER_TO_API[p.gender],
    birthDate: birth,
    EDD: due,
    bloodType: p.bloodType!,
    birthWeight: p.birthDate ? parseWeight(p.birthWeightKg)! : 0,
  };
};

const isLocalUri = (u?: string) => !!u && !/^https?:\/\//i.test(u);

type Ctx = {
  userId: string | null;
  profile: BabyProfile | null;
  babies: BabyProfile[];
  activeId: string | null;
  loading: boolean;
  error: string | null;
  readOnly: boolean; 
  refresh: () => Promise<void>;
  addBaby: (p: NewBaby) => Promise<{ baby: BabyProfile; avatarFailed: boolean }>;
  switchBaby: (id: string) => void;
  saveProfile: (p: NewBaby) => Promise<void>;
  deleteProfile: (id?: string) => Promise<void>;
};

const activeKey = (userId: string) => `active_baby:${userId}`;

const BabyProfileContext = createContext<Ctx | null>(null);

export function BabyProfileProvider({
  children,
  userId,
}: {
  children: ReactNode;
  userId: string | null;
}) {
  const [babies, setBabies] = useState<BabyProfile[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const reqRef = useRef(0);
  const activeRef = useRef<string | null>(null);
  const { syncVersion } = useOffline();
  const [ownerId, setOwnerId] = useState<string | null>(null);
  const [ownerReady, setOwnerReady] = useState(false);
  const [readOnly, setReadOnly] = useState(false);

  useEffect(() => {
    let alive = true;
    setOwnerReady(false);
    if (!userId) {
      setOwnerId(null);
      setReadOnly(false);
      setOwnerReady(true);
      return;
    }
    (async () => {
      let owner: string | null = userId;
      let ro = false;
      try {
        const role = await loadRole(userId);
        if (role === 'relative') {
          ro = true;
          try {
            const conn = await cachedGet<any>('family:connection', () => familyApi.connectionOfUser(userId));
            owner = conn?.motherID ? String(conn.motherID) : null;
          } catch {
            owner = null; 
          }
        }
      } catch {
      }
      if (alive) {
        setOwnerId(owner);
        setReadOnly(ro);
        setOwnerReady(true);
      }
    })();
    return () => {
      alive = false;
    };
  }, [userId, syncVersion]);

  useEffect(() => {
    activeRef.current = activeId;
  }, [activeId]);

  const persistActive = useCallback(
    (id: string | null) => {
      if (!userId) return;
      const op = id
        ? AsyncStorage.setItem(activeKey(userId), id)
        : AsyncStorage.removeItem(activeKey(userId));
      op.catch(() => {});
    },
    [userId],
  );

  const refresh = useCallback(async () => {
    const req = ++reqRef.current;

    if (!userId) {
      setBabies([]);
      setActiveId(null);
      setError(null);
      setLoading(false);
      return;
    }
    if (!ownerReady) return; 
    if (!ownerId) {
      setBabies([]);
      setActiveId(null);
      setError(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const list = (await listChildrenOfUser(ownerId)).map(toBaby);
      const savedRaw = await AsyncStorage.getItem(activeKey(userId)).catch(() => null);
      const resolve = async (id: string | null) => (id ? idMap.resolveBody<string>(id) : null);
      const prev = await resolve(activeRef.current);
      const saved = await resolve(savedRaw);
      if (req !== reqRef.current) return;

      const has = (id: string | null) => !!id && list.some((b) => b.id === id);
      const next: string | null = has(prev) ? prev : has(saved) ? saved : list[0]?.id ?? null;

      setBabies(list);
      setActiveId(next);
      if (next && next !== savedRaw) persistActive(next);
    } catch (e) {
      if (req === reqRef.current) setError(getErrorMessage(e));
    } finally {
      if (req === reqRef.current) setLoading(false);
    }
  }, [userId, ownerId, ownerReady, persistActive]);

  useEffect(() => {
    setBabies([]);
    setActiveId(null);
    refresh();
  }, [refresh]);

  const firstSync = useRef(true);
  useEffect(() => {
    if (firstSync.current) {
      firstSync.current = false;
      return;
    }
    refresh();
  }, [syncVersion]);

  const profile = useMemo(
    () => babies.find((b) => b.id === activeId) ?? babies[0] ?? null,
    [babies, activeId],
  );

  const addBaby = useCallback(
    async (p: NewBaby) => {
      if (!userId) throw new Error('Chưa đăng nhập');
      if (readOnly) throw new Error('Tài khoản người nhà chỉ được xem hồ sơ bé.');
      const created = await createChild({
        ...toFields(p),
        presentativeImageURL: PLACEHOLDER_AVATAR,
        userID: userId,
      });

      let baby = toBaby(created);
      let avatarFailed = false;

      if (p.avatarUri) {
        try {
          await uploadChildImage(created.ID, buildImageFormData(p.avatarUri));
          baby = { ...baby, avatarUri: p.avatarUri };
        } catch {
          avatarFailed = true;
        }
      }

      setBabies((prev) => [...prev.filter((b) => b.id !== baby.id), baby]);
      setActiveId(baby.id);
      persistActive(baby.id);
      return { baby, avatarFailed };
    },
    [userId, readOnly, persistActive],
  );

  const switchBaby = useCallback(
    (id: string) => {
      setActiveId(id);
      persistActive(id);
    },
    [persistActive],
  );

  const saveProfile = useCallback(
    async (p: NewBaby) => {
      if (readOnly) throw new Error('Tài khoản người nhà chỉ được xem hồ sơ bé.');
      if (!profile) {
        await addBaby(p);
        return;
      }

      const updated = await updateChild(profile.id, toFields(p));
      let next: BabyProfile = { ...profile, ...toBaby(updated), id: profile.id };

      let avatarError = false;

      if (p.avatarUri && p.avatarUri !== profile.avatarUri && isLocalUri(p.avatarUri)) {
        try {
          await uploadChildImage(profile.id, buildImageFormData(p.avatarUri));
          next = { ...next, avatarUri: p.avatarUri };
        } catch (e) {
          if (isNetworkError(e)) next = { ...next, avatarUri: p.avatarUri };
          else avatarError = true;
        }
      }

      setBabies((prev) => prev.map((b) => (b.id === profile.id ? next : b)));
      if (avatarError) throw new Error('Thông tin đã được lưu nhưng chưa tải được ảnh. Vui lòng thử lại sau.');
    },
    [profile, readOnly, addBaby],
  );

  const deleteProfile = useCallback(
    async (id?: string) => {
      if (readOnly) throw new Error('Tài khoản người nhà chỉ được xem hồ sơ bé.');
      const target = id ?? profile?.id;
      if (!target) return;

      await deleteChild(target);

      const rest = babies.filter((b) => b.id !== target);
      setBabies(rest);
      if (activeId === target) {
        const nextId = rest[0]?.id ?? null;
        setActiveId(nextId);
        persistActive(nextId);
      }
    },
    [babies, activeId, profile, readOnly, persistActive],
  );

  const value = useMemo(
    () => ({
      userId, 
      profile,
      babies,
      activeId: profile?.id ?? null,
      loading,
      error,
      readOnly,
      refresh,
      addBaby,
      switchBaby,
      saveProfile,
      deleteProfile,
    }),
    [userId, profile, babies, loading, error, readOnly, refresh, addBaby, switchBaby, saveProfile, deleteProfile],
  );

  return <BabyProfileContext.Provider value={value}>{children}</BabyProfileContext.Provider>;
}

export function useBabyProfile() {
  const ctx = useContext(BabyProfileContext);
  if (!ctx) throw new Error('useBabyProfile phải nằm trong <BabyProfileProvider>');
  return ctx;
}