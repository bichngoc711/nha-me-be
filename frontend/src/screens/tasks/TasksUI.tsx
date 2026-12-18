
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, type } from '../../constants/theme';
import { GREEN, GREEN_BG, P } from '../vaccine/VaccineUI';

export {
  BottomBar, Card, Chip, Field, GREEN, GREEN_BG, Input, OutlineButton, P, PrimaryButton, RED_BG, SectionLabel, Toast, TopBar, u,
} from '../vaccine/VaccineUI';

export const Checkbox = ({ checked, onPress }: { checked: boolean; onPress?: () => void }) => (
  <Pressable onPress={onPress} hitSlop={8} style={[cb.box, checked && cb.on]}>
    {checked && <Ionicons name="checkmark" size={15} color="#FFFFFF" />}
  </Pressable>
);

type Tone = 'pink' | 'green' | 'amber';
const TONES: Record<Tone, { bg: string; fg: string }> = {
  pink: { bg: P.pinkBg, fg: P.text2 },
  green: { bg: GREEN_BG, fg: GREEN },
  amber: { bg: '#FFF3D9', fg: '#9A6700' },
};
export const TagPill = ({ label, tone = 'pink' }: { label: string; tone?: Tone }) => (
  <View style={{ alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999, backgroundColor: TONES[tone].bg }}>
    <Text style={{ fontFamily: type.caption.fontFamily, fontWeight: '700', fontSize: 10, lineHeight: 14, color: TONES[tone].fg }}>{label}</Text>
  </View>
);

export const ProgressBar = ({ pct }: { pct: number }) => (
  <View style={{ height: 8, borderRadius: 4, backgroundColor: P.track, overflow: 'hidden' }}>
    <View style={{ width: `${Math.min(100, Math.max(0, pct))}%`, height: '100%', borderRadius: 4, backgroundColor: colors.primary }} />
  </View>
);

const cb = StyleSheet.create({
  box: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: P.borderStrong, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  on: { backgroundColor: colors.primary, borderColor: colors.primary },
});
