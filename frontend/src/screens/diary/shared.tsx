import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { ComponentProps, ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Circle, layout } from '../../components/common';
import { colors, shadow, type } from '../../constants/theme';

export type McName = ComponentProps<typeof MaterialCommunityIcons>['name'];
export type QuickItem = { icon: McName; label: string; sub: string; route: string };

export const IconTile = ({ icon }: { icon: McName; solid?: boolean }) => (
  <Circle bg={colors.tint}>
    <MaterialCommunityIcons name={icon} size={18} color={colors.accent} />
  </Circle>
);

export const Eyebrow = ({ children, right }: { children: string; right?: ReactNode }) => (
  <View style={[layout.between, { paddingHorizontal: 4 }]}>
    <Text style={s.eyebrow}>{children}</Text>
    {right}
  </View>
);

export const WideButton = ({ label, onPress }: { label: string; onPress?: () => void }) => (
  <Pressable onPress={onPress} style={s.wide}>
    <Text style={[type.label, { color: colors.accent, fontSize: 13 }]}>{label}</Text>
    <Ionicons name="arrow-forward" size={14} color={colors.accent} />
  </Pressable>
);

export const MedicalNotice = ({ children }: { children: string }) => (
  <View style={s.notice}>
    <Ionicons name="shield-checkmark-outline" size={18} color={colors.icon} />
    <View style={{ flex: 1, gap: 2 }}>
      <Text style={[type.label, { color: colors.text }]}>Lưu ý y tế quan trọng</Text>
      <Text style={type.body}>{children}</Text>
    </View>
  </View>
);

export const tiles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  cell: { flexBasis: '45%', flexGrow: 1, padding: 12, gap: 6 },
  quick: {
    flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 16, borderWidth: 1,
    borderColor: colors.border, backgroundColor: colors.surface, ...shadow.soft,
  },
});

const s = StyleSheet.create({
  eyebrow: { ...type.caption, color: colors.muted, textTransform: 'uppercase', letterSpacing: 0.6 },
  wide: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 12,
    borderRadius: 999, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface,
  },
  notice: {
    flexDirection: 'row', gap: 10, padding: 12, borderRadius: 16, borderWidth: 1,
    borderColor: colors.border, backgroundColor: colors.soft,
  },
});