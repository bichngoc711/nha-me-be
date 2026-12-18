import { Ionicons } from '@expo/vector-icons';
import { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { IconBubble } from '../../components/ui';
import { colors, radius, type } from '../../constants/theme';

export type DetailRow = { label: string; value?: string | null };

type Props = {
  emoji: string;
  title: string;
  subtitle?: string;
  rows: DetailRow[];
  onClose: () => void;
  footerLabel?: string;
  onFooter?: () => void;
  extra?: ReactNode;
};

export default function DetailSheet({ emoji, title, subtitle, rows, onClose, footerLabel, onFooter, extra }: Props) {
  const shown = rows.filter((r) => r.value != null && String(r.value).trim() !== '');
  return (
    <Modal transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={s.backdrop} onPress={onClose} />
      <View style={s.sheet}>
        <View style={s.handle} />

        <View style={s.header}>
          <IconBubble emoji={emoji} size={44} bg={colors.soft} />
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={[type.h2, { fontSize: 16 }]} numberOfLines={2}>{title}</Text>
            {!!subtitle && <Text style={type.body}>{subtitle}</Text>}
          </View>
          <Pressable onPress={onClose} hitSlop={10} style={s.close}>
            <Ionicons name="close" size={20} color={colors.muted} />
          </Pressable>
        </View>

        <ScrollView style={{ flexGrow: 0 }} contentContainerStyle={s.list} showsVerticalScrollIndicator={false}>
          {shown.map((r) => (
            <View key={r.label} style={s.item}>
              <Text style={s.label}>{r.label}</Text>
              <Text style={[type.body, { flex: 1, color: colors.text }]}>{r.value}</Text>
            </View>
          ))}
          {extra}
        </ScrollView>

        {!!onFooter && !!footerLabel && (
          <Pressable onPress={onFooter} hitSlop={8} style={s.all}>
            <Text style={[type.label, { color: colors.accent, fontSize: 12 }]}>{footerLabel}</Text>
            <Ionicons name="chevron-forward" size={12} color={colors.accent} />
          </Pressable>
        )}
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)' },
  sheet: {
    maxHeight: '75%',
    backgroundColor: colors.bg,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 24,
    gap: 12,
  },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  close: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: { gap: 8 },
  item: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 12, borderRadius: radius.md, backgroundColor: colors.soft },
  label: { ...type.label, color: colors.accent, fontWeight: '700', width: 86, fontSize: 12 },
  all: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingTop: 4 },
});
