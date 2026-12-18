import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Alert, Pressable, RefreshControl, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { applyVaccineRecommendations } from '../../api/extrasApi';
import { getErrorMessage } from '../../api/client';
import { colors, type } from '../../constants/theme';
import { isTempId } from '../../utils/uuid';
import { useBabyProfile } from '../baby-profile/BabyProfileContext';
import { summarize, useLoadVaccines, useVaccineState, vaccineStore, VaccineStatus } from './VaccineData';
import { BabyHeader, BottomBar, Card, Chip, Disclaimer, GREEN, GREEN_BG, OutlineButton, P, Pill, PrimaryButton, RED_BG, SectionLabel, u, VaccineCard, VaccineIcon } from './VaccineUI';

type Props = { onNavigate?: (key: string) => void; onBack?: () => void };
type TabKey = 'all' | 'upcoming' | 'done' | 'overdue';
const TABS: { key: TabKey; label: string }[] = [
  { key: 'all', label: 'Tất cả' },
  { key: 'upcoming', label: 'Sắp tới' },
  { key: 'done', label: 'Đã tiêm' },
  { key: 'overdue', label: 'Trễ hạn' },
];

const Stat = ({ value, label, color, bg, onPress }: {
  value: number; label: string; color: string; bg: string; onPress?: () => void;
}) => (
  <Pressable
    onPress={onPress}
    style={({ pressed }) => [s.stat, { backgroundColor: bg }, pressed && { opacity: 0.8 }]}
  >
    <Text style={[s.statNum, { color }]}>{String(value).padStart(2, '0')}</Text>
    <Text style={s.statLabel}>{label}</Text>
  </Pressable>
);

export default function VaccineScheduleScreen({ onNavigate, onBack }: Props) {
  const { profile } = useBabyProfile();
  useLoadVaccines(profile?.id);
  const { items: vaccines, loading, error } = useVaccineState();

  const [tab, setTab] = useState<TabKey>('all');
  const sum = useMemo(() => summarize(vaccines), [vaccines]);

  const go = (key: string) => () => onNavigate?.(key);

  const [applying, setApplying] = useState(false);
  const applyPlan = () => {
    if (!profile || applying) return;
    if (isTempId(profile.id)) return Alert.alert('Chưa đồng bộ', 'Hồ sơ bé chưa đồng bộ, hãy kết nối mạng rồi thử lại.');
    Alert.alert('Tạo lịch tiêm', 'Thêm các mũi tiêm khuyến nghị của Bộ Y tế vào lịch của bé? Mũi đã có sẽ được bỏ qua.', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Tạo lịch',
        onPress: async () => {
          setApplying(true);
          try {
            await applyVaccineRecommendations(profile.id);
            await vaccineStore.reload();
          } catch (e) {
            Alert.alert('Không tạo được lịch', getErrorMessage(e));
          } finally {
            setApplying(false);
          }
        },
      },
    ]);
  };

  const nextItem = useMemo(
    () => vaccines.filter((v) => v.status === 'upcoming').sort((a, b) => a.ageOrder - b.ageOrder)[0],
    [vaccines],
  );
  const filtered = tab === 'all' ? vaccines : vaccines.filter((v) => v.status === (tab as VaccineStatus));

  return (
    <SafeAreaView style={u.safe}>
      <BabyHeader onBack={onBack} />
      <ScrollView
        contentContainerStyle={u.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={loading && vaccines.length > 0} onRefresh={() => vaccineStore.reload()} tintColor={colors.primary} />}
      >
        {/* Tiêu đề + thống kê */}
        <View style={{ gap: 12 }}>
          <View style={u.between}>
            <Text style={[type.h2, { fontSize: 18 }]}>Lịch tiêm chủng của bé</Text>
            <Pressable onPress={go('vaccineTimeline')} style={[u.row, { gap: 4 }]}>
              <Text style={[type.caption, { color: P.text2 }]}>Xem theo độ tuổi</Text>
              <Ionicons name="chevron-forward" size={12} color={P.text2} />
            </Pressable>
          </View>

          <Card style={{ padding: 16, gap: 12 }}>
            <View style={[u.row, { gap: 8 }]}>
              <Stat value={sum.upcoming} label="Sắp tới" color={P.text2} bg={P.pinkBg} onPress={go('vaccineList:upcoming')} />
              <Stat value={sum.done} label="Đã tiêm" color={GREEN} bg={GREEN_BG} onPress={go('vaccineList:done')} />
              <Stat value={sum.overdue} label="Trễ hạn" color={colors.danger} bg={RED_BG} onPress={go('vaccineList:overdue')} />
            </View>
            <View>
              <View style={[u.between, { marginBottom: 6 }]}>
                <Text style={type.body}>
                  Hoàn thành {sum.done}/{sum.total} mũi
                </Text>
                <Text style={[type.caption, { color: P.text2, fontWeight: '700' }]}>{sum.progress}%</Text>
              </View>
              <View style={s.track}>
                <View style={[s.fill, { width: `${sum.progress}%` }]} />
              </View>
            </View>
          </Card>
        </View>

        {/* Trạng thái tải / lỗi */}
        {!profile && <Text style={[type.body, { textAlign: 'center' }]}>Chưa có hồ sơ bé. Mẹ thêm bé để xem lịch tiêm chủng nhé.</Text>}
        {!!profile && loading && vaccines.length === 0 && <Text style={[type.body, { textAlign: 'center' }]}>Đang tải lịch tiêm...</Text>}
        {!!profile && !!error && (
          <Pressable onPress={() => vaccineStore.reload()} style={{ alignItems: 'center', gap: 4 }}>
            <Text style={[type.body, { textAlign: 'center' }]}>{error}</Text>
            <Text style={[type.label, { color: P.text2 }]}>Chạm để thử lại</Text>
          </Pressable>
        )}

        {!!profile && (
          <OutlineButton label={applying ? 'Đang tạo lịch...' : 'Tạo lịch tiêm theo khuyến nghị'} icon="calendar-outline" onPress={applyPlan} />
        )}

        {/* Mũi tiêm sắp tới nổi bật */}
        {nextItem && (
          <View style={{ gap: 10 }}>
            <SectionLabel label="MŨI TIÊM SẮP TỚI" />
            <Card style={{ padding: 16, gap: 10 }}>
              <View style={[u.row, { gap: 12, alignItems: 'flex-start' }]}>
                <VaccineIcon status="upcoming" size={48} />
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={[type.h2, { fontSize: 16 }]}>{nextItem.name}</Text>
                  {nextItem.purpose ? <Text style={type.body}>{nextItem.purpose}</Text> : null}
                </View>
                <Pill status="upcoming" />
              </View>
              {nextItem.date ? (
                <View style={[u.row, { gap: 6 }]}>
                  <Ionicons name="calendar-outline" size={14} color={P.text2} />
                  <Text style={[type.label, { color: P.text2 }]}>Ngày hẹn: {nextItem.date}</Text>
                </View>
              ) : nextItem.ageGroup !== 'Khác' ? (
                <View style={[u.row, { gap: 6 }]}>
                  <Ionicons name="time-outline" size={14} color={P.text2} />
                  <Text style={[type.label, { color: P.text2 }]}>Khuyến nghị: {nextItem.ageGroup}</Text>
                </View>
              ) : null}
              <PrimaryButton label="Xem chi tiết mũi tiêm" icon="eye-outline" onPress={go(`vaccineDetail:${nextItem.id}`)} style={{ height: 44, borderRadius: 22 }} />
            </Card>
          </View>
        )}

        {/* Tabs + danh sách */}
        <View style={{ gap: 10 }}>
          <View style={[u.row, { gap: 8, flexWrap: 'wrap' }]}>
            {TABS.map((t) => (
              <Chip key={t.key} label={t.label} active={tab === t.key} onPress={() => setTab(t.key)} />
            ))}
          </View>
          {filtered.length === 0 ? (
            !loading && <Text style={[type.body, { textAlign: 'center', paddingVertical: 24 }]}>Chưa có mũi tiêm nào</Text>
          ) : (
            filtered.map((v) => <VaccineCard key={v.id} item={v} onPress={go(`vaccineDetail:${v.id}`)} />)
          )}
        </View>

        <Disclaimer />
      </ScrollView>

      {/* Thanh cố định ở cuối, không bị cuộn */}
      <BottomBar>
        <PrimaryButton label="Thêm mũi tiêm mới" icon="add-circle-outline" onPress={go('addVaccine')} style={{ flex: 1 }} />
      </BottomBar>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  stat: { flex: 1, borderRadius: 16, paddingVertical: 10, alignItems: 'center' },
  statNum: { ...type.h1, fontSize: 24, lineHeight: 30 },
  statLabel: { ...type.caption, color: colors.muted },
  track: { height: 8, borderRadius: 4, backgroundColor: P.track, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4, backgroundColor: colors.primary },
});