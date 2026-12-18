import { buildReportHtml, escapeHtml, fmtMinutes, ReportData, summarizeSleep } from '../services/report/reportHtml';

const now = new Date(2026, 11, 5, 12);
const at = (d: number, h: number) => new Date(2026, 11, d, h).getTime();

describe('summarizeSleep', () => {
  it('gộp theo ngày, tách đêm/ngày, mới → cũ', () => {
    const out = summarizeSleep(
      [
        { at: at(4, 22), minutes: 480, night: true },
        { at: at(4, 13), minutes: 90, night: false },
        { at: at(3, 14), minutes: 60, night: false },
      ],
      30,
      now,
    );
    expect(out).toEqual([
      { day: '04/12/2026', totalMin: 570, nightMin: 480, dayMin: 90 },
      { day: '03/12/2026', totalMin: 60, nightMin: 0, dayMin: 60 },
    ]);
  });

  it('bỏ giấc ngủ ngoài 30 ngày, đang ngủ (0 phút) hoặc ở tương lai', () => {
    const out = summarizeSleep(
      [
        { at: new Date(2026, 10, 1).getTime(), minutes: 60, night: false },
        { at: at(4, 10), minutes: 0, night: false },
        { at: at(6, 10), minutes: 60, night: false },
      ],
      30,
      now,
    );
    expect(out).toHaveLength(0);
  });
});

describe('buildReportHtml', () => {
  const data: ReportData = {
    generatedAt: now,
    baby: { name: 'Bơ <b>', ageLabel: '5 tháng' },
    growth: {
      rows: [{ date: '01/12/2026', ageMonths: 5, weightKg: 7, heightCm: 65 }],
      weight: { label: 'Cân nặng', value: 7, unit: 'kg', date: '01/12/2026', verdict: 'Nhẹ cân' },
      conclusion: { label: 'Nhẹ cân', advice: 'Mẹ nên gặp bác sĩ.' },
    },
    vaccines: [{ name: 'Sởi', status: 'Đã tiêm', date: '10/09/2026' }],
    sleep: [{ day: '04/12/2026', totalMin: 600, nightMin: 480, dayMin: 120 }],
  };

  it('có đủ ba phần và số liệu WHO', () => {
    const html = buildReportHtml(data);
    expect(html).toContain('1. Tăng trưởng');
    expect(html).toContain('2. Tiêm chủng');
    expect(html).toContain('3. Giấc ngủ');
    expect(html).toContain('Nhẹ cân');
    expect(html).toContain('Đánh giá WHO');
    expect(html).not.toContain('Z-score');
    expect(html).not.toContain('Percentile');
    expect(html).not.toContain('-2.4');
    expect(html).not.toContain('dưới P1');
    expect(html).toContain('10 giờ');
  });

  it('escape HTML trong tên và ghi chú', () => {
    const html = buildReportHtml(data);
    expect(html).toContain('Bơ &lt;b&gt;');
    expect(html).not.toContain('Bơ <b>');
    expect(escapeHtml('a&"b')).toBe('a&amp;&quot;b');
  });

  it('thiếu dữ liệu thì hiện thông báo thay vì bảng rỗng', () => {
    const html = buildReportHtml({ ...data, growth: { rows: [] }, vaccines: [], sleep: [] });
    expect(html).toContain('Chưa có số đo');
    expect(html).toContain('Chưa có bản ghi tiêm chủng');
    expect(html).toContain('Chưa có ghi nhận giấc ngủ');
  });

  it('định dạng phút', () => {
    expect(fmtMinutes(90)).toBe('1 giờ 30 phút');
    expect(fmtMinutes(45)).toBe('45 phút');
  });
});
