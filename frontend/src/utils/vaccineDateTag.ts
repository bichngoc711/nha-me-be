const RE = /\[HEN\|(\d{2}\/\d{2}\/\d{4})\]\s?/;

/** Độ dài thẻ ngày + 1 dấu cách, để trừ vào giới hạn ghi chú (note ≤ 100 ký tự). */
export const DATE_TAG_LEN = 17;

export const parseVnDate = (s?: string | null): Date | null => {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(String(s ?? '').trim());
  if (!m) return null;
  const d = new Date(+m[3], +m[2] - 1, +m[1]);
  return d.getFullYear() === +m[3] && d.getMonth() === +m[2] - 1 && d.getDate() === +m[1] ? d : null;
};

/** Chuẩn hóa về dd/mm/yyyy (5/1/2026 → 05/01/2026). Sai định dạng → undefined. */
export const normVnDate = (s?: string | null): string | undefined => {
  const d = parseVnDate(s);
  if (!d) return undefined;
  const p2 = (n: number) => String(n).padStart(2, '0');
  return `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()}`;
};

export const tagDate = (text: string, date: string) => `[HEN|${date}] ${text ?? ''}`.trimEnd();

export const readVaccineDate = (raw?: string | null): { date?: string; text: string } => {
  const s = String(raw ?? '');
  const m = RE.exec(s);
  if (!m) return { text: s };
  return { date: m[1], text: (s.slice(0, m.index) + s.slice(m.index + m[0].length)).trim() };
};

/** Ngày hẹn/tiêm (dạng Date) đọc từ note thô của backend. */
export const vaccineDateOf = (raw?: string | null): Date | null => parseVnDate(readVaccineDate(raw).date);
