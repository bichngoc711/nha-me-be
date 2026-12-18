import { Ionicons } from '@expo/vector-icons';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { babyDiaryApi } from '../../../api/babyDiaryApi';
import { getErrorMessage } from '../../../api/client';
import SwipeToDelete from '../../../components/SwipeToDelete';
import { Card, layout } from '../../../components/common';
import { FormProps, FormScreen, Section } from '../../../components/form';
import { colors, type } from '../../../constants/theme';
import { fmtDuration } from '../../../utils/date';
import { useBabyProfile } from '../../baby-profile/BabyProfileContext';
import { useBabyDay } from './useBabyDay';

const dur = (m: number) => (m > 0 ? fmtDuration(m) : '0 phút');

const Cell = ({ label, value, sub }: { label: string; value: string; sub?: string }) => (
  <View style={s.cell}>
    <Text style={[type.caption, { color: colors.muted }]}>{label}</Text>
    <Text style={s.cellValue}>{value}</Text>
    {!!sub && <Text style={[type.body, { fontSize: 10 }]}>{sub}</Text>}
  </View>
);

/** Màn "Tổng kết hôm nay": onSaved dùng cho nút "Thêm hoạt động" (quay về nhật ký để ghi tiếp) */
export default function DailySummaryScreen({ onBack, onSaved }: FormProps) {
  const { profile } = useBabyProfile();
  const { activities, summary: sm, loading, error, reload } = useBabyDay(profile?.id);
  const timeline = [...activities].reverse();

  const askDelete = (a: { group: 'feed' | 'sleep' | 'diaper'; id: string | number; title: string }) =>
    Alert.alert('Xóa hoạt động?', `"${a.title}" sẽ bị xóa khỏi nhật ký của bé.`, [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: async () => {
          try {
            await babyDiaryApi.removeRecord(a.group, String(a.id));
            reload();
          } catch (e) {
            Alert.alert('Không xóa được', getErrorMessage(e));
          }
        },
      },
    ]);

  return (
    <FormScreen title="Tổng Kết Hôm Nay" onBack={onBack} save={{ label: 'Thêm hoạt động', icon: 'add', onPress: () => onSaved?.() }}>
      {!!error && (
        <Pressable onPress={reload}>
          <Card style={{ padding: 12, alignItems: 'center', gap: 4 }}>
            <Text style={type.body}>{error}</Text>
            <Text style={[type.label, { color: colors.accent }]}>Chạm để thử lại</Text>
          </Card>
        </Pressable>
      )}

      <Card style={{ padding: 14, gap: 10, backgroundColor: colors.soft }}>
        <View style={[layout.row, { gap: 8 }]}>
          <Ionicons name="heart" size={16} color={colors.icon} />
          <Text style={[type.h2, { fontSize: 15 }]}>Ngày trọn vẹn của con</Text>
        </View>
        <Text style={type.body}>
          {loading && sm.total === 0
            ? 'Đang tải...'
            : sm.total === 0
              ? 'Hôm nay mẹ chưa ghi hoạt động nào.'
              : `Mẹ đã ghi ${sm.total} hoạt động hôm nay. Mẹ đang chăm bé rất tốt!`}
        </Text>
        <View style={[layout.row, { gap: 8 }]}>
          <Cell label="Ăn / bú" value={`${sm.feedMl} ml`} />
          <Cell label="Giấc ngủ" value={dur(sm.sleepMin)} />
          <Cell label="Thay tã" value={`${sm.diaperCount} lần`} />
        </View>
      </Card>

      <Section icon="nutrition-outline" title="Ăn / bú">
        <Text style={s.cellValue}>
          {sm.feedMl} <Text style={type.body}>ml · {sm.feedCount} cữ</Text>
        </Text>
        {sm.feeds.map((a: { id: string | number; title: string; time: string }) => (
          <View key={a.id} style={[layout.between, { gap: 12 }]}>
            <Text style={[type.label, { color: colors.text, flex: 1 }]}>{a.title}</Text>
            <Text style={type.body}>{a.time}</Text>
          </View>
        ))}
      </Section>

      <Section icon="moon-outline" title="Giấc ngủ">
        <View style={[layout.row, { gap: 8 }]}>
          <Cell label="Ngủ ngày" value={dur(sm.dayMin)} sub={`${sm.dayCount} giấc`} />
          <Cell label="Ngủ đêm" value={dur(sm.nightMin)} sub={`${sm.nightCount} giấc`} />
        </View>
      </Section>

      <Section icon="water-outline" title="Thay tã">
        <View style={[layout.row, { gap: 8 }]}>
          <Cell label="Tã ướt" value={`${sm.wet} lần`} />
          <Cell label="Tã bẩn" value={`${sm.dirty} lần`} />
        </View>
      </Section>

      <Section icon="time-outline" title="Hoạt động trong ngày">
        {timeline.length === 0 ? (
          <Text style={type.body}>Chưa có hoạt động nào.</Text>
        ) : (
          timeline.map((a) => (
            <SwipeToDelete key={`${a.group}-${a.id}`} onDelete={() => askDelete(a as any)}>
              <View style={[layout.row, { gap: 10, alignItems: 'flex-start', paddingVertical: 4, backgroundColor: colors.surface }]}>
                <Text style={[type.caption, { width: 40, color: colors.muted }]}>{a.time}</Text>
                <View style={s.dot} />
                <View style={{ flex: 1, gap: 1 }}>
                  <Text style={[type.label, { color: colors.text }]}>{a.title}</Text>
                  <Text style={type.body}>{a.kind}</Text>
                </View>
              </View>
            </SwipeToDelete>
          ))
        )}
      </Section>
    </FormScreen>
  );
}

const s = StyleSheet.create({
  cell: { flex: 1, gap: 2, padding: 10, borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  cellValue: { ...type.h2, fontSize: 15, lineHeight: 22 },
  dot: { width: 8, height: 8, borderRadius: 999, backgroundColor: colors.icon, marginTop: 5 },
});