import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, type } from '../../constants/theme';
import TaskRow, { showTaskMenu } from './components/TaskRow';
import DatePickerModal from './DatePickerModal';
import { addDays, dayLabel, fmt, nowHHmm, Occ, occurrencesOn, sameDay, startOfDay, taskStore, useTasks, useTaskSync } from './taskData';
import { BottomBar, Card, Chip, P, PrimaryButton, TopBar, u } from './TasksUI';

type Props = { onNavigate?: (key: string) => void; onBack?: () => void };
type TabKey = 'all' | 'today' | 'tomorrow' | 'week';

export default function UpcomingTasksScreen({ onNavigate, onBack }: Props) {
  const st = useTasks();
  useTaskSync();
  const today = startOfDay(new Date());
  const [tab, setTab] = useState<TabKey>('all');
  const [pickOpen, setPickOpen] = useState(false);
  const [picked, setPicked] = useState<Date>();

  const days = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => {
        const d = addDays(today, i);
        return { i, date: d, occs: occurrencesOn(st, d).filter((o) => !o.done) };
      }),
    [st],
  );

  const inTab = (i: number) => (tab === 'all' ? true : tab === 'today' ? i === 0 : tab === 'tomorrow' ? i === 1 : i < 7);
  const groups = picked
    ? [{ i: 0, date: picked, occs: occurrencesOn(st, picked) }].filter((g) => g.occs.length)
    : days.filter((g) => inTab(g.i) && g.occs.length);

  const count = (f: (i: number) => boolean) => days.filter((g) => f(g.i)).reduce((n, g) => n + g.occs.length, 0);
  const total = count(() => true);
  const TABS: { key: TabKey; label: string }[] = [
    { key: 'all', label: `Tất cả (${total})` },
    { key: 'today', label: `Hôm nay (${count((i) => i === 0)})` },
    { key: 'tomorrow', label: `Ngày mai (${count((i) => i === 1)})` },
    { key: 'week', label: 'Tuần này' },
  ];

  const next = days.flatMap((g) => g.occs).find((o) => !sameDay(o.date, today) || o.time >= nowHHmm());
  const toggle = (o: Occ) => (o.done ? taskStore.uncomplete(o.key) : taskStore.complete(o.key, { time: nowHHmm() }));

  return (
    <SafeAreaView style={u.safe}>
      <TopBar title="Lịch Hẹn Sắp Tới" onBack={onBack} />
      <ScrollView contentContainerStyle={[u.content, { paddingBottom: 24 }]} showsVerticalScrollIndicator={false}>
        <View style={[u.between, { gap: 12 }]}>
          <View style={{ flex: 1 }}>
            <Text style={[type.h2, { fontSize: 18 }]}>Lịch trình chăm bé</Text>
            <Text style={type.body}>{total} việc cần hoàn thành sắp tới</Text>
          </View>
          <Pressable onPress={() => setPickOpen(true)} style={u.circleBtn}>
            <Ionicons name="calendar-outline" size={18} color={colors.icon} />
          </Pressable>
        </View>

        {st.error && (
          <Pressable onPress={() => taskStore.refresh()}>
            <Text style={[type.body, { color: colors.danger }]}>Không tải được nhiệm vụ. Chạm để thử lại.</Text>
          </Pressable>
        )}

        {picked ? (
          <Pressable onPress={() => setPicked(undefined)} style={s.pickedChip}>
            <Text style={[type.caption, { color: P.text2 }]}>Ngày {fmt(picked)}</Text>
            <Ionicons name="close" size={14} color={P.text2} />
          </Pressable>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {TABS.map((t) => (
              <Chip key={t.key} label={t.label} active={tab === t.key} onPress={() => setTab(t.key)} />
            ))}
          </ScrollView>
        )}

        {next && !picked && (
          <Card style={s.tip}>
            <View style={s.tipIcon}>
              <Ionicons name="bulb-outline" size={20} color={P.text2} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[type.caption, { color: P.text2, letterSpacing: 0.6 }]}>MẸ ƠI NHỚ NHÉ</Text>
              <Text style={[type.body, { color: colors.label }]}>
                {next.task.title} lúc {next.time} {sameDay(next.date, today) ? 'hôm nay' : dayLabel(next.date).toLowerCase()} nhé mẹ!
              </Text>
            </View>
          </Card>
        )}

        {groups.length === 0 && (
          <Card style={{ padding: 24, alignItems: 'center', gap: 8 }}>
            <Ionicons name="calendar-outline" size={30} color={P.glow} />
            <Text style={[type.body, { textAlign: 'center' }]}>
              {st.loading ? 'Đang tải nhiệm vụ...' : 'Chưa có nhiệm vụ sắp tới.'}
            </Text>
          </Card>
        )}

        {groups.map((g) => (
          <View key={g.date.getTime()} style={{ gap: 10 }}>
            <View style={u.between}>
              <View style={[u.row, { gap: 8 }]}>
                <View style={s.dot} />
                <Text style={[type.h2, { fontSize: 15 }]}>{dayLabel(g.date, today)}</Text>
              </View>
              <View style={s.pill}>
                <Text style={[type.caption, { color: P.text2, fontSize: 11 }]}>{g.occs.length} việc</Text>
              </View>
            </View>
            {g.occs.map((o) => (
              <TaskRow key={o.key} occ={o} onToggle={() => toggle(o)} onMore={() => showTaskMenu(o.task, onNavigate)} />
            ))}
          </View>
        ))}

        <Pressable onPress={() => onNavigate?.('diary')} style={s.promo}>
          <View style={s.promoIcon}>
            <Ionicons name="camera-outline" size={22} color={P.text2} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[type.label, { color: colors.text }]}>Ghi lại từng khoảnh khắc</Text>
            <Text style={type.body}>Đừng quên lưu ảnh và cảm xúc của bé trong nhật ký mỗi ngày.</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={colors.muted} />
        </Pressable>
      </ScrollView>

      <BottomBar>
        <PrimaryButton label="Thêm nhiệm vụ mới" icon="add-circle-outline" onPress={() => onNavigate?.('createTask')} style={{ flex: 1 }} />
      </BottomBar>

      <DatePickerModal
        visible={pickOpen}
        value={picked ?? today}
        onClose={() => setPickOpen(false)}
        onPick={(d) => {
          setPicked(d);
          setPickOpen(false);
        }}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  pickedChip: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, backgroundColor: P.pinkBg, borderWidth: 1, borderColor: P.borderStrong },
  tip: { padding: 14, flexDirection: 'row', gap: 12, alignItems: 'center', backgroundColor: '#FFF3F6' },
  tipIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary },
  pill: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999, backgroundColor: P.pinkBg },
  promo: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 20, backgroundColor: colors.surface, borderWidth: 1, borderColor: P.border },
  promoIcon: { width: 46, height: 46, borderRadius: 23, backgroundColor: P.pinkBg, alignItems: 'center', justifyContent: 'center' },
});