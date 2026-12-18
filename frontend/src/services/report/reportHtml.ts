
export type ReportAssess = {
  label: string;
  value: number;
  unit: string;
  date: string;
  verdict: string;
};

export type ReportData = {
  generatedAt: Date;
  baby: { name: string; birthDate?: string; ageLabel?: string; gender?: string };
  growth: {
    rows: { date: string; ageMonths?: number; weightKg?: number; heightCm?: number }[];
    weight?: ReportAssess;
    height?: ReportAssess;
    conclusion?: { label: string; advice: string };
  };
  vaccines: { name: string; status: string; date?: string; note?: string }[];
  sleep: SleepDay[];
};

export type SleepDay = { day: string; totalMin: number; nightMin: number; dayMin: number };

export const escapeHtml = (v: unknown): string =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);

const p2 = (n: number) => String(n).padStart(2, '0');
const dayKey = (d: Date) => `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()}`;

export const fmtMinutes = (m: number) => {
  const h = Math.floor(m / 60);
  const r = Math.round(m % 60);
  return h && r ? `${h} giờ ${r} phút` : h ? `${h} giờ` : `${r} phút`;
};

/** Gộp các giấc ngủ theo ngày trong `days` ngày gần nhất (chỉ ngày có ghi nhận), mới → cũ. */
export function summarizeSleep(
  acts: { at: number; minutes: number; night: boolean }[],
  days = 30,
  now: Date = new Date(),
): SleepDay[] {
  const from = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (days - 1)).getTime();
  const map = new Map<string, SleepDay & { t: number }>();
  for (const a of acts) {
    if (!(a.minutes > 0) || a.at < from || a.at > now.getTime()) continue;
    const d = new Date(a.at);
    const k = dayKey(d);
    const cur = map.get(k) ?? { day: k, totalMin: 0, nightMin: 0, dayMin: 0, t: a.at };
    cur.totalMin += a.minutes;
    if (a.night) cur.nightMin += a.minutes;
    else cur.dayMin += a.minutes;
    map.set(k, cur);
  }
  return [...map.values()].sort((x, y) => y.t - x.t).map(({ t, ...rest }) => rest);
}

const table = (head: string[], rows: string[][]) =>
  `<table><thead><tr>${head.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr></thead><tbody>${rows
    .map((r) => `<tr>${r.map((c) => `<td>${escapeHtml(c)}</td>`).join('')}</tr>`)
    .join('')}</tbody></table>`;

const empty = (t: string) => `<p class="muted">${escapeHtml(t)}</p>`;

const assessRow = (a?: ReportAssess) =>
  a
    ? [a.label, `${a.value} ${a.unit}`, a.date, a.verdict]
    : null;

export function buildReportHtml(d: ReportData): string {
  const { baby, growth, vaccines, sleep } = d;

  const assessRows = [assessRow(growth.weight), assessRow(growth.height)].filter((r): r is string[] => !!r);
  const avg = sleep.length ? sleep.reduce((s, x) => s + x.totalMin, 0) / sleep.length : 0;

  const growthHtml =
    growth.rows.length === 0
      ? empty('Chưa có số đo.')
      : `${
          assessRows.length
            ? table(['Chỉ số', 'Lần đo gần nhất', 'Ngày đo', 'Đánh giá WHO'], assessRows)
            : ''
        }${
          growth.conclusion
            ? `<p><b>Kết luận:</b> ${escapeHtml(growth.conclusion.label)}. ${escapeHtml(growth.conclusion.advice)}</p>`
            : ''
        }<h3>Các lần đo gần đây</h3>${table(
          ['Ngày đo', 'Tháng tuổi', 'Cân nặng (kg)', 'Chiều cao (cm)'],
          growth.rows.map((r) => [r.date, r.ageMonths ?? '—', r.weightKg ?? '—', r.heightCm ?? '—'].map(String)),
        )}`;

  const vaccineHtml = vaccines.length
    ? table(
        ['Mũi tiêm', 'Trạng thái', 'Ngày tiêm', 'Ghi chú'],
        vaccines.map((v) => [v.name, v.status, v.date ?? '—', v.note ?? '']),
      )
    : empty('Chưa có bản ghi tiêm chủng.');

  const sleepHtml = sleep.length
    ? `<p>Trung bình <b>${escapeHtml(fmtMinutes(avg))}</b> mỗi ngày, trên ${sleep.length} ngày có ghi nhận.</p>${table(
        ['Ngày', 'Tổng', 'Ngủ đêm', 'Ngủ ngày'],
        sleep.map((s) => [s.day, fmtMinutes(s.totalMin), fmtMinutes(s.nightMin), fmtMinutes(s.dayMin)]),
      )}`
    : empty('Chưa có ghi nhận giấc ngủ trong 30 ngày qua.');

  return `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><style>
body{font-family:-apple-system,Helvetica,Arial,sans-serif;color:#222;padding:24px;font-size:13px}
h1{font-size:20px;margin:0 0 4px}h2{font-size:15px;margin:22px 0 8px;border-bottom:1px solid #ddd;padding-bottom:4px}h3{font-size:13px;margin:14px 0 6px}
table{width:100%;border-collapse:collapse;margin:6px 0}th,td{border:1px solid #ddd;padding:5px 7px;text-align:left}th{background:#f4f4f4}
.muted{color:#777}.foot{margin-top:24px;font-size:11px;color:#777}
</style></head><body>
<h1>Báo cáo sức khỏe của bé ${escapeHtml(baby.name)}</h1>
<p class="muted">${[baby.ageLabel && `Tuổi: ${baby.ageLabel}`, baby.birthDate && `Ngày sinh: ${baby.birthDate}`, baby.gender && `Giới tính: ${baby.gender}`].filter(Boolean).map(escapeHtml).join(' · ')}<br>Ngày lập: ${escapeHtml(dayKey(d.generatedAt))}</p>
<h2>1. Tăng trưởng (chuẩn WHO)</h2>${growthHtml}
<h2>2. Tiêm chủng</h2>${vaccineHtml}
<h2>3. Giấc ngủ 30 ngày gần nhất</h2>${sleepHtml}
<p class="foot">Báo cáo được tạo tự động từ dữ liệu mẹ nhập trong ứng dụng Nhà Mẹ Bé, chỉ mang tính tham khảo và không thay thế chẩn đoán của bác sĩ.</p>
</body></html>`;
}
