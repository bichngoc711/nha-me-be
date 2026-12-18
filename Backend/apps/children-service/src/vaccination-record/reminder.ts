/** Ngày cần tiêm: ưu tiên ngày hẹn mẹ nhập, nếu chưa có thì tính từ ngày sinh + tháng khuyến cáo. */
const DAY = 86_400_000;
const vnDay = (d: Date) => new Date(d.getTime() + 7 * 3_600_000).toISOString().slice(0, 10);

/** Trả về ngày (yyyy-mm-dd, giờ VN) nếu mũi tiêm rơi vào hôm nay đến 2 ngày tới, ngược lại null. */
export function dueWithin2Days(
  scheduledDate: Date | null | undefined,
  birthDate: Date | null | undefined,
  monthOld: number | string | null | undefined,
  now: Date = new Date(),
): string | null {
  let due: Date | null = scheduledDate ? new Date(scheduledDate) : null;
  if (!due && birthDate && monthOld !== null && monthOld !== undefined) {
    const b = new Date(birthDate);
    due = new Date(b);
    due.setUTCMonth(b.getUTCMonth() + Number(monthOld));
    if (due.getUTCDate() !== b.getUTCDate()) due.setUTCDate(0); // 31/1 + 1 tháng = cuối tháng 2
  }
  if (!due) return null;
  const day = vnDay(due);
  return day >= vnDay(now) && day <= vnDay(new Date(now.getTime() + 2 * DAY)) ? day : null;
}

/**
 * Ngày hẹn mẹ nhập trong app, lưu ở cột note của hồ sơ tiêm dưới dạng thẻ "[HEN|dd/mm/yyyy]".
 * Trả về Date (giữa trưa giờ VN) hoặc null nếu không có/sai định dạng.
 */
export function readAppointmentTag(note: string | null | undefined): Date | null {
  const m = /\[HEN\|(\d{2})\/(\d{2})\/(\d{4})\]/.exec(String(note ?? ''));
  if (!m) return null;
  const [d, mo, y] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(Date.UTC(y, mo - 1, d, 5)); // 12:00 giờ VN
  return date.getUTCFullYear() === y && date.getUTCMonth() === mo - 1 && date.getUTCDate() === d ? date : null;
}
