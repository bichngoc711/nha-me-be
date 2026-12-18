export type Author = { id: string; name: string };

const RE = /^\[NN\|([^|\]]*)\|([^\]]*)\]\s?/;
const clean = (s: string) => s.replace(/[|\[\]]/g, '').trim();

export const tagAuthor = (text: string, a: Author) =>
  `[NN|${clean(a.id)}|${clean(a.name) || 'Người nhà'}] ${text ?? ''}`.trimEnd();

export const readAuthor = (raw?: string | null): { author?: Author; text: string } => {
  const s = String(raw ?? '');
  const m = RE.exec(s);
  if (!m) return { text: s };
  return { author: { id: m[1], name: m[2] || 'Người nhà' }, text: s.slice(m[0].length) };
};