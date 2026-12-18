import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, type } from '../../constants/theme';
import { useBabyProfile } from '../baby-profile/BabyProfileContext';
import TaskRow, { showTaskMenu } from './components/TaskRow';
import CompleteSheet from './CompleteSheet';
import DatePickerModal from './DatePickerModal';
import {
  addDays,
  DOW_SHORT,
  fmt,
  lateText,
  nowHHmm,
  Occ,
  occurrencesOn,
  overdueOccurrences,
  sameDay,
  shortDateVN,
  startOfDay,
  taskStore,
  useTasks,
  useTaskSync,
  weekStats,
} from './taskData';
import { Card, P, PrimaryButton, ProgressBar, RED_BG, u } from './TasksUI';

type Props = { onNavigate?: (key: string) => void };

export default function TodayTasksScreen({ onNavigate }: Props) {
  const st = useTasks();
  useTaskSync();
  const { profile } = useBabyProfile();
  const today = startOfDay(new Date());
  const [sel, setSel] = useState(today);
  const [pick, setPick] = useState(false);
  const [completing, setCompleting] = useState<Occ>();

  const isToday = sameDay(sel, today);
  const occs = occurrencesOn(st, sel);
  const overdue = isToday ? overdueOccurrences(st) : [];
  const overdueKeys = new Set(overdue.map((o) => o.key));
  const list = occs.filter((o) => !overdueKeys.has(o.key));
  const total = occs.length;
  const done = occs.filter((o) => o.done).length;
  const left = total - done;
  const pct = total ? Math.round((done / total) * 100) : 0;

  let upcoming = 0;
  for (let i = 0; i < 7; i++) upcoming += occurrencesOn(st, addDays(today, i)).filter((o) => !o.done).length;
  const week = weekStats(st);

  const toggle = (o: Occ) => (o.done ? taskStore.uncomplete(o.key) : taskStore.complete(o.key, { time: nowHHmm() }));
  const go = (k: string) => () => onNavigate?.(k);

  return (
    <SafeAreaView style={u.safe}>
      <View style={[u.between, s.top]}>
        <View>
          <Text style={[type.caption, { color: P.text2, letterSpacing: 1.2, fontSize: 10 }]}>NHÀ MẸ BÉ</Text>
          <Text style={[type.h1, { fontSize: 22 }]}>Nhiệm Vụ</Text>
        </View>
        <View style={[u.row, { gap: 10 }]}>
          <View style={s.baby}>
            <Ionicons name="happy-outline" size={16} color={colors.icon} />
            <Text style={[type.label, { color: colors.text, fontSize: 12 }]}>{profile?.nickname ?? 'Bé'}</Text>
            <Ionicons name="chevron-down" size={12} color={colors.icon} />
          </View>
          <View style={u.circleBtn}>
            <Ionicons name="notifications-outline" size={18} color={colors.icon} />
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={[u.content, { paddingBottom: 100 }]} showsVerticalScrollIndicator={false}>
        {/* Ngày + dải tuần */}
        <View style={u.between}>
          <Text style={[type.h2, { fontSize: 17 }]}>
            {isToday ? 'Hôm nay - ' : ''}
            {shortDateVN(sel)}
          </Text>
          <Pressable onPress={() => setPick(true)} style={u.circleBtn}>
            <Ionicons name="calendar-outline" size={18} color={colors.icon} />
          </Pressable>
        </View>

        <View style={s.strip}>
          {[-2, -1, 0, 1, 2].map((i) => {
            const d = addDays(sel, i);
            const on = i === 0;
            const has = occurrencesOn(st, d).length > 0;
            return (
              <Pressable key={i} onPress={() => setSel(d)} style={[s.dayBox, on && s.dayOn]}>
                <Text style={[type.caption, { color: on ? '#FFFFFF' : colors.muted, fontSize: 10 }]}>{DOW_SHORT[d.getDay()]}</Text>
                <Text style={[type.h2, { fontSize: 17, color: on ? '#FFFFFF' : colors.text }]}>{d.getDate()}</Text>
                <View style={[s.dot, { backgroundColor: has ? (on ? '#FFFFFF' : P.glow) : 'transparent' }]} />
              </Pressable>
            );
          })}
        </View>

        {/* Tiến độ */}
        <Card style={{ padding: 16, gap: 10 }}>
          <View style={u.between}>
            <View style={[u.row, { gap: 6 }]}>
              <Ionicons name="heart" size={16} color="#F2879F" />
              <Text style={[type.h2, { fontSize: 16 }]}>Tiến độ {isToday ? 'hôm nay' : 'trong ngày'}</Text>
            </View>
            <View style={s.count}>
              <Text style={[type.caption, { color: P.text2 }]}>{done} / {total} xong</Text>
            </View>
          </View>
          <ProgressBar pct={pct} />
          <View style={[u.row, { gap: 6 }]}>
            <Ionicons name="sparkles-outline" size={14} color={P.text2} />
            <Text style={[type.body, { flex: 1 }]}>
              {st.loading && st.tasks.length === 0
                ? 'Đang tải nhiệm vụ...'
                : total === 0
                  ? 'Chưa có nhiệm vụ nào trong ngày này.'
                  : left === 0
                    ? 'Tuyệt vời! Mẹ đã hoàn thành hết nhiệm vụ rồi.'
                    : `Cố lên mẹ, chỉ còn ${left} nhiệm vụ nữa thôi nhé!`}
            </Text>
          </View>
        </Card>

        {st.error && (
          <Pressable onPress={() => taskStore.refresh()}>
            <Text style={[type.body, { color: colors.danger }]}>Không tải được nhiệm vụ. Chạm để thử lại.</Text>
          </Pressable>
        )}

        <View style={[u.row, { gap: 10 }]}>
          <Pressable onPress={go('upcoming')} style={s.tile}>
            <Ionicons name="calendar-number-outline" size={18} color={P.text2} />
            <View style={{ flex: 1 }}>
              <Text style={[type.label, { color: colors.text, fontSize: 13 }]}>Lịch sắp tới</Text>
              <Text style={type.body}>{upcoming} việc trong 7 ngày</Text>
            </View>
          </Pressable>
          <Pressable onPress={go('history')} style={s.tile}>
            <Ionicons name="checkmark-done-outline" size={18} color={P.text2} />
            <View style={{ flex: 1 }}>
              <Text style={[type.label, { color: colors.text, fontSize: 13 }]}>Đã hoàn thành</Text>
              <Text style={type.body}>Tuần này {week.done}/{week.total}</Text>
            </View>
          </Pressable>
        </View>

        {/* Quá giờ */}
        {overdue.length > 0 && (
          <View style={{ gap: 10 }}>
            <View style={[u.row, { gap: 6 }]}>
              <View style={s.alertDot} />
              <Text style={[type.caption, { color: colors.danger, letterSpacing: 0.6 }]}>CẦN CHÚ Ý - QUÁ GIỜ</Text>
            </View>
            {overdue.map((o) => (
              <Card key={o.key} style={s.overdue}>
                <View style={s.overdueIcon}>
                  <Ionicons name="alarm-outline" size={20} color={colors.danger} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={[type.label, { color: colors.text, fontSize: 14 }]}>{o.task.title}</Text>
                  <Text style={[type.body, { color: colors.danger }]}>
                    {o.time} · {lateText(o.lateMin)}
                  </Text>
                </View>
                <Pressable onPress={() => setCompleting(o)} style={s.recBtn}>
                  <Text style={[type.caption, { color: '#FFFFFF', fontSize: 12 }]}>Ghi nhận</Text>
                </Pressable>
              </Card>
            ))}
          </View>
        )}

        {/* Danh sách */}
        <View style={{ gap: 10 }}>
          <View style={u.between}>
            <Text style={[type.h2, { fontSize: 16 }]}>Danh sách nhiệm vụ</Text>
            <Text style={type.body}>{left} nhiệm vụ sắp đến</Text>
          </View>
          {list.length === 0 && (
            <Card style={{ padding: 24, alignItems: 'center', gap: 8 }}>
              <Ionicons name="leaf-outline" size={30} color={P.glow} />
              <Text style={[type.body, { textAlign: 'center' }]}>Chưa có nhiệm vụ. Mẹ thêm việc chăm bé để được nhắc đúng giờ nhé.</Text>
            </Card>
          )}
          {list.map((o) => (
            <TaskRow key={o.key} occ={o} onToggle={() => toggle(o)} onMore={() => showTaskMenu(o.task, onNavigate)} />
          ))}
        </View>
      </ScrollView>

      <PrimaryButton label="Thêm nhiệm vụ" icon="add" onPress={go(`createTask:${fmt(sel)}`)} style={s.fab} />

      <DatePickerModal
        visible={pick}
        value={sel}
        onClose={() => setPick(false)}
        onPick={(d) => {
          setSel(d);
          setPick(false);
        }}
      />
      <CompleteSheet visible={!!completing} occ={completing} onClose={() => setCompleting(undefined)} />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  top: { paddingHorizontal: 16, paddingVertical: 12 },
  baby: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, height: 40, borderRadius: 20, backgroundColor: colors.surface, borderWidth: 1, borderColor: P.border },
  strip: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  dayBox: { flex: 1, alignItems: 'center', gap: 2, paddingVertical: 10, borderRadius: 18, backgroundColor: colors.surface, borderWidth: 1, borderColor: P.border },
  dayOn: { backgroundColor: colors.primary, borderColor: colors.primary, shadowColor: P.glow, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.55, shadowRadius: 12, elevation: 5 },
  dot: { width: 5, height: 5, borderRadius: 3 },
  count: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 999, backgroundColor: P.pinkBg },
  tile: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 18, backgroundColor: P.pinkBg, borderWidth: 1, borderColor: P.border },
  alertDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.danger },
  overdue: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, backgroundColor: '#FFF3F1', borderColor: '#FFD5D0' },
  overdueIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: RED_BG, alignItems: 'center', justifyContent: 'center' },
  recBtn: { height: 34, paddingHorizontal: 16, borderRadius: 17, backgroundColor: P.text2, alignItems: 'center', justifyContent: 'center' },
  fab: { position: 'absolute', right: 16, bottom: 16, height: 46, paddingHorizontal: 20 },
});