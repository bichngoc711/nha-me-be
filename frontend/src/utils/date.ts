const pad = (n: number) => String(n).padStart(2, '0');


export const fmtDate = (d: Date) =>
  `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;


export const fmtTime = (d: Date) =>
  `${pad(d.getHours())}:${pad(d.getMinutes())}`;

export const fmtDuration = (minutes: number) => {
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  if (h && m) return `${h} giờ ${m} phút`;
  return h ? `${h} giờ` : `${m} phút`;
};


export const ageLabel = (
  birth?: Date | string | null,
  short: boolean = false,
  now: Date = new Date(),
) => {
  if (!birth) return '';
  const b = birth instanceof Date ? birth : new Date(birth);
  if (isNaN(b.getTime())) return '';

  let months = (now.getFullYear() - b.getFullYear()) * 12 + (now.getMonth() - b.getMonth());
  let days = now.getDate() - b.getDate();
  if (days < 0) {
    months -= 1;
    days += new Date(now.getFullYear(), now.getMonth(), 0).getDate();
  }

  if (months < 0) return '';
  if (months < 1) return `${days} ngày`;
  if (months >= 24) return `${Math.floor(months / 12)} tuổi`;
  return days && !short ? `${months} tháng ${days} ngày` : `${months} tháng`;
};

const WEEKDAYS = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
export const longDate = (d: Date = new Date()) =>
  `${WEEKDAYS[d.getDay()]}, ${d.getDate()} tháng ${d.getMonth() + 1}, ${d.getFullYear()}`;

/** Thứ ba, 27/10 */
export const todayLabel = (d: Date = new Date()) =>
  `${WEEKDAYS[d.getDay()]}, ${pad(d.getDate())}/${pad(d.getMonth() + 1)}`;

/** Số tháng tuổi tròn (undefined nếu thiếu hoặc sai ngày sinh). */
export const ageInMonths = (birth?: Date | string | null, now: Date = new Date()): number | undefined => {
  if (!birth) return undefined;
  const b = birth instanceof Date ? birth : new Date(birth);
  if (isNaN(b.getTime())) return undefined;
  let months = (now.getFullYear() - b.getFullYear()) * 12 + (now.getMonth() - b.getMonth());
  if (now.getDate() < b.getDate()) months -= 1;
  return months < 0 ? undefined : months;
};
