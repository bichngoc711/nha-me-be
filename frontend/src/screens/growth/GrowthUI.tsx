import { Ionicons } from '@expo/vector-icons';
import { ReactNode } from 'react';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { colors, shadow, type } from '../../constants/theme';
import { META, Metric } from './growthData';
import { Tone, toneColors } from './whoZScore';

export function Screen({
  title,
  onBack,
  right,
  children,
  footer,
}: {
  title: string;
  onBack?: () => void;
  right?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <SafeAreaView style={g.safe}>
      <View style={g.topBar}>
        <Pressable onPress={onBack} hitSlop={10} style={g.circle}>
          <Ionicons name="chevron-back" size={20} color={colors.icon} />
        </Pressable>
        <Text style={[type.h2, { fontSize: 17 }]}>{title}</Text>
        <View style={{ minWidth: 40, alignItems: 'flex-end' }}>{right}</View>
      </View>
      <ScrollView
        contentContainerStyle={g.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
      {footer ? <View style={g.footer}>{footer}</View> : null}
    </SafeAreaView>
  );
}

export const Card = ({ children, style }: { children: ReactNode; style?: ViewStyle }) => (
  <View style={[g.card, style]}>{children}</View>
);

export const Btn = ({
  label,
  icon,
  onPress,
  kind = 'primary',
  disabled,
}: {
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
  onPress?: () => void;
  kind?: 'primary' | 'outline' | 'danger';
  disabled?: boolean;
}) => {
  const fg = kind === 'primary' ? colors.onPrimary : kind === 'danger' ? colors.danger : colors.accent;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        g.btn,
        kind === 'primary' && { backgroundColor: colors.primary, ...shadow.button },
        kind === 'outline' && { backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.primary },
        kind === 'danger' && { backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.dangerBg },
        (pressed || disabled) && { opacity: disabled ? 0.5 : 0.85 },
      ]}
    >
      {icon ? <Ionicons name={icon} size={18} color={fg} /> : null}
      <Text style={[type.button, { color: fg }]}>{label}</Text>
    </Pressable>
  );
};

/** Chọn chỉ số: Cân nặng / Chiều cao */
export const MetricTabs = ({ value, onChange }: { value: Metric; onChange: (m: Metric) => void }) => {
  const list: Metric[] = ['weight', 'height'];
  return (
    <View style={g.tabs}>
      {list.map((m) => (
        <Pressable key={m} onPress={() => onChange(m)} style={[g.tab, value === m && g.tabOn]}>
          <Text style={[type.label, { color: value === m ? colors.onPrimary : colors.muted }]}>{META[m].label}</Text>
        </Pressable>
      ))}
    </View>
  );
};

export const Chip = ({ label, active, onPress }: { label: string; active?: boolean; onPress?: () => void }) => (
  <Pressable onPress={onPress} style={[g.chip, active && g.chipOn]}>
    <Text style={[type.label, { color: active ? colors.accent : colors.muted, fontWeight: active ? '700' : '600' }]}>
      {label}
    </Text>
  </Pressable>
);

export const StatusPill = ({ label, ok, tone }: { label: string; ok: boolean; tone?: Tone }) => {
  const c = toneColors(colors, tone ?? (ok ? 'ok' : 'warn'));
  return (
    <View style={[g.pill, { backgroundColor: c.bg }]}>
      <Text style={[g.pillText, { color: c.fg }]}>{label}</Text>
    </View>
  );
};

export const Title = ({ children, right }: { children: ReactNode; right?: ReactNode }) => (
  <View style={g.between}>
    <Text style={[type.h2, { fontSize: 15 }]}>{children}</Text>
    {right}
  </View>
);

export const LinkText = ({ label, onPress }: { label: string; onPress?: () => void }) => (
  <Pressable onPress={onPress} hitSlop={8}>
    <Text style={[type.label, { color: colors.accent }]}>{label}</Text>
  </Pressable>
);

export const g = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  content: { padding: 16, paddingBottom: 28, gap: 14 },
  footer: {
    padding: 16,
    gap: 10,
    backgroundColor: colors.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: colors.border,
    ...shadow.card,
  },
  circle: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.soft,
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  card: {
    backgroundColor: colors.card,
    borderRadius: 24,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.card,
  },
  btn: {
    height: 52,
    borderRadius: 26,
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabs: { flexDirection: 'row', backgroundColor: colors.soft, borderRadius: 999, padding: 4 },
  tab: { flex: 1, height: 38, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  tabOn: { backgroundColor: colors.primary },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipOn: { backgroundColor: colors.soft, borderColor: colors.primary },
  pill: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999 },
  pillText: { fontFamily: type.caption.fontFamily, fontWeight: '700', fontSize: 10, lineHeight: 14 },
  box: {
    padding: 12,
    borderRadius: 14,
    backgroundColor: colors.soft,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 2,
  },
  bigNum: { fontFamily: type.h1.fontFamily, fontSize: 30, lineHeight: 36, fontWeight: '700', color: colors.text },
  empty: { alignItems: 'center', gap: 6, paddingVertical: 20 },
});