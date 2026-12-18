import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Card, Circle } from '../../../components/common';
import { colors, type } from '../../../constants/theme';

/** Trạng thái "Chưa thể trả lời lúc này" */
export default function ErrorCard({ reason, onRetry, onOther }: { reason: string; onRetry: () => void; onOther: () => void }) {
  return (
    <Card style={s.card}>
      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
        <Circle bg={colors.tint}>
          <Ionicons name="cloud-offline-outline" size={18} color={colors.icon} />
        </Circle>
        <Text style={[type.h2, { fontSize: 15, flex: 1 }]}>Chưa thể trả lời lúc này</Text>
      </View>
      <Text style={type.body}>{reason}</Text>

      <Pressable onPress={onRetry} style={s.retry}>
        <Ionicons name="refresh" size={16} color={colors.onPrimary} />
        <Text style={type.button}>Thử lại</Text>
      </Pressable>
      <Pressable onPress={onOther} style={s.other}>
        <Text style={[type.label, { color: colors.accent }]}>Hỏi câu khác</Text>
      </Pressable>
    </Card>
  );
}

const s = StyleSheet.create({
  card: { padding: 14, gap: 10 },
  retry: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 12,
    borderRadius: 999, backgroundColor: colors.primary,
  },
  other: {
    alignItems: 'center', paddingVertical: 10, borderRadius: 999, borderWidth: 1,
    borderColor: colors.border, backgroundColor: colors.surface,
  },
});