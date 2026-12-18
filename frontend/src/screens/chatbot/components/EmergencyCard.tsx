import { Ionicons } from '@expo/vector-icons';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Card, layout } from '../../../components/common';
import { colors, type } from '../../../constants/theme';
import { ReplyOf } from '../types';

const call115 = () => Linking.openURL('tel:115');
const findNearby = (query: string) => () =>
  Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`);

/** Cảnh báo khẩn cấp: dùng màu đỏ của theme (colors.danger) để nổi bật hơn các thẻ hồng */
export default function EmergencyCard({ reply }: { reply: ReplyOf<'emergency'> }) {
  const baby = reply.audience === 'baby';
  return (
    <View style={{ gap: 8 }}>
      <View style={s.banner}>
        <Ionicons name="warning" size={14} color={colors.danger} />
        <Text style={s.bannerText}>Cảnh báo trợ giúp khẩn cấp</Text>
      </View>

      <Card style={s.card}>
        <Text style={s.eyebrow}>{baby ? 'Dấu hiệu cần xử trí y tế ngay' : 'Mẹ cần được hỗ trợ ngay'}</Text>
        <Text style={[type.h2, { fontSize: 15, lineHeight: 22 }]}>{reply.headline}</Text>
        <Text style={type.input}>{reply.body}</Text>

        <View style={s.points}>
          {reply.points.map((p) => (
            <View key={p} style={[layout.row, { gap: 8, alignItems: 'flex-start' }]}>
              <Ionicons name="alert-circle-outline" size={15} color={colors.danger} style={{ marginTop: 1 }} />
              <Text style={[type.body, { flex: 1, color: colors.label }]}>{p}</Text>
            </View>
          ))}
        </View>

        <Pressable onPress={call115} style={s.call}>
          <Ionicons name="call" size={16} color={colors.surface} />
          <Text style={[type.button, { color: colors.surface }]}>Gọi cấp cứu 115</Text>
        </Pressable>
        <Pressable onPress={findNearby(baby ? 'bệnh viện nhi' : 'bệnh viện')} style={s.find}>
          <Ionicons name="location-outline" size={16} color={colors.danger} />
          <Text style={[type.label, { color: colors.danger }]}>Tìm cơ sở y tế gần đây</Text>
        </Pressable>
      </Card>
    </View>
  );
}

const s = StyleSheet.create({
  banner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 8,
    borderRadius: 999, backgroundColor: colors.dangerBg,
  },
  bannerText: { ...type.caption, color: colors.danger, textTransform: 'uppercase', letterSpacing: 0.4 },
  card: { padding: 14, gap: 10, borderColor: colors.dangerBg },
  eyebrow: { ...type.caption, color: colors.danger, textTransform: 'uppercase', letterSpacing: 0.4 },
  points: { gap: 6, padding: 10, borderRadius: 12, backgroundColor: colors.dangerBg },
  call: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 12,
    borderRadius: 999, backgroundColor: colors.danger,
  },
  find: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10,
    borderRadius: 999, borderWidth: 1, borderColor: colors.danger, backgroundColor: colors.surface,
  },
});