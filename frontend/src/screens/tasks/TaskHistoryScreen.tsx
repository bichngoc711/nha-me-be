
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, type } from '../../constants/theme';
import { addDays, dayLabel, isoWeek, occurrencesOn, startOfDay, taskStore, useTasks, useTaskSync, weekStats } from './taskData';
import { Card, Chip, GREEN, GREEN_BG, OutlineButton, P, ProgressBar, TagPill, TopBar, u } from './TasksUI';

type Props = { onNavigate?: (key: string) => void; onBack?: () => void };
const GOAL = 80;
const min = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
};

export default function TaskHistoryScreen({ onBack }: Props) {
  const st = useTasks();
  useTaskSync();
  const now = new Date();
  const today = startOfDay(now);
  const [range, setRange] = useState(7);
  const [filter, setFilter] = useState(false);
  const [chart, setChart] = useState(false);

  const week = weekStats(st, now);
  const need = Math.max(0, Math.ceil((GOAL / 100) * week.total) - week.done);

  const groups = Array.from({ length: range }, (_, i) => addDays(today, -i))
    .map((d) => ({ date: d, items: occurrencesOn(st, d).filter((o) => o.done).sort((a, b) => min(b.done!.time) - min(a.done!.time)) }))
    .filter((g) => g.items.length);

  const bars = Array.from({ length: 7 }, (_, k) => {
    const d = addDays(today, k - 6);
    const o = occurrencesOn(st, d);
    return { d, pct: o.length ? Math.round((o.filter((x) => x.done).length / o.length) * 100) : 0 };
  });

  return (
    <SafeAreaView style={u.safe}>
      <TopBar title="Lịch Sử Hoàn Thành" onBack={onBack} />
      <ScrollView contentContainerStyle={[u.content, { paddingBottom: 32 }]} showsVerticalScrollIndicator={false}>
        <View style={u.between}>
          <View style={[u.row, { gap: 8 }]}>
            <Ionicons name="calendar-outline" size={16} color={P.text2} />
            <Text style={[type.label, { color: colors.text }]}>
              Tháng {now.getMonth() + 1}, {now.getFullYear()}
            </Text>
            <TagPill label={`Tuần ${isoWeek(now)}`} />
          </View>
          <Pressable onPress={() => setFilter(!filter)} style={[s.filter, filter && { backgroundColor: P.pinkBg, borderColor: colors.primary }]}>
            <Ionicons name="options-outline" size={15} color={P.text2} />
            <Text style={[type.label, { color: P.text2, fontSize: 12 }]}>Lọc</Text>
          </Pressable>
        </View>

        {st.error && (
          <Pressable onPress={() => taskStore.refresh()}>
            <Text style={[type.body, { color: colors.danger }]}>Không tải được dữ liệu. Chạm để thử lại.</Text>
          </Pressable>
        )}

        {filter && (
          <View style={[u.row, { gap: 8 }]}>
            {[7, 14, 30].map((n) => (
              <Chip key={n} label={`${n} ngày`} active={range === n} onPress={() => setRange(n)} />
            ))}
          </View>
        )}

        <Card style={{ padding: 18, gap: 12 }}>
          <View style={u.between}>
            <Text style={type.body}>Tuần này</Text>
            <View style={[s.pct, week.pct >= GOAL && { backgroundColor: GREEN_BG }]}>
              <Text style={[type.caption, { color: week.pct >= GOAL ? GREEN : P.text2 }]}>Tỉ lệ hoàn thành {week.pct}%</Text>
            </View>
          </View>
          <View style={[u.row, { alignItems: 'flex-end', gap: 6 }]}>
            <Text style={[type.h1, { fontSize: 40, lineHeight: 46, color: P.text2 }]}>{week.done}</Text>
            <Text style={[type.h2, { fontSize: 18, color: colors.muted, marginBottom: 6 }]}>/{week.total}</Text>
            <Text style={[type.body, { marginBottom: 8 }]}>nhiệm vụ hoàn thành</Text>
          </View>
          <View style={[u.row, { gap: 6 }]}>
            <Ionicons name="heart" size={14} color="#F2879F" />
            <Text style={[type.body, { flex: 1, color: colors.label }]}>{week.pct >= GOAL ? 'Mẹ đã chăm bé thật chu đáo!' : 'Mẹ cố gắng thêm chút nữa nhé, bé đang cần mẹ!'}</Text>
          </View>
          <ProgressBar pct={week.pct} />
          <View style={u.between}>
            <Text style={type.body}>{week.pct >= GOAL ? 'Đã đạt mục tiêu tuần' : `Mục tiêu tuần ${GOAL}%`}</Text>
            <Text style={[type.caption, { color: P.text2 }]}>{week.pct >= GOAL ? 'Tuyệt vời!' : `Còn ${need} việc`}</Text>
          </View>
        </Card>

        {groups.length === 0 && (
          <Card style={{ padding: 24, alignItems: 'center', gap: 8 }}>
            <Ionicons name="checkmark-done-outline" size={30} color={P.glow} />
            <Text style={[type.body, { textAlign: 'center' }]}>
              {st.loading ? 'Đang tải...' : `Chưa có nhiệm vụ nào hoàn thành trong ${range} ngày qua.`}
            </Text>
          </Card>
        )}

        {groups.map((g) => (
          <View key={g.date.getTime()} style={{ gap: 10 }}>
            <View style={u.between}>
              <Text style={[type.h2, { fontSize: 15 }]}>{dayLabel(g.date, today)}</Text>
              <TagPill label={`${g.items.length} việc xong`} tone="green" />
            </View>
            {g.items.map((o) => {
              const c = o.done!;
              const tag = c.tag ?? (min(c.time) <= min(o.task.time) + 15 ? 'Đúng giờ' : 'Hoàn tất');
              return (
                <Card key={o.key} style={{ padding: 14, gap: 8 }}>
                  <View style={[u.row, { gap: 12, alignItems: 'flex-start' }]}>
                    <View style={s.check}>
                      <Ionicons name="checkmark" size={16} color={GREEN} />
                    </View>
                    <View style={{ flex: 1, gap: 4 }}>
                      <View style={[u.between, { alignItems: 'flex-start', gap: 8 }]}>
                        <Text style={[type.label, { color: colors.text, fontSize: 14, flex: 1 }]}>{o.task.title}</Text>
                        <TagPill label={tag} />
                      </View>
                      <Text style={type.body}>Hoàn thành lúc {c.time}</Text>
                    </View>
                  </View>
                  {c.note ? (
                    <View style={s.note}>
                      <Text style={[type.body, { color: colors.label }]}>Ghi chú: {c.note}</Text>
                    </View>
                  ) : null}
                </Card>
              );
            })}
          </View>
        ))}

        {chart && (
          <Card style={{ padding: 16, gap: 10 }}>
            <Text style={[type.label, { color: colors.text }]}>Tỉ lệ hoàn thành 7 ngày qua</Text>
            <View style={s.bars}>
              {bars.map((b) => (
                <View key={b.d.getTime()} style={s.barCol}>
                  <Text style={[type.body, { fontSize: 10 }]}>{b.pct}%</Text>
                  <View style={s.barTrack}>
                    <View style={[s.barFill, { height: `${Math.max(b.pct, 4)}%`, backgroundColor: b.d.getTime() === today.getTime() ? '#F2879F' : colors.primary }]} />
                  </View>
                  <Text style={[type.body, { fontSize: 10 }]}>{['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][b.d.getDay()]}</Text>
                </View>
              ))}
            </View>
          </Card>
        )}
        <OutlineButton label={chart ? 'Ẩn biểu đồ chăm sóc' : 'Xem biểu đồ chăm sóc'} icon="stats-chart-outline" onPress={() => setChart(!chart)} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  filter: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, borderWidth: 1, borderColor: P.border, backgroundColor: colors.surface },
  pct: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 999, backgroundColor: P.pinkBg },
  check: { width: 32, height: 32, borderRadius: 16, backgroundColor: GREEN_BG, alignItems: 'center', justifyContent: 'center' },
  note: { padding: 10, borderRadius: 14, backgroundColor: P.pageBg, borderWidth: 1, borderColor: P.border },
  bars: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 8, height: 130 },
  barCol: { flex: 1, alignItems: 'center', gap: 4, height: '100%', justifyContent: 'flex-end' },
  barTrack: { width: '70%', flex: 1, borderRadius: 10, backgroundColor: P.pinkBg, justifyContent: 'flex-end', overflow: 'hidden' },
  barFill: { width: '100%', borderRadius: 10 },
});