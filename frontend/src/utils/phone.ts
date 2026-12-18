
/** Số lưu trên server -> số hiển thị (khôi phục số 0 đầu của số di động / bàn VN 9-10 chữ số). */
export const restorePhone = (v: unknown): string => {
  const s = String(v ?? '').trim();
  return /^\d{9,10}$/.test(s) && !s.startsWith('0') ? `0${s}` : s;
};

/** Số người dùng nhập -> số gửi lên server, trùng quy tắc với đăng nhập (+84/84xxxxxxxxx -> 0xxxxxxxxx). */
export const normalizePhone = (raw: string): string => {
  let digits = String(raw ?? '').replace(/\D/g, '');
  if (digits.startsWith('84') && digits.length >= 11) digits = `0${digits.slice(2)}`;
  return digits;
};
