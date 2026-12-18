import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';
import { colors, type } from '../../constants/theme';
import { useDoctorReport } from '../../hooks/useDoctorReport';
import { useBabyProfile } from '../baby-profile/BabyProfileContext';
import { useGrowth } from './GrowthContext';
import { assess, fmtDate, fmtNum, fromISO, META, Metric, monthsBetween } from './growthData';
import { Btn, Card, g, Screen, StatusPill, Title } from './GrowthUI';
import { fmtPercentile, fmtZ, Tone, toneColors } from './whoZScore';

type Props = { onBack?: () => void; onAdd?: () => void };

const ALL: Metric[] = ['weight', 'height'];

export default function OverviewScreen({ onBack, onAdd }: Props) {
  const { profile } = useBabyProfile();
  const { items, refAt, bandAt, summary } = useGrowth();
  const { exporting, exportReport } = useDoctorReport();
  const birth = profile?.birthDate ? new Date(profile.birthDate) : null;

  const rows = ALL.map((m) => {
    const key = META[m].key;
    const list = items.filter((i) => typeof i[key] === 'number');
    const cur = list[0];
    const old = list[1];
    const curVal = cur ? (cur[key] as number) : undefined;
    const oldVal = old ? (old[key] as number) : undefined;
    const mo = cur && birth ? monthsBetween(birth, fromISO(cur.date)) : undefined;
    const za = summary?.[m];
    const fb =
      !za && curVal !== undefined && mo !== undefined ? assess(m, curVal, refAt(m, mo), bandAt(m, mo)) : undefined;
    const verdict = za
      ? { label: za.cls.label, tone: za.cls.tone as Tone }
      : fb
        ? { label: fb.label, tone: (fb.ok ? 'ok' : 'warn') as Tone }
        : undefined;
    return { m, cur, curVal, oldVal, za, verdict };
  });

  const conclusion = summary?.conclusion;
  const cc = conclusion ? toneColors(colors, conclusion.tone) : null;

  return (
    <Screen
      title="Tổng Quan Tăng Trưởng"
      onBack={onBack}
      footer={<Btn label="Ghi nhận số đo mới" icon="add" onPress={onAdd} />}
    >
      {conclusion && cc ? (
        <Card>
          <Title right={<StatusPill label={conclusion.label} ok={conclusion.tone === 'ok'} />}>
            Kết luận theo chuẩn WHO
          </Title>
          <Text style={type.body}>{conclusion.advice}</Text>
          {conclusion.seeDoctor && (
            <View style={[g.row, { gap: 8, padding: 10, borderRadius: 12, backgroundColor: cc.bg }]}>
              <Ionicons name="medkit-outline" size={18} color={cc.fg} />
              <Text style={[type.label, { flex: 1, color: cc.fg }]}>Nên gặp bác sĩ nhi khoa để được đánh giá</Text>
            </View>
          )}
        </Card>
      ) : (
        !birth &&
        items.length > 0 && (
          <Card>
            <View style={[g.row, { gap: 8 }]}>
              <Ionicons name="information-circle-outline" size={18} color={colors.accent} />
              <Text style={[type.body, { flex: 1 }]}>
                Thêm ngày sinh của bé trong hồ sơ để app tính z-score và percentile theo chuẩn WHO.
              </Text>
            </View>
          </Card>
        )
      )}

      {rows.map((r) => (
        <Card key={r.m}>
          <View style={g.between}>
            <Text style={type.body}>Chỉ số</Text>
            {r.cur && <Text style={[type.body, { fontSize: 11 }]}>{fmtDate(r.cur.date)}</Text>}
          </View>
          <Text style={type.h2}>{META[r.m].label}</Text>
          <View style={[g.row, { justifyContent: 'space-between' }]}>
            <Text style={g.bigNum}>
              {r.curVal !== undefined ? fmtNum(r.curVal) : '—'} <Text style={type.h2}>{META[r.m].unit}</Text>
            </Text>
            {r.verdict && <StatusPill label={r.verdict.label} ok={r.verdict.tone === 'ok'} />}
          </View>

          {r.za && (
            <>
              <View style={[g.row, { gap: 8 }]}>
                <View style={[g.box, { flex: 1 }]}>
                  <Text style={type.body}>Z-score</Text>
                  <Text style={[type.label, { fontSize: 15 }]}>{fmtZ(r.za.z)}</Text>
                </View>
                <View style={[g.box, { flex: 1 }]}>
                  <Text style={type.body}>Percentile</Text>
                  <Text style={[type.label, { fontSize: 15 }]}>{fmtPercentile(r.za.percentile)}</Text>
                </View>
                <View style={[g.box, { flex: 1 }]}>
                  <Text style={type.body}>Trung vị WHO</Text>
                  <Text style={[type.label, { fontSize: 15 }]}>
                    {r.za.median ? `${fmtNum(r.za.median)} ${META[r.m].unit}` : '—'}
                  </Text>
                </View>
              </View>
              {r.za.trend && (
                <View style={[g.row, { gap: 6 }]}>
                  <Ionicons
                    name={r.za.trend.dz <= -1 ? 'trending-down' : r.za.trend.dz >= 1 ? 'trending-up' : 'remove-outline'}
                    size={16}
                    color={toneColors(colors, r.za.trend.tone).fg}
                  />
                  <Text style={[type.body, { flex: 1 }]}>{r.za.trend.label}</Text>
                </View>
              )}
            </>
          )}
        </Card>
      ))}

      <Card>
        <Title>Thay đổi theo thời gian</Title>
        <View style={[g.row, { paddingBottom: 6 }]}>
          {['Chỉ số', 'Lần trước', 'Lần này', 'Thay đổi'].map((h, i) => (
            <Text key={h} style={[type.body, { flex: i === 0 ? 1.2 : 1, fontSize: 11 }]}>
              {h}
            </Text>
          ))}
        </View>
        {rows.map((r) => {
          const d = r.curVal !== undefined && r.oldVal !== undefined ? r.curVal - r.oldVal : undefined;
          return (
            <View
              key={r.m}
              style={[g.row, { paddingVertical: 8, borderTopWidth: 1, borderTopColor: colors.border }]}
            >
              <Text style={[type.label, { flex: 1.2, color: colors.text }]}>{META[r.m].label}</Text>
              <Text style={[type.body, { flex: 1 }]}>{r.oldVal !== undefined ? fmtNum(r.oldVal) : '—'}</Text>
              <Text style={[type.body, { flex: 1 }]}>{r.curVal !== undefined ? fmtNum(r.curVal) : '—'}</Text>
              <Text
                style={[
                  type.label,
                  { flex: 1, color: d === undefined ? colors.muted : d >= 0 ? colors.success : colors.danger },
                ]}
              >
                {d === undefined ? '—' : `${d > 0 ? '+' : ''}${fmtNum(d)}`}
              </Text>
            </View>
          );
        })}
      </Card>

      <Btn
        label={exporting ? 'Đang tạo báo cáo…' : 'Xuất báo cáo cho bác sĩ (PDF)'}
        icon="document-text-outline"
        kind="outline"
        onPress={exportReport}
        disabled={exporting || items.length === 0}
      />

      <Card>
        <Title>Cách đánh giá</Title>
        <Text style={type.body}>
          App tính z-score theo phương pháp LMS của WHO từ cân nặng/chiều cao, tháng tuổi và giới tính của bé, rồi quy ra
          percentile. Z-score từ −2 đến +2 là bình thường; dưới −2 là nhẹ cân (cân nặng) hoặc thấp còi (chiều cao).
        </Text>
        <Text style={[type.body, { fontSize: 11 }]}>
          Kết quả chỉ mang tính tham khảo, mẹ nên trao đổi với bác sĩ nhi khoa để được đánh giá chính xác.
        </Text>
      </Card>
    </Screen>
  );
}
