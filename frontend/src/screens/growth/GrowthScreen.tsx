import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { colors, type } from '../../constants/theme';
import { useBabyProfile } from '../baby-profile/BabyProfileContext';
import BabySwitcher from '../baby-profile/BabySwitcher';
import GrowthChart from './GrowthChart';
import { useGrowth } from './GrowthContext';
import { assess, fmtDate, fmtDelta, fmtNum, fromISO, META, Metric, monthsBetween } from './growthData';
import { Btn, Card, Chip, g, LinkText, MetricTabs, Screen, StatusPill, Title } from './GrowthUI';
import { fmtPercentile, fmtZ, Tone, toneColors } from './whoZScore';

type Props = {
  onBack?: () => void;
  onAdd?: () => void;
  onHistory?: () => void;
  onChart?: () => void;
  onOverview?: () => void;
  onEdit?: (id: string) => void;
};

const RANGES = [
  { label: '6 tháng', months: 6 },
  { label: '1 năm', months: 12 },
  { label: 'Tất cả', months: 0 },
];

export default function GrowthScreen({ onBack, onAdd, onHistory, onChart, onOverview, onEdit }: Props) {
  const { profile } = useBabyProfile();
  const { items, loading, error, refresh, refAt, bandAt, assessAt, summary, refStatus, refError, reloadRefs } = useGrowth();
  const [metric, setMetric] = useState<Metric>('weight');
  const [range, setRange] = useState(1);

  const meta = META[metric];
  const birth = profile?.birthDate ? new Date(profile.birthDate) : null;

  const withMetric = useMemo(() => items.filter((i) => typeof i[meta.key] === 'number'), [items, meta.key]);
  const latest = withMetric[0];
  const prev = withMetric[1];

  const inRange = useMemo(() => {
    const m = RANGES[range].months;
    if (!m) return items;
    const from = new Date();
    from.setMonth(from.getMonth() - m);
    return items.filter((i) => fromISO(i.date) >= from);
  }, [items, range]);

  const latestVal = latest ? (latest[meta.key] as number) : undefined;
  const delta = latestVal !== undefined && prev ? latestVal - (prev[meta.key] as number) : undefined;
  const ageMonths = latest && birth ? monthsBetween(birth, fromISO(latest.date)) : undefined;
  const ref = ageMonths !== undefined ? refAt(metric, ageMonths) : undefined;
  const band = ageMonths !== undefined ? bandAt(metric, ageMonths) : undefined;
  const za = latestVal !== undefined && ageMonths !== undefined ? assessAt(metric, latestVal, ageMonths) : undefined;
  const fallback = !za && latestVal !== undefined ? assess(metric, latestVal, ref, band) : undefined;
  const verdict = za
    ? { label: za.cls.label, tone: za.cls.tone as Tone }
    : fallback
      ? { label: fallback.label, tone: (fallback.ok ? 'ok' : 'warn') as Tone }
      : undefined;
  const conclusion = summary?.conclusion;
  const cc = conclusion ? toneColors(colors, conclusion.tone) : null;

  return (
    <Screen
      title="Tăng Trưởng"
      onBack={onBack}
      footer={
        <>
          <Btn label="Ghi nhận số đo mới" icon="add" onPress={onAdd} />
          <Btn label="Tổng quan tăng trưởng" kind="outline" onPress={onOverview} />
        </>
      }
    >
      <BabySwitcher />

      <MetricTabs value={metric} onChange={setMetric} />

      {!!error && (
        <Pressable onPress={refresh}>
          <Card style={{ alignItems: 'center', gap: 4 }}>
            <Text style={[type.body, { textAlign: 'center' }]}>{error}</Text>
            <Text style={[type.label, { color: colors.accent }]}>Chạm để thử lại</Text>
          </Card>
        </Pressable>
      )}

      {/* Số đo gần nhất */}
      <Card>
        {latest && latestVal !== undefined ? (
          <>
            <View style={g.between}>
              <Text style={type.body}>{meta.label} gần nhất</Text>
              {delta !== undefined && <StatusPill label={fmtDelta(delta, meta.unit)} ok={delta >= 0} />}
            </View>
            <Text style={g.bigNum}>
              {fmtNum(latestVal)} <Text style={type.h2}>{meta.unit}</Text>
            </Text>
            <View style={[g.row, { gap: 6 }]}>
              <Ionicons name="calendar-outline" size={13} color={colors.muted} />
              <Text style={type.body}>Ngày đo: {fmtDate(latest.date)}</Text>
            </View>
          </>
        ) : (
          <View style={g.empty}>
            <Ionicons name="analytics-outline" size={28} color={colors.icon} />
            <Text style={type.label}>{loading ? 'Đang tải...' : `Chưa có số đo ${meta.label.toLowerCase()}`}</Text>
            {!loading && <Text style={type.body}>Bấm "Ghi nhận số đo mới" để bắt đầu theo dõi.</Text>}
          </View>
        )}
      </Card>


      <Card>
        <Title right={<LinkText label="Xem chi tiết" onPress={onChart} />}>
          Biểu đồ {meta.label.toLowerCase()}
        </Title>
        <View style={[g.row, { gap: 8 }]}>
          {RANGES.map((r, i) => (
            <Chip key={r.label} label={r.label} active={range === i} onPress={() => setRange(i)} />
          ))}
        </View>
        {inRange.filter((i) => typeof i[meta.key] === 'number').length >= 1 ? (
          <GrowthChart metric={metric} birth={birth} records={inRange} />
        ) : (
          <Text style={[type.body, { textAlign: 'center', paddingVertical: 24 }]}>
            Chưa đủ dữ liệu để vẽ biểu đồ.
          </Text>
        )}
      </Card>

      {refStatus !== 'ok' && refStatus !== 'loading' && (
        <Card>
          <Text style={[type.label, { color: colors.warning }]}>Chưa có bảng chuẩn WHO để đánh giá</Text>
          <Text style={type.body}>
            {refStatus === 'error'
              ? `Không tải được bảng chuẩn WHO${refError ? `: ${refError}` : '.'} Kiểm tra kết nối rồi thử lại.`
              : 'Máy chủ chưa có dữ liệu chuẩn WHO cho giới tính của bé (hoặc dữ liệu sai định dạng).'}
          </Text>
          <Pressable onPress={reloadRefs} accessibilityRole="button" accessibilityLabel="Tải lại bảng chuẩn WHO">
            <Text style={[type.label, { color: colors.accent }]}>Tải lại</Text>
          </Pressable>
        </Card>
      )}

      {/* Đánh giá theo WHO */}
      {verdict && latestVal !== undefined && (
        <Card>
          <Title right={<StatusPill label={verdict.label} ok={verdict.tone === 'ok'} />}>
            Đánh giá tăng trưởng
          </Title>
          <View style={[g.row, { gap: 8 }]}>
            <View style={[g.box, { flex: 1 }]}>
              <Text style={type.body}>{meta.label} thực tế</Text>
              <Text style={[type.label, { fontSize: 15 }]}>
                {fmtNum(latestVal)} {meta.unit}
              </Text>
            </View>
            {za ? (
              <>
                <View style={[g.box, { flex: 1 }]}>
                  <Text style={type.body}>Z-score</Text>
                  <Text style={[type.label, { fontSize: 15 }]}>{fmtZ(za.z)}</Text>
                </View>
                <View style={[g.box, { flex: 1 }]}>
                  <Text style={type.body}>Percentile</Text>
                  <Text style={[type.label, { fontSize: 15 }]}>{fmtPercentile(za.percentile)}</Text>
                </View>
              </>
            ) : (
              <View style={[g.box, { flex: 1 }]}>
                <Text style={type.body}>Chuẩn tham khảo</Text>
                <Text style={[type.label, { fontSize: 15 }]}>{ref ? `${fmtNum(ref)} ${meta.unit}` : '—'}</Text>
              </View>
            )}
          </View>
          {za?.median ? (
            <Text style={type.body}>
              Trung vị WHO (P50) cùng tháng tuổi: {fmtNum(za.median)} {meta.unit}
            </Text>
          ) : null}
          {conclusion && cc && (
            <View style={{ gap: 6, padding: 10, borderRadius: 12, backgroundColor: cc.bg }}>
              <Text style={[type.label, { color: cc.fg }]}>Kết luận chung: {conclusion.label}</Text>
              <Text style={type.body}>{conclusion.advice}</Text>
              {conclusion.seeDoctor && (
                <Text style={[type.label, { color: cc.fg }]}>Nên gặp bác sĩ nhi khoa để được đánh giá.</Text>
              )}
            </View>
          )}
          <Text style={[type.body, { fontSize: 11 }]}>
            {za
              ? 'Tính theo chuẩn tăng trưởng WHO (z-score, phương pháp LMS). Kết quả chỉ mang tính tham khảo, mẹ nên hỏi bác sĩ nhi khoa khi có băn khoăn.'
              : 'So sánh sơ bộ với trung vị WHO theo tháng tuổi. Kết quả chỉ mang tính tham khảo, mẹ nên hỏi bác sĩ nhi khoa khi có băn khoăn.'}
          </Text>
        </Card>
      )}


      <Card>
        <Title right={<LinkText label="Xem tất cả" onPress={onHistory} />}>Lịch sử số đo</Title>
        {items.length === 0 ? (
          <Text style={type.body}>{loading ? 'Đang tải...' : 'Chưa có lần đo nào.'}</Text>
        ) : (
          items.slice(0, 3).map((m) => (
            <Pressable
              key={m.id}
              onPress={() => onEdit?.(m.id)}
              style={[g.box, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}
            >
              <View style={{ gap: 2 }}>
                <Text style={type.label}>{fmtDate(m.date)}</Text>
                <Text style={type.body}>
                  {[
                    m.weightKg !== undefined && `${fmtNum(m.weightKg)} kg`,
                    m.heightCm !== undefined && `${fmtNum(m.heightCm)} cm`,
                  ]
                    .filter(Boolean)
                    .join(' • ') || '—'}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={colors.accent} />
            </Pressable>
          ))
        )}
      </Card>
    </Screen>
  );
}