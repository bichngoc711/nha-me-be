import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, type } from '../../../constants/theme';

/** Hàng chip bấm vào để hỏi tiếp / chọn nhanh */
export default function ActionChips({ items, onPress }: { items: { label: string; value?: string }[]; onPress: (value: string) => void }) {
  return (
    <View style={s.row}>
      {items.map((it) => (
        <Pressable key={it.label} onPress={() => onPress(it.value ?? it.label)} style={s.chip}>
          <Text style={[type.label, { fontSize: 12, color: colors.accent }]}>{it.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, borderWidth: 1,
    borderColor: colors.border, backgroundColor: colors.soft,
  },
});