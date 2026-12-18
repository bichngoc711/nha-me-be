import { api } from './client';
import { EP } from './endpoints';
import { restorePhone } from '../utils/phone';

export type UserProfile = {
  id: string;
  publicName: string; 
  privateName: string; 
  birthDate: Date | null;
  gender: string;
  bloodType: string;
  phoneNumber: string;
  email: string;
  avatarUrl: string | null;
  createdAt: Date | null;
};

const str = (v: unknown) => (v == null ? '' : String(v));

const toDate = (v: unknown): Date | null => {
  if (!v) return null;
  const d = new Date(v as any);
  return Number.isNaN(d.getTime()) ? null : d;
};

const pick = (o: any, keys: string[]) => {
  for (const k of keys) if (o?.[k] != null && o[k] !== '') return o[k];
  return undefined;
};

export const normalizeProfile = (raw: any): UserProfile => {
  const o = raw?.data ?? raw?.profile ?? raw?.user ?? raw ?? {};
  return {
    id: str(pick(o, ['ID', 'id', 'userID'])),
    publicName: str(pick(o, ['publicName', 'username'])),
    privateName: str(pick(o, ['privateName', 'fullName', 'name'])),
    birthDate: toDate(pick(o, ['birthDate', 'dateOfBirth'])),
    gender: str(pick(o, ['gender'])),
    bloodType: str(pick(o, ['bloodType'])),
    phoneNumber: restorePhone(pick(o, ['phoneNumber', 'phone'])),
    email: str(pick(o, ['email'])),
    avatarUrl: pick(o, ['profileImageURL', 'presentativeImageURL', 'avatarURL', 'imageURL']) ?? null,
    createdAt: toDate(pick(o, ['createdAt', 'createdDate', 'registeredAt'])),
  };
};

export const fetchUserProfile = async (userID: string) => {
  const res = await api.get(EP.users.profile(userID));
  return normalizeProfile(res.data);
};

export type UpdateProfilePayload = {
  privateName?: string;
  birthDate?: string; 
  gender?: string; 
  bloodType?: string;
};

export const updateUserProfile = (userID: string, body: UpdateProfilePayload) =>
  api.put(EP.users.profile(userID), { ...body, ID: userID });

export const uploadUserAvatar = (userID: string, uri: string) => {
  const fd = new FormData();
  fd.append('file', { uri, name: 'avatar.jpg', type: 'image/jpeg' } as any);
  return api.patch(EP.users.avatar(userID), fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};
