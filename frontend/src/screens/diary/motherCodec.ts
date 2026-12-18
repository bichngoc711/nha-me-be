import type { MomKind } from './types';
import { LIMITS } from '../../api/contracts';

export const CONTENT_MAX = LIMITS.motherDiary.content;

const CODE: Record<MomKind, string> = { meal: 'm', mood: 'd', note: 'n' };
const KIND: Record<string, MomKind> = { m: 'meal', d: 'mood', n: 'note' };
const MOOD_TITLE = 'Tâm trạng hôm nay';
const clean = (s?: string) => (s ?? '').replace(/\|/g, '/').trim();

export type DecodedEntry = { kind: MomKind; title: string; text: string; tag?: string };

export const encodeMomContent = (e: { kind: MomKind; title?: string; tag?: string; text?: string }): string => {
  const head = clean(e.kind === 'mood' ? e.tag : e.title);
  const prefix = `${CODE[e.kind]}|${head}|`;
  const text = (e.text ?? '').trim();
  const room = CONTENT_MAX - prefix.length;
  if (text.length > room) {
    throw new Error(`Nội dung quá dài: tối đa ${Math.max(room, 0)} ký tự (hiện ${text.length}). Mẹ hãy viết ngắn lại nhé.`);
  }
  return prefix + text;
};

export const decodeMomContent = (raw: unknown): DecodedEntry => {
  const s = String(raw ?? '');
  const m = /^([mdn])\|([^|]*)\|([\s\S]*)$/.exec(s);
  if (m) {
    const kind = KIND[m[1]];
    if (kind === 'mood') return { kind, title: MOOD_TITLE, tag: m[2] || undefined, text: m[3] };
    return { kind, title: m[2] || (kind === 'meal' ? 'Bữa ăn' : 'Ghi chú'), text: m[3] };
  }
  try {
    const j = JSON.parse(s);
    if (j && typeof j === 'object') {
      const kind: MomKind = ['meal', 'mood', 'note'].includes(j.kind) ? j.kind : 'note';
      return { kind, title: j.title || 'Ghi chú', text: j.text ?? '', tag: j.tag || undefined };
    }
  } catch {
  }
  return { kind: 'note', title: 'Ghi chú', text: s };
};
