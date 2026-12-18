import { Ionicons } from '@expo/vector-icons';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { layout } from '../../../components/common';
import { colors, type } from '../../../constants/theme';
import { Source } from '../types';

/** Nguồn trích dẫn của câu trả lời (RAG). Có url thì bấm để mở. */
export default function SourceList({ sources }: { sources?: Source[] }) {
  if (!sources?.length) return null;
  return (
    <View style={s.box}>
      <View style={[layout.row, { gap: 6 }]}>
        <Ionicons name="document-text-outline" size={13} color={colors.icon} />
        <Text style={s.head}>Nguồn tham khảo</Text>
      </View>
      {sources.map((src, i) => {
        const label = `[${i + 1}] ${src.org} - ${src.title}${src.year ? ` (${src.year})` : ''}`;
        return src.url ? (
          <Pressable
            key={label}
            accessibilityRole="link"
            onPress={() => Linking.openURL(src.url as string).catch(() => {})}
          >
            <Text style={[s.item, { color: colors.accent, textDecorationLine: 'underline' }]}>{label}</Text>
          </Pressable>
        ) : (
          <Text key={label} style={s.item}>{label}</Text>
        );
      })}
      <Text style={s.note}>Thông tin chỉ để tham khảo, không thay thế tư vấn của bác sĩ.</Text>
    </View>
  );
}

const s = StyleSheet.create({
  box: { gap: 4, padding: 10, borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  head: { ...type.caption, color: colors.accent, textTransform: 'uppercase', letterSpacing: 0.4 },
  item: { ...type.body, fontSize: 12 },
  note: { ...type.body, fontSize: 11, fontStyle: 'italic' },
});
