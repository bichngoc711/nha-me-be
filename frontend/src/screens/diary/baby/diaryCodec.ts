import { LIMITS, type EatingType } from '../../../api/contracts';
export type Rec = Record<string, any>;

export const DESC_MAX = LIMITS.eating.description;

const tooLong = (label: string, max: number, cur: number) =>
  new Error(`${label} quá dài: tối đa ${max} ký tự (hiện ${cur}). Mẹ hãy viết ngắn lại nhé.`);

export const FEED_TYPE_API: Record<string, EatingType> = {
  breast: 'breast milk',
  formula: 'formula milk',
  mixed: 'formula milk',
  solid: 'solid',
  other: 'solid',
};

const kindFromApi = (t?: string) =>
  t === 'breast milk' ? 'breast' : ['solid', 'weaning', 'porridge', 'rice'].includes(String(t)) ? 'solid' : 'formula';
const FEED_CODE: Record<string, string> = { breast: 'b', formula: 'f', mixed: 'm', solid: 's', other: 'o' };
const FEED_KIND: Record<string, string> = Object.fromEntries(Object.entries(FEED_CODE).map(([k, c]) => [c, k]));

export type FeedFields = {
  kind: string;
  ml: number;
  left: number;
  right: number;
  text: string; 
};

const num = (n: number | undefined) => (n && n > 0 ? String(Math.round(n)) : '');

export const encodeFeeding = (f: {
  kind: string;
  ml?: number;
  left?: number;
  right?: number;
  food?: string;
  portion?: string;
  note?: string;
}): string => {
  const code = FEED_CODE[f.kind] ?? 'o';
  const showMl = f.kind === 'formula' || f.kind === 'mixed';
  const showBreast = f.kind === 'breast' || f.kind === 'mixed';
  const head = `${code}|${showMl ? num(f.ml) : ''}|${showBreast ? num(f.left) : ''}|${showBreast ? num(f.right) : ''}|`;
  const text = [f.food, f.portion, f.note].map((x) => (x ?? '').trim()).filter(Boolean).join(' - ');
  const room = DESC_MAX - head.length;
  if (text.length > room) throw tooLong('Món ăn / khẩu phần / ghi chú', room, text.length);
  return head + text;
};

export const decodeFeeding = (desc: unknown, apiType?: string): FeedFields => {
  const s = String(desc ?? '');
  const m = /^([bfmso])\|(\d*)\|(\d*)\|(\d*)\|([\s\S]*)$/.exec(s);
  if (m) {
    return { kind: FEED_KIND[m[1]], ml: Number(m[2]) || 0, left: Number(m[3]) || 0, right: Number(m[4]) || 0, text: m[5] };
  }
  try {
    const j = JSON.parse(s);
    if (j && typeof j === 'object') {
      return {
        kind: String(j.kind ?? kindFromApi(apiType)),
        ml: Number(j.ml) || 0,
        left: Number(j.left) || 0,
        right: Number(j.right) || 0,
        text: [j.food, j.portion, j.note].filter(Boolean).join(' - '),
      };
    }
  } catch {
  }
  return { kind: kindFromApi(apiType), ml: 0, left: 0, right: 0, text: s };
};

export const SLEEP_TAGS = ['Ngủ sâu', 'Hay giật mình', 'Ngủ ngon', 'Quấy khóc', 'Khó vào giấc'];

export type SleepFields = { night: boolean; ongoing: boolean; tags: string[]; text: string };

export const encodeSleep = (f: { kind: string; sleeping?: boolean; tags?: string[]; note?: string }): string => {
  const idx = (f.tags ?? []).map((t) => SLEEP_TAGS.indexOf(t)).filter((i) => i >= 0).join('');
  const head = `${f.kind === 'night' ? 'n' : 'd'}${f.sleeping ? '!' : ''}|${idx}|`;
  const text = (f.note ?? '').trim();
  const room = DESC_MAX - head.length;
  if (text.length > room) throw tooLong('Ghi chú giấc ngủ', room, text.length);
  return head + text;
};

export const decodeSleep = (desc: unknown): SleepFields => {
  const s = String(desc ?? '');
  const m = /^([dn])(!?)\|(\d*)\|([\s\S]*)$/.exec(s);
  if (m) {
    return {
      night: m[1] === 'n',
      ongoing: m[2] === '!',
      tags: m[3].split('').map((i) => SLEEP_TAGS[Number(i)]).filter(Boolean),
      text: m[4],
    };
  }
  try {
    const j = JSON.parse(s);
    if (j && typeof j === 'object') {
      return {
        night: j.kind === 'night',
        ongoing: !!j.ongoing,
        tags: Array.isArray(j.tags) ? j.tags : [],
        text: String(j.note ?? ''),
      };
    }
  } catch {
    /* chữ thường */
  }
  return { night: false, ongoing: false, tags: [], text: s };
};

export const DIAPER_TYPE_API: Record<string, 'pee' | 'poo'> = {
  wet: 'pee',
  dirty: 'poo',
  both: 'pee', 
  other: 'pee',
};
export const diaperQuantity = (kind: string) => (kind === 'both' || kind === 'other' ? kind : '1');

export const diaperKindFromApi = (type: unknown, quantity: unknown): string => {
  const q = String(quantity ?? '');
  if (q === 'both' || q === 'other') return q;
  return type === 'poo' || type === 'poop' ? 'dirty' : 'wet';
};

export const DIAPER_EMPTY = 'Thay tã';
export const STOOL_COLORS = ['Màu vàng sáng', 'Màu xanh'];
const SHORT: Record<string, string> = {
  'Mềm, mịn': 'Mềm',
  'Có nhầy': 'Nhầy',
  'Màu vàng sáng': 'Vàng sáng',
  'Màu xanh': 'Xanh',
};
const shorten = (x: string) => SHORT[x] ?? x.replace(/^Màu /, '');

const joinMax = (items: string[], sep: string, max: number, label: string) => {
  const out = items.join(sep);
  if (out.length > max) throw tooLong(label, max, out.length);
  return out;
};

export const encodeDiaper = (f: { kind: string; skin?: string; stool: string[]; note?: string }) => {
  const colors = f.stool.filter((x) => STOOL_COLORS.includes(x)).map(shorten);
  const structure = f.stool.filter((x) => !STOOL_COLORS.includes(x)).map(shorten);
  const skin = f.skin && f.skin !== 'Bình thường' ? f.skin : '';
  const desc = [skin, (f.note ?? '').trim()].filter(Boolean).join('. ');
  if (desc.length > LIMITS.diapering.description) throw tooLong('Tình trạng da / ghi chú tã', LIMITS.diapering.description, desc.length);

  return {
    type: DIAPER_TYPE_API[f.kind] ?? 'pee',
    quantity: diaperQuantity(f.kind),
    color: joinMax(colors, ', ', LIMITS.diapering.color, 'Màu sắc') || 'Không rõ',
    structure: joinMax(structure, ',', LIMITS.diapering.structure, 'Kết cấu (hãy chọn ít mục hơn)') || 'Không rõ',
    description: desc || DIAPER_EMPTY,
  };
};
