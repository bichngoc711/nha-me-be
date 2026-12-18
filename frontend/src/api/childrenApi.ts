import AsyncStorage from '@react-native-async-storage/async-storage';
import { cache } from '../services/offline/cache';
import { cachedGet } from '../services/offline/cachedGet';
import { idMap } from '../services/offline/idMap';
import { offlineCreateChecked, offlineRemove, offlineUpdate } from '../services/offline/mutate';
import { outbox } from '../services/offline/outbox';
import { isTempId } from '../utils/uuid';
import { api } from './client';
import { getUserId } from './session';
import { EP } from './endpoints';
import { toArray } from './utils';

export type ChildDto = {
  ID: string;
  name: string;
  nickName: string;
  presentativeImageURL?: string;
  childImages?: { URL: string; isPresentativeImage: boolean }[];
  birthDate: string | null;
  gender: string;
  bloodType: string;
  EDD: string | null;
  birthWeight: number | null;
  userID: string;
};

export type CreateChildPayload = Omit<ChildDto, 'ID' | 'childImages' | 'presentativeImageURL'> & {
  presentativeImageURL: string;
};
export type UpdateChildPayload = Partial<CreateChildPayload>;

const URL = EP.children.root;
const LIST_KEY = 'children:list';
const detailKey = (id: string) => `child:${id}`;

const localKey = (userID: string) => `local_children:${userID}`;

const readLocal = async (userID: string): Promise<ChildDto[]> => {
  const raw = await AsyncStorage.getItem(localKey(userID));
  const list: ChildDto[] = raw ? JSON.parse(raw) : [];
  return idMap.resolveBody(list);
};

const writeLocal = (userID: string, list: ChildDto[]) =>
  AsyncStorage.setItem(localKey(userID), JSON.stringify(list));

const dropDeadTemps = async (list: ChildDto[]): Promise<ChildDto[]> => {
  const resolved = await idMap.resolveBody(list);
  if (!resolved.some((c) => isTempId(String(c.ID)))) return resolved;

  const posts = (await outbox.getAll()).filter((x) => x.method === 'POST' && x.url === URL);
  const waiting = new Set(posts.filter((x) => !x.error).map((x) => x.entityId));
  for (const x of posts) if (x.error) await outbox.remove(x.id);

  const alive = (c: ChildDto) => !isTempId(String(c.ID)) || waiting.has(String(c.ID));
  await cache.update<ChildDto[]>(LIST_KEY, (old) => (old ?? []).filter(alive));
  return resolved.filter(alive);
};

export const listChildrenOfUser = async (userID: string): Promise<ChildDto[]> => {
  const local = await readLocal(userID);
  try {
    const server = await cachedGet<ChildDto[]>(LIST_KEY, async () => {
      const res = await api.get(EP.children.ofUser(userID));
      return toArray<ChildDto>(res.data);
    });
    const ids = new Set(server.map((c) => String(c.ID)));
    return dropDeadTemps([...server, ...local.filter((c) => !ids.has(String(c.ID)))]);
  } catch (e) {
    if (local.length) return dropDeadTemps(local);
    throw e;
  }
};

export const createChild = async (body: CreateChildPayload): Promise<ChildDto> => {
  const created = await offlineCreateChecked({ url: URL, body, cacheKey: LIST_KEY });
  const local: ChildDto = { ...body, ID: String(created.ID) };
  const tempId = local.ID;
  const realId = await idMap.resolveBody<string>(tempId);

  if (realId !== tempId) {
    await cache.update<ChildDto[]>(LIST_KEY, (old) =>
      (old ?? []).map((c) => (String(c.ID) === tempId ? { ...c, ID: realId } : c)),
    );
  } else {
    const queued = (await outbox.getAll()).find((x) => x.method === 'POST' && x.entityId === tempId);
    if (queued?.error) {
      await outbox.remove(queued.id);
      await cache.update<ChildDto[]>(LIST_KEY, (old) => (old ?? []).filter((c) => String(c.ID) !== tempId));
      throw new Error('Máy chủ đang lỗi, chưa tạo được hồ sơ bé. Vui lòng thử lại.');
    }
  }
  const saved: ChildDto = { ...local, ID: realId };
  const others = (await readLocal(body.userID)).filter((c) => String(c.ID) !== realId);
  await writeLocal(body.userID, [...others, saved]);
  return saved;
};

export const updateChild = async (childID: string, body: UpdateChildPayload): Promise<ChildDto> => {
  await offlineUpdate({ url: URL, id: childID, body, cacheKey: LIST_KEY });
  await cache.remove(detailKey(childID));

  const userID = getUserId();
  if (userID) {
    const mine = await readLocal(userID);
    await writeLocal(userID, mine.map((c) => (String(c.ID) === childID ? { ...c, ...body } : c)));
  }

  const list = (await cache.get<ChildDto[]>(LIST_KEY)) ?? [];
  return list.find((c) => String(c.ID) === childID) ?? ({ ...body, ID: childID } as ChildDto);
};

export const deleteChild = async (childID: string) => {
  await offlineRemove({ url: URL, id: childID, cacheKey: LIST_KEY });
  const userID = getUserId();
  if (userID) {
    const mine = await readLocal(userID);
    await writeLocal(userID, mine.filter((c) => String(c.ID) !== childID));
  }
  await cache.remove(detailKey(childID));
};



export const uploadChildImage = (childID: string, form: FormData) =>
  api.post(EP.children.avatar(childID), form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const buildImageFormData = (uri: string, field = 'file') => {
  const fd = new FormData();
  fd.append(field, { uri, name: 'avatar.jpg', type: 'image/jpeg' } as any);
  return fd;
};