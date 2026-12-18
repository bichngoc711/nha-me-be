
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Modal, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, type } from '../../constants/theme';
import { addDays, DOW_SHORT, dm, fullDateVN, occurrencesOn, sameDay, startOfDay, useTasks } from './taskData';
import { BottomBar, Card, Chip, P, PrimaryButton, u } from './TasksUI';

type Props = { visible: boolean; value: Date; onClose: () => void; onPick: (d: Date) => void };
const HEAD = [1, 2, 3, 4, 5, 6, 0];

export default function DatePickerModal({ visible, value, onClose, onPick }: Props) {
  const st = useTasks();
  const [sel, setSel] = useState(startOfDay(value));
  const [month, setMonth] = useState(new Date(value.getFullYear(), value.getMonth(), 1));
  useEffect(() => {
    if (visible) {
      setSel(startOfDay(value));
      setMonth(new Date(value.getFullYear(), value.getMonth(), 1));
    }
  }, [visible, value]);

  const today = startOfDay(new Date());
  const tomorrow = addDays(today, 1);
  let weekend = today;
  while (weekend.getDay() !== 6) weekend = addDays(weekend, 1);

  const y = month.getFullYear();
  const m = month.getMonth();
  const offset = (month.getDay() + 6) % 7;
  const count = Math.ceil((offset + new Date(y, m + 1, 0).getDate()) / 7) * 7;
  const cells = Array.from({ length: count }, (_, i) => new Date(y, m, 1 - offset + i));
  const occ = occurrencesOn(st, sel);

  const choose = (d: Date) => {
    setSel(d);
    if (d.getMonth() !== m) setMonth(new Date(d.getFullYear(), d.getMonth(), 1));
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={u.safe}>
        <View style={[u.between, { paddingHorizontal: 16, paddingVertical: 10 }]}>
          <Pressable onPress={onClose} style={u.circleBtn} hitSlop={8}>
            <Ionicons name="chevron-back" size={20} color={colors.icon} />
          </Pressable>
          <Text style={[type.h2, { fontSize: 17 }]}>Chọn ngày</Text>
          <Pressable onPress={() => onPick(sel)} style={s.done}>
            <Text style={[type.caption, { color: '#FFFFFF', fontSize: 12 }]}>Xong</Text>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={u.content} showsVerticalScrollIndicator={false}>
          <View style={{ gap: 8 }}>
            <Text style={s.label}>CHỌN NHANH</Text>
            <View style={[u.row, { gap: 8, flexWrap: 'wrap' }]}>
              <Chip label={`Hôm nay ${dm(today)}`} active={sameDay(sel, today)} onPress={() => choose(today)} />
              <Chip label={`Ngày mai ${dm(tomorrow)}`} active={sameDay(sel, tomorrow)} onPress={() => choose(tomorrow)} />
              <Chip label={`Cuối tuần ${dm(weekend)}`} active={sameDay(sel, weekend)} onPress={() => choose(weekend)} />
            </View>
          </View>

          <Card style={{ padding: 14, gap: 8 }}>
            <View style={u.between}>
              <Pressable onPress={() => setMonth(new Date(y, m - 1, 1))} style={s.nav} hitSlop={8}>
                <Ionicons name="chevron-back" size={18} color={P.text2} />
              </Pressable>
              <View style={[u.row, { gap: 6 }]}>
                <Ionicons name="calendar-outline" size={16} color={P.text2} />
                <Text style={[type.h2, { fontSize: 16 }]}>Tháng {m + 1} năm {y}</Text>
              </View>
              <Pressable onPress={() => setMonth(new Date(y, m + 1, 1))} style={s.nav} hitSlop={8}>
                <Ionicons name="chevron-forward" size={18} color={P.text2} />
              </Pressable>
            </View>

            <View style={s.week}>
              {HEAD.map((d) => (
                <Text key={d} style={[type.caption, s.cellW, { color: colors.muted, textAlign: 'center' }]}>{DOW_SHORT[d]}</Text>
              ))}
            </View>
            <View style={s.week}>
              {cells.map((d) => {
                const inMonth = d.getMonth() === m;
                const on = sameDay(d, sel);
                const has = occurrencesOn(st, d).length > 0;
                return (
                  <Pressable key={+d} onPress={() => choose(d)} style={[s.cellW, s.cell]}>
                    <View style={[s.day, on && s.dayOn, !on && sameDay(d, today) && s.dayToday]}>
                      <Text style={[type.label, { fontSize: 13, color: on ? '#FFFFFF' : inMonth ? colors.text : colors.placeholder }]}>{d.getDate()}</Text>
                    </View>
                    <View style={[s.dot, { backgroundColor: has ? P.glow : 'transparent' }]} />
                  </Pressable>
                );
              })}
            </View>

            <View style={[u.row, { gap: 16, justifyContent: 'center', marginTop: 4 }]}>
              <View style={[u.row, { gap: 6 }]}>
                <View style={[s.legend, { backgroundColor: colors.primary }]} />
                <Text style={type.body}>Ngày được chọn</Text>
              </View>
              <View style={[u.row, { gap: 6 }]}>
                <View style={[s.legend, { backgroundColor: P.glow, width: 6, height: 6 }]} />
                <Text style={type.body}>Có lịch chăm sóc</Text>
              </View>
            </View>
          </Card>

          <View style={{ gap: 8 }}>
            <Text style={s.label}>ĐÃ CHỌN</Text>
            <Card style={{ padding: 16, gap: 8, backgroundColor: '#FFF3F6' }}>
              <Text style={[type.h2, { fontSize: 17 }]}>{fullDateVN(sel)}</Text>
              <View style={[u.row, { gap: 6, alignItems: 'flex-start' }]}>
                <Ionicons name="checkmark-circle-outline" size={16} color={P.text2} style={{ marginTop: 1 }} />
                <Text style={[type.body, { flex: 1, color: colors.label }]}>
                  {occ.length ? `Có ${occ.length} nhiệm vụ đã được lên lịch trong ngày này` : 'Chưa có nhiệm vụ nào trong ngày này'}
                </Text>
              </View>
              {occ.length > 0 && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                  {occ.map((o) => (
                    <View key={o.key} style={s.chip}>
                      <Text style={[type.caption, { color: P.text2, fontSize: 11 }]}>{o.time} {o.task.title}</Text>
                    </View>
                  ))}
                </ScrollView>
              )}
            </Card>
          </View>
        </ScrollView>

        <BottomBar>
          <PrimaryButton label="Xác nhận ngày" icon="checkmark-circle-outline" onPress={() => onPick(sel)} style={{ flex: 1 }} />
        </BottomBar>
      </SafeAreaView>
    </Modal>
  );
}

const s = StyleSheet.create({
  done: { height: 32, paddingHorizontal: 16, borderRadius: 16, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  label: { ...type.caption, color: colors.muted, letterSpacing: 0.6 },
  nav: { width: 34, height: 34, borderRadius: 17, backgroundColor: P.pinkBg, alignItems: 'center', justifyContent: 'center' },
  week: { flexDirection: 'row', flexWrap: 'wrap' },
  cellW: { width: `${100 / 7}%` },
  cell: { alignItems: 'center', paddingVertical: 3 },
  day: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  dayOn: { backgroundColor: colors.primary, shadowColor: P.glow, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.6, shadowRadius: 8, elevation: 4 },
  dayToday: { borderWidth: 1.5, borderColor: P.borderStrong },
  dot: { width: 5, height: 5, borderRadius: 3, marginTop: 2 },
  legend: { width: 10, height: 10, borderRadius: 5 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: colors.surface, borderWidth: 1, borderColor: P.border },
});
