import type { Role } from '../../api/roleStore';
import type { Mother } from './MotherContext';

const toDate = (v: any): Date | undefined => {
  if (!v) return undefined;
  const d = v instanceof Date ? v : new Date(v);
  return Number.isNaN(d.getTime()) ? undefined : d;
};

const toISODate = (v: any) => {
  const d = toDate(v);
  return d
    ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    : undefined;
};

export const profileToMother = (
  p: any,
  prev: Mother | null,
  userId: string,
  role: Role | null,
): Mother => {
  const sameAccount = !prev?.id || prev.id === userId;
  const base = sameAccount ? prev : null;
  return {
    id: String(p?.id ?? p?.ID ?? userId),
    role: role ?? undefined,
    fullName: p?.privateName || p?.publicName || base?.fullName || '',
    publicName: p?.publicName || undefined,
    email: p?.email || base?.email,
    phone: p?.phoneNumber || base?.phone,
    birth: toISODate(p?.birthDate),
    gender: p?.gender || undefined,
    bloodType: p?.bloodType || undefined,
    avatarUri: p?.avatarUrl ?? base?.avatarUri,
    createdAt: toDate(p?.createdAt) ?? base?.createdAt ?? new Date(),
  };
};