
import { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, type } from '../../constants/theme';
import { OutlineButton, P, PrimaryButton } from './TasksUI';

type Props = { visible: boolean; value: string; onClose: () => void; onPick: (hhmm: string) => void };
const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINS = Array.from({ length: 12 }, (_, i) => i * 5);
const p2 = (n: number) => String(n).padStart(2, '0');

export default function TimePickerModal({ visible, value, onClose, onPick }: Props) {
  const [h, setH] = useState(18);
  const [m, setM] = useState(0);
  useEffect(() => {
    if (!visible) return;
    const [hh, mm] = value.split(':').map(Number);
    setH(isNaN(hh) ? 8 : hh);
    setM(isNaN(mm) ? 0 : Math.round(mm / 5) * 5 % 60);
  }, [visible, value]);

  const Cell = ({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) => (
    <Pressable onPress={onPress} style={[s.cell, on && s.cellOn]}>
      <Text style={[type.label, { color: on ? '#FFFFFF' : colors.label, fontSize: 13 }]}>{label}</Text>
    </Pressable>
  );

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={s.backdrop}>
        <View style={s.card}>
          <Text style={[type.h2, { fontSize: 17, textAlign: 'center' }]}>Chọn giờ nhắc</Text>
          <Text style={[type.h1, { fontSize: 34, lineHeight: 42, textAlign: 'center', color: P.text2 }]}>{p2(h)}:{p2(m)}</Text>

          <Text style={s.group}>Giờ</Text>
          <View style={s.grid}>{HOURS.map((x) => <Cell key={x} label={p2(x)} on={h === x} onPress={() => setH(x)} />)}</View>
          <Text style={s.group}>Phút</Text>
          <View style={s.grid}>{MINS.map((x) => <Cell key={x} label={p2(x)} on={m === x} onPress={() => setM(x)} />)}</View>

          <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
            <OutlineButton label="Hủy" onPress={onClose} style={{ flex: 1 }} />
            <PrimaryButton label="Chọn giờ" onPress={() => onPick(`${p2(h)}:${p2(m)}`)} style={{ flex: 1.4 }} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: colors.overlay, alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: { width: '100%', backgroundColor: colors.surface, borderRadius: 28, padding: 20, gap: 8, borderWidth: 1, borderColor: P.border, shadowColor: P.glow, shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.4, shadowRadius: 24, elevation: 10 },
  group: { ...type.label, color: P.text2, fontWeight: '700', marginTop: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  cell: { width: '15%', height: 36, borderRadius: 12, backgroundColor: P.pinkBg, alignItems: 'center', justifyContent: 'center' },
  cellOn: { backgroundColor: colors.primary },
});
