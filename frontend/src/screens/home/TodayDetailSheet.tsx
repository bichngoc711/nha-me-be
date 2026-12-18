import { Ionicons } from '@expo/vector-icons';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { IconBubble } from '../../components/ui';
import { colors, radius, type } from '../../constants/theme';
import { fmtDuration } from '../../utils/date';
import { useBabyDay } from '../diary/baby/useBabyDay';

export type TodayGroup = 'feed' | 'sleep' | 'diaper';

type Props = {
  group: TodayGroup;
  childId: string;
  onClose: () => void;
  onOpenAll?: () => void; 
};

const META: Record<TodayGroup, { emoji: string; title: string; empty: string }> = {
  feed: { emoji: '🍼', title: 'Cữ bú hôm nay', empty: 'Hôm nay chưa có cữ bú nào.' },
  sleep: { emoji: '🌙', title: 'Giấc ngủ hôm nay', empty: 'Hôm nay chưa có giấc ngủ nào.' },
  diaper: { emoji: '💧', title: 'Thay tã hôm nay', empty: 'Hôm nay chưa có lần thay tã nào.' },
};

export default function TodayDetailSheet({ group, childId, onClose, onOpenAll }: Props) {
  const { activities, summary: sm, loading, error, reload } = useBabyDay(childId);
  const meta = META[group];
  const items = activities.filter((a) => a.group === group);

  const line =
    group === 'feed'
      ? `${sm.feedCount} cữ • ${sm.feedMl} ml`
      : group === 'sleep'
        ? `${sm.sleepCount} giấc • ${sm.sleepMin > 0 ? fmtDuration(sm.sleepMin) : '0 phút'}`
        : `${sm.diaperCount} lần • ${sm.wet} ướt, ${sm.dirty} bẩn`;

  return (
    <Modal transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={s.backdrop} onPress={onClose} />
      <View style={s.sheet}>
        <View style={s.handle} />

        <View style={s.header}>
          <IconBubble emoji={meta.emoji} size={44} bg={colors.soft} />
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={[type.h2, { fontSize: 16 }]}>{meta.title}</Text>
            <Text style={type.body}>{loading && items.length === 0 ? 'Đang tải...' : line}</Text>
          </View>
          <Pressable onPress={onClose} hitSlop={10} style={s.close}>
            <Ionicons name="close" size={20} color={colors.muted} />
          </Pressable>
        </View>

        <ScrollView style={{ flexGrow: 0 }} contentContainerStyle={s.list} showsVerticalScrollIndicator={false}>
          {error && items.length === 0 ? (
            <Pressable onPress={reload} style={s.empty}>
              <Text style={[type.body, { textAlign: 'center' }]}>{error}</Text>
              <Text style={[type.label, { color: colors.accent }]}>Chạm để thử lại</Text>
            </Pressable>
          ) : items.length === 0 ? (
            <View style={s.empty}>
              <Text style={[type.body, { textAlign: 'center' }]}>{loading ? 'Đang tải...' : meta.empty}</Text>
            </View>
          ) : (
            items.map((a) => (
              <View key={`${a.group}-${a.id}`} style={s.item}>
                <Text style={s.time}>{a.time}</Text>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={[type.label, { color: colors.text, fontSize: 13 }]}>{a.title}</Text>
                  {!!a.note && <Text style={type.body}>{a.note}</Text>}
                </View>
              </View>
            ))
          )}
        </ScrollView>

        {onOpenAll && (
          <Pressable onPress={onOpenAll} hitSlop={8} style={s.all}>
            <Text style={[type.label, { color: colors.accent, fontSize: 12 }]}>Xem toàn bộ nhật ký hôm nay</Text>
            <Ionicons name="chevron-forward" size={12} color={colors.accent} />
          </Pressable>
        )}
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)' },
  sheet: {
    maxHeight: '75%',
    backgroundColor: colors.bg,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 24,
    gap: 12,
  },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  close: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: { gap: 8 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: radius.md,
    backgroundColor: colors.soft,
  },
  time: { ...type.label, color: colors.accent, fontWeight: '700', minWidth: 44 },
  empty: { padding: 20, alignItems: 'center', gap: 8 },
  all: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingTop: 4 },
});