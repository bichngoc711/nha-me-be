import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '../../api/client';
import { motherDiaryApi } from '../../api/motherDiaryApi';
import { decodeMomContent, encodeMomContent } from './motherCodec';
import { MomEntry } from './types';

const p2 = (n: number) => String(n).padStart(2, '0');

const timeLabel = (d: Date) => {
  const n = new Date();
  const same = d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth() && d.getDate() === n.getDate();
  const hm = `${p2(d.getHours())}:${p2(d.getMinutes())}`;
  return same ? hm : `${p2(d.getDate())}/${p2(d.getMonth() + 1)} ${hm}`;
};

const pick = (...v: any[]) => v.find((x) => x !== undefined && x !== null);

const toEntry = (r: Record<string, any>): MomEntry => {
  const d = new Date(pick(r.datetime, r.createdAt, Date.now()));
  const date = Number.isNaN(d.getTime()) ? new Date() : d;
  const { kind, title, text, tag } = decodeMomContent(pick(r.content, ''));

  return {
    id: String(pick(r.ID, r.id, r.diaryID, date.getTime())),
    kind,
    title,
    text,
    tag,
    time: timeLabel(date),
    at: date.getTime(),
  };
};

export function useMotherDiary(userId?: string | null) {
  const [entries, setEntries] = useState<MomEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    setError(null);
    try {
      const list = (await motherDiaryApi.listOfUser(userId)).map(toEntry);
      list.sort((a, b) => (b.at ?? 0) - (a.at ?? 0));
      setEntries(list);
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  const add = useCallback(
    async (e: MomEntry) => {
      if (!userId) throw new Error('Chưa đăng nhập');
      const datetime = new Date().toISOString();
      const content = encodeMomContent(e);
      const created = await motherDiaryApi.create({ datetime, content, userID: userId });
      const entry = toEntry({ datetime, content, ...(created ?? {}) });
      setEntries((prev) => [entry, ...prev]);
    },
    [userId],
  );

  const remove = useCallback(
    async (id: string) => {
      if (!userId) throw new Error('Chưa đăng nhập');
      await motherDiaryApi.remove(userId, id);
      setEntries((prev) => prev.filter((x) => x.id !== id));
    },
    [userId],
  );

  return { entries, loading, error, reload: load, add, remove };
}