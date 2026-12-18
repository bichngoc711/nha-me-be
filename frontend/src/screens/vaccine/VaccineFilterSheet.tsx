import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, type } from '../../constants/theme';
import { DEFAULT_FILTERS, Filters, HAS_DATE, RangeKey, STATUS_LABEL, VaccineStatus } from './VaccineData';
import { Chip, OutlineButton, P, PrimaryButton, u } from './VaccineUI';

type Props = { visible: boolean; value: Filters; onClose: () => void; onApply: (f: Filters) => void };

const STATUSES: VaccineStatus[] = ['upcoming', 'done', 'overdue'];
const RANGES: { key: RangeKey; label: string }[] = [
  { key: 'all', label: 'Tất cả' },
  { key: 'month', label: 'Tháng này' },
  { key: '3m', label: '3 tháng tới' },
  { key: 'custom', label: 'Tùy chọn' },
];

const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

const CheckRow = ({ label, checked, onPress }: { label: string; checked: boolean; onPress: () => void }) => (
  <Pressable onPress={onPress} style={[u.between, { paddingVertical: 10 }]}>
    <Text style={[type.label, { color: colors.text }]}>{label}</Text>
    <View style={[s.box, checked && s.boxOn]}>{checked && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}</View>
  </Pressable>
);

export default function VaccineFilterSheet({ visible, value, onClose, onApply }: Props) {
  const [f, setF] = useState<Filters>(value);
  useEffect(() => {
    if (visible) setF(value);
  }, [visible, value]);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={s.backdrop} onPress={onClose} />
      <View style={s.sheet}>
        <View style={s.handle} />
        <View style={[u.between, { marginBottom: 8 }]}>
          <Text style={[type.h2, { fontSize: 17 }]}>Lọc lịch tiêm</Text>
          <Pressable onPress={onClose} hitSlop={10}>
            <Ionicons name="close" size={22} color={colors.icon} />
          </Pressable>
        </View>

        <Text style={s.group}>Trạng thái mũi tiêm</Text>
        {STATUSES.map((st) => (
          <CheckRow key={st} label={STATUS_LABEL[st]} checked={f.status.includes(st)} onPress={() => setF({ ...f, status: toggle(f.status, st) })} />
        ))}

        {/* Lọc theo thời gian chỉ dùng được khi backend có ngày tiêm */}
        {HAS_DATE && (
          <>
            <Text style={s.group}>Khoảng thời gian</Text>
            <View style={[u.row, { gap: 8, flexWrap: 'wrap' }]}>
              {RANGES.map((r) => (
                <Chip key={r.key} label={r.label} active={f.range === r.key} onPress={() => setF({ ...f, range: r.key })} />
              ))}
            </View>
            {f.range === 'custom' && (
              <View style={[u.row, { gap: 10, marginTop: 10 }]}>
                <View style={{ flex: 1 }}>
                  <Text style={s.mini}>Từ ngày</Text>
                  <TextInput value={f.from} onChangeText={(t) => setF({ ...f, from: t })} placeholder="dd/mm/yyyy" placeholderTextColor={colors.muted} style={s.input} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.mini}>Đến ngày</Text>
                  <TextInput value={f.to} onChangeText={(t) => setF({ ...f, to: t })} placeholder="dd/mm/yyyy" placeholderTextColor={colors.muted} style={s.input} />
                </View>
              </View>
            )}
          </>
        )}

        <View style={[u.row, { gap: 10, marginTop: 20 }]}>
          <OutlineButton label="Đặt lại" onPress={() => setF(DEFAULT_FILTERS)} style={{ flex: 1 }} />
          <PrimaryButton label="Áp dụng bộ lọc" onPress={() => onApply(f)} style={{ flex: 1.6 }} />
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)' },
  sheet: { backgroundColor: colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 32 },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: P.border, marginBottom: 12 },
  group: { ...type.label, color: P.text2, fontWeight: '700', marginTop: 12, marginBottom: 4 },
  box: { width: 22, height: 22, borderRadius: 6, borderWidth: 1.5, borderColor: P.border, alignItems: 'center', justifyContent: 'center' },
  boxOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  mini: { ...type.caption, color: colors.muted, marginBottom: 4 },
  input: { height: 44, borderRadius: 12, borderWidth: 1, borderColor: P.border, paddingHorizontal: 12, color: colors.text, backgroundColor: P.pageBg },
});