import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Card, layout } from '../../../components/common';
import { colors, type } from '../../../constants/theme';
import { ReplyOf } from '../types';
import ActionChips from './ActionChips';
import SourceList from './SourceList';

/** Câu trả lời hỗ trợ tinh thần: lời động viên, chọn tâm trạng, gợi ý nhỏ */
export default function SupportCard({ reply, onAsk, onScreening }: { reply: ReplyOf<'support'>; onAsk: (q: string) => void; onScreening?: () => void }) {
  return (
    <Card style={s.card}>
      <View style={[layout.row, { gap: 6 }]}>
        <Ionicons name="heart" size={14} color={colors.icon} />
        <Text style={s.eyebrow}>Lời gợi ý từ Nhà Mẹ Bé</Text>
      </View>
      <Text style={type.input}>{reply.text}</Text>

      {!!reply.moods?.length && (
        <>
          <Text style={s.lead}>Hôm nay mẹ thấy thế nào?</Text>
          <ActionChips items={reply.moods.map((m) => ({ label: m, value: `Mẹ đang cảm thấy ${m.toLowerCase()}` }))} onPress={onAsk} />
        </>
      )}

      {!!reply.tips?.length && (
        <View style={s.tips}>
          {reply.tips.map((t) => (
            <View key={t} style={[layout.row, { gap: 8, alignItems: 'flex-start' }]}>
              <Ionicons name="checkmark-circle" size={15} color={colors.icon} style={{ marginTop: 1 }} />
              <Text style={[type.body, { flex: 1, color: colors.label }]}>{t}</Text>
            </View>
          ))}
        </View>
      )}

      <SourceList sources={reply.sources} />

      {onScreening && (
        <Pressable onPress={onScreening} style={s.btn}>
          <Text style={[type.label, { color: colors.accent }]}>Làm bài sàng lọc tâm lý</Text>
          <Ionicons name="chevron-forward" size={14} color={colors.accent} />
        </Pressable>
      )}
    </Card>
  );
}

const s = StyleSheet.create({
  card: { padding: 14, gap: 10, backgroundColor: colors.soft },
  eyebrow: { ...type.caption, color: colors.accent, textTransform: 'uppercase', letterSpacing: 0.4 },
  lead: { ...type.label, color: colors.text, fontSize: 13 },
  tips: { gap: 6, padding: 10, borderRadius: 12, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  btn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 10,
    borderRadius: 999, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface,
  },
});