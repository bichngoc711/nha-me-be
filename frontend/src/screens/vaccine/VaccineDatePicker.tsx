import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Modal, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, type } from '../../constants/theme';
import { normVnDate, parseVnDate } from '../../utils/vaccineDateTag';
import { BottomBar, Card, Chip, P, PrimaryButton, u } from './VaccineUI';

const HEAD = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const p2 = (n: number) => String(n).padStart(2, '0');
const fmt = (d: Date) => `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()}`;
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const same = (a: Date, b: Date) => fmt(a) === fmt(b);

type PickerProps = { visible: boolean; value: Date; onClose: () => void; onPick: (d: Date) => void };

/** Lịch chọn ngày (không cần gõ tay dd/mm/yyyy). */
export function VaccineDatePicker({ visible, value, onClose, onPick }: PickerProps) {
  const [sel, setSel] = useState(startOfDay(value));
  const [month, setMonth] = useState(new Date(value.getFullYear(), value.getMonth(), 1));

  useEffect(() => {
    if (visible) {
      setSel(startOfDay(value));
      setMonth(new Date(value.getFullYear(), value.getMonth(), 1));
    }
  }, [visible, value]);

  const today = startOfDay(new Date());
  const y = month.getFullYear();
  const m = month.getMonth();
  const offset = (month.getDay() + 6) % 7;
  const count = Math.ceil((offset + new Date(y, m + 1, 0).getDate()) / 7) * 7;
  const cells = Array.from({ length: count }, (_, i) => new Date(y, m, 1 - offset + i));

  const choose = (d: Date) => {
    setSel(d);
    if (d.getMonth() !== m) setMonth(new Date(d.getFullYear(), d.getMonth(), 1));
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={u.safe}>
        <View style={s.top}>
          <Pressable onPress={onClose} hitSlop={8} style={s.nav}>
            <Ionicons name="chevron-back" size={20} color={colors.icon} />
          </Pressable>
          <Text style={[type.h2, { fontSize: 17 }]}>Chọn ngày</Text>
          <View style={{ width: 34 }} />
        </View>

        <ScrollView contentContainerStyle={u.content} showsVerticalScrollIndicator={false}>
          <View style={[u.row, { gap: 8, flexWrap: 'wrap' }]}>
            <Chip label="Hôm nay" active={same(sel, today)} onPress={() => choose(today)} />
            <Chip label="Ngày mai" active={same(sel, addDays(today, 1))} onPress={() => choose(addDays(today, 1))} />
            <Chip label="Tuần sau" active={same(sel, addDays(today, 7))} onPress={() => choose(addDays(today, 7))} />
            <Chip label="Tháng sau" active={same(sel, addDays(today, 30))} onPress={() => choose(addDays(today, 30))} />
          </View>

          <Card style={{ padding: 14, gap: 8 }}>
            <View style={s.monthRow}>
              <Pressable onPress={() => setMonth(new Date(y, m - 1, 1))} style={s.nav} hitSlop={8}>
                <Ionicons name="chevron-back" size={18} color={P.text2} />
              </Pressable>
              <Text style={[type.h2, { fontSize: 16 }]}>Tháng {m + 1} năm {y}</Text>
              <Pressable onPress={() => setMonth(new Date(y, m + 1, 1))} style={s.nav} hitSlop={8}>
                <Ionicons name="chevron-forward" size={18} color={P.text2} />
              </Pressable>
            </View>

            <View style={s.week}>
              {HEAD.map((h) => (
                <Text key={h} style={[type.caption, s.cellW, { color: colors.muted, textAlign: 'center' }]}>{h}</Text>
              ))}
            </View>
            <View style={s.week}>
              {cells.map((d) => {
                const inMonth = d.getMonth() === m;
                const on = same(d, sel);
                return (
                  <Pressable key={+d} onPress={() => choose(d)} style={[s.cellW, s.cell]}>
                    <View style={[s.day, on && s.dayOn, !on && same(d, today) && s.dayToday]}>
                      <Text style={[type.label, { fontSize: 13, color: on ? '#FFFFFF' : inMonth ? colors.text : colors.placeholder }]}>
                        {d.getDate()}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </Card>

          <Card style={{ padding: 16, gap: 4, backgroundColor: '#FFF3F6' }}>
            <Text style={[type.body, { color: colors.muted }]}>Ngày đã chọn</Text>
            <Text style={[type.h2, { fontSize: 17 }]}>{fmt(sel)}</Text>
          </Card>
        </ScrollView>

        <BottomBar>
          <PrimaryButton label="Xác nhận ngày" icon="checkmark-circle-outline" onPress={() => onPick(sel)} style={{ flex: 1 }} />
        </BottomBar>
      </SafeAreaView>
    </Modal>
  );
}

type FieldProps = { value: string; onChange: (v: string) => void; placeholder?: string };

/** Ô chọn ngày: chạm để mở lịch, giá trị dạng dd/mm/yyyy như các màn hình khác. */
export function DateField({ value, onChange, placeholder = 'Chạm để chọn ngày' }: FieldProps) {
  const [open, setOpen] = useState(false);
  const cur = parseVnDate(value) ?? new Date();

  return (
    <>
      <Pressable onPress={() => setOpen(true)} style={[u.input, s.field]}>
        <Text style={[type.body, { color: value ? colors.text : colors.placeholder, fontSize: 15 }]}>{value || placeholder}</Text>
        <Ionicons name="calendar-outline" size={20} color={P.text2} />
      </Pressable>
      <VaccineDatePicker
        visible={open}
        value={cur}
        onClose={() => setOpen(false)}
        onPick={(d) => {
          onChange(normVnDate(fmt(d)) ?? fmt(d));
          setOpen(false);
        }}
      />
    </>
  );
}

const s = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 10 },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  field: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  nav: { width: 34, height: 34, borderRadius: 17, backgroundColor: P.pinkBg, alignItems: 'center', justifyContent: 'center' },
  week: { flexDirection: 'row', flexWrap: 'wrap' },
  cellW: { width: `${100 / 7}%` },
  cell: { alignItems: 'center', paddingVertical: 3 },
  day: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  dayOn: { backgroundColor: colors.primary },
  dayToday: { borderWidth: 1.5, borderColor: P.borderStrong },
});
