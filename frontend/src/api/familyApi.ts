import AsyncStorage from '@react-native-async-storage/async-storage';
import { http, toList, unwrap } from './http';
import { EP } from './endpoints';
import { getUserId } from './session';

export type Rec = Record<string, any>;

type FamilyApi = {
  invitesOfMother: (motherID: string) => Promise<Rec[]>;
  requestsOfMother: (motherID: string) => Promise<Rec[]>;
  connectionOfUser: (userID: string) => Promise<Rec>;
  requestsOfUser: (userID: string) => Promise<Rec[]>;
  invitesOfUser: (userID: string) => Promise<Rec[]>;
  sendInvite: (body: Rec) => Promise<Rec>;
  updateInvite: (id: string, body: Rec) => Promise<Rec>;
  sendRequest: (body: Rec) => Promise<Rec>;
  answerRequest: (id: string, body: Rec) => Promise<Rec>;
  cancelRequest: (id: string) => Promise<Rec>;
  rememberUser: (u: Rec) => Promise<Rec>;
  forgetUser: (userID: string) => Promise<Rec>;
};

const pk = (...v: any[]) => v.find((x) => x !== undefined && x !== null);
const ALL_KEYS = ['babyInfo', 'vaccination', 'growth', 'diaries', 'notes'];

const F = {
  id: (f: Rec) => String(pk(f.ID, f.id, f.familyID)),


  members: (f: Rec): Rec[] => {
    const arr = pk(f.members, f.users, f.familyUsers, f.familyMembers);
    if (Array.isArray(arr)) return arr;
    return Object.keys(f)
      .filter((k) => /^\d+$/.test(k))
      .sort((a, b) => Number(a) - Number(b))
      .map((k) => f[k])
      .filter((v) => v && typeof v === 'object');
  },

  memberId: (m: Rec) => String(pk(m.userID, m.userId, m.user?.ID, m.user?.id, m.ID, m.id)),
  owner: (f: Rec): string | null => {
    const named = /^GD-(\d+)$/.exec(String(f.name ?? ''));
    if (named) return named[1];
    const v = pk(f.ownerID, f.ownerId, f.creatorID, f.createdBy, f.motherID, f.owner?.ID, f.owner?.id);
    if (v != null) return String(v);
    const first = F.members(f)[0];
    return first ? F.memberId(first) : null;
  },

  memberContact: (m: Rec) =>
    String(pk(m.email, m.user?.email, m.phoneNumber, m.user?.phoneNumber, m.publicName, m.user?.publicName, '')),
};

const NOTES = {
  createFamilyBody: (motherID: string) => ({ name: `GD-${motherID}` }), 
  addMemberBody: (userID: string) => ({ userID, role: 'member', familyMemberRole: 'member' }),
  removeMemberBody: (userID: string) => ({ userID, familyCreatorID: String(getUserId() ?? '') }),
};


const cache = new Map<string, { at: number; p: Promise<Rec[]> }>();

async function loadFamilies(userID: string): Promise<Rec[]> {
  const list = toList<Rec>(await http.get(EP.family.ofUser(userID)));
  const full = await Promise.all(
    list.map(async (f) => {
      if (F.members(f).length) return f;
      try {
        const d = unwrap<any>(await http.get(EP.family.byId(F.id(f))));
        if (Array.isArray(d)) return { ...f, members: d };
        return { ...f, ...(d ?? {}) };
      } catch {
        return f;
      }
    }),
  );
  return full;
}

function familiesOf(userID: string, fresh = false): Promise<Rec[]> {
  const hit = cache.get(userID);
  if (!fresh && hit && Date.now() - hit.at < 1500) return hit.p;
  const p = loadFamilies(userID).catch((e) => {
    if (!fresh && e?.response?.status === 500) return [] as Rec[];
    throw e;
  });
  cache.set(userID, { at: Date.now(), p });
  p.catch(() => cache.delete(userID));
  return p;
}

const myFamily = (fams: Rec[], me: string) => fams.find((f) => F.owner(f) === me) ?? fams.find((f) => F.owner(f) == null);

async function findUserIdByContact(_contact: string): Promise<string> {
  throw new Error(
    'Máy chủ chưa hỗ trợ tìm tài khoản theo email/SĐT nên chưa thể mời người thân. Tính năng sẽ dùng được khi backend bổ sung API tra cứu.',
  );
}

const swaggerApi: FamilyApi = {
  rememberUser: async (u) => u,
  forgetUser: async (id) => ({ id } as Rec),

  invitesOfMother: async (motherID) => {
    const fam = myFamily(await familiesOf(motherID), motherID);
    if (!fam) return [];
    return F.members(fam)
      .filter((m) => F.memberId(m) !== motherID)
      .map((m) => ({
        id: `${F.id(fam)}:${F.memberId(m)}`,
        contact: F.memberContact(m),
        permissions: ALL_KEYS,
        status: 'accepted',
        createdAt: pk(m.createdAt, m.joinedAt, fam.createdAt),
      }));
  },

  requestsOfMother: async () => [],
  invitesOfUser: async () => [],
  requestsOfUser: async () => [],
  sendRequest: async () => {
    throw new Error('Hãy nhờ mẹ mời bạn bằng email hoặc số điện thoại đã đăng ký.');
  },
  answerRequest: async () => ({} as Rec),
  cancelRequest: async () => ({} as Rec),


  connectionOfUser: async (userID) => {
    const fam = (await familiesOf(userID)).find((f) => {
      const owner = F.owner(f);
      return owner == null ? F.members(f).length > 1 : owner !== userID;
    });
    if (!fam) return null as any;
    const owner = F.owner(fam);
    const mother = F.members(fam).find((m) => F.memberId(m) === owner);
    return {
      status: 'approved',
      requestID: F.id(fam),
      motherID: owner ?? undefined,
      motherContact: mother ? F.memberContact(mother) : undefined,
      permissions: ALL_KEYS,
    } as Rec;
  },

  sendInvite: async (body) => {
    const motherID = String(body.motherID);
    let fam = myFamily(await familiesOf(motherID, true), motherID);
    if (!fam) {
      fam = unwrap<Rec>(await http.post(EP.family.root, NOTES.createFamilyBody(motherID)));
      await http.post(EP.family.byId(F.id(fam)), NOTES.addMemberBody(motherID));
    }

    const targetID = await findUserIdByContact(String(body.contact));
    if (targetID === motherID) throw new Error('Mẹ không thể tự mời chính mình.');

    const res = await http.post(EP.family.byId(F.id(fam)), NOTES.addMemberBody(targetID));
    cache.clear();
    return unwrap<Rec>(res);
  },

  updateInvite: async (id, body) => {
    if (body?.status === 'revoked') {
      const [familyID, userID] = String(id).split(':');
      await http.delete(EP.family.member(familyID), { data: NOTES.removeMemberBody(userID) });
      cache.clear();
    }
    return {} as Rec;
  },
};

export const familyApi: FamilyApi = swaggerApi;

const skipKey = (id: string) => `family_skipped_${id}`;
export const familySkip = {
  get: async (id: string) => (await AsyncStorage.getItem(skipKey(id)).catch(() => null)) === '1',
  set: (id: string) => AsyncStorage.setItem(skipKey(id), '1').catch(() => {}),
  clear: (id: string) => AsyncStorage.removeItem(skipKey(id)).catch(() => {}),
};