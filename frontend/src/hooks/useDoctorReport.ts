import { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import { vaccineApi } from '../api/vaccineApi';
import { loadDay } from '../screens/diary/baby/diaryService';
import { useBabyProfile } from '../screens/baby-profile/BabyProfileContext';
import { LatestAssessment, useGrowth } from '../screens/growth/GrowthContext';
import { fmtDate, fromISO, META, Metric, monthsBetween } from '../screens/growth/growthData';
import { exportPdf } from '../services/report/exportReport';
import { buildReportHtml, ReportAssess, summarizeSleep } from '../services/report/reportHtml';
import { ageLabel } from '../utils/date';
import { readVaccineDate } from '../utils/vaccineDateTag';

const DAYS = 30;
const CHUNK = 6;

const asAssess = (m: Metric, a?: LatestAssessment): ReportAssess | undefined =>
  a
    ? {
        label: META[m].label,
        value: a.value,
        unit: META[m].unit,
        date: fmtDate(a.date),
        verdict: a.cls.label,
      }
    : undefined;

/** Thu thập tăng trưởng, tiêm chủng, giấc ngủ 30 ngày rồi xuất PDF để mẹ gửi bác sĩ. */
export function useDoctorReport() {
  const { profile } = useBabyProfile();
  const { items, summary } = useGrowth();
  const [busy, setBusy] = useState(false);

  const run = useCallback(async () => {
    const childID = (profile as any)?.id as string | undefined;
    if (!profile || !childID || busy) return;
    setBusy(true);
    try {
      const birth = profile.birthDate ? new Date(profile.birthDate) : null;
      const now = new Date();

      const days = Array.from({ length: DAYS }, (_, i) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - i));
      const acts: Awaited<ReturnType<typeof loadDay>> = [];
      for (let i = 0; i < days.length; i += CHUNK) {
        const part = await Promise.all(days.slice(i, i + CHUNK).map((d) => loadDay(childID, d).catch(() => [])));
        part.forEach((p) => acts.push(...p));
      }
      const sleepActs = acts
        .filter((a) => a.group === 'sleep')
        .map((a) => ({ at: a.at, minutes: a.minutes ?? 0, night: !!a.night }));

      const records = await vaccineApi.listByChild(childID).catch(() => []);

      const html = buildReportHtml({
        generatedAt: now,
        baby: {
          name: profile.nickname ?? 'của mẹ',
          ageLabel: ageLabel(profile.birthDate),
          birthDate: birth ? birth.toLocaleDateString('vi-VN') : undefined,
          gender: profile.gender === 'male' ? 'Bé trai' : profile.gender === 'female' ? 'Bé gái' : undefined,
        },
        growth: {
          rows: items.slice(0, 12).map((i) => ({
            date: fmtDate(i.date),
            ageMonths: birth ? Math.max(0, Math.floor(monthsBetween(birth, fromISO(i.date)))) : undefined,
            weightKg: i.weightKg,
            heightCm: i.heightCm,
          })),
          weight: asAssess('weight', summary?.weight),
          height: asAssess('height', summary?.height),
          conclusion: summary?.conclusion && { label: summary.conclusion.label, advice: summary.conclusion.advice },
        },
        vaccines: records.map((r) => {
          const tagged = readVaccineDate(r.note);
          return {
            name: r.name,
            status: r.status === 'done' ? 'Đã tiêm' : 'Chưa tiêm',
            date: r.injectionDate ? fmtDate(String(r.injectionDate).slice(0, 10)) : tagged.date,
            note: tagged.text,
          };
        }),
        sleep: summarizeSleep(sleepActs, DAYS, now),
      });
      await exportPdf(html);
    } catch (e: any) {
      Alert.alert(
        'Chưa xuất được báo cáo',
        e?.message === 'REPORT_UNAVAILABLE'
          ? 'Ứng dụng chưa cài expo-print và expo-sharing. Cài bằng: npx expo install expo-print expo-sharing'
          : e?.message === 'SHARE_UNAVAILABLE'
            ? 'Thiết bị này không hỗ trợ chia sẻ tệp.'
            : 'Có lỗi khi tạo báo cáo. Mẹ thử lại sau nhé.',
      );
    } finally {
      setBusy(false);
    }
  }, [profile, items, summary, busy]);

  return { exporting: busy, exportReport: run };
}
