export const normalizeLoginId = (raw: string): string => {
  const v = String(raw ?? '').trim();
  if (v.includes('@')) return v.toLowerCase();
  let digits = v.replace(/\D/g, '');
  if (digits.startsWith('84') && digits.length >= 11) digits = '0' + digits.slice(2);
  return digits || v;
};
