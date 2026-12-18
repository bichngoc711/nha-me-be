import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { ReactNode } from 'react';
import { Alert } from 'react-native';
import SwipeToDelete from '../../components/SwipeToDelete';
import { Pressable, StyleSheet, Text, TextInput, TextInputProps, View, ViewStyle } from 'react-native';
import { colors, type } from '../../constants/theme';
import BabySwitcher from '../baby-profile/BabySwitcher';
import { STATUS_LABEL, VaccineItem, VaccineStatus, vaccineStore } from './VaccineData';
export const P = {
  pageBg: '#FFFFFF', 
  pinkBg: '#FFF0F3',
  track: '#FFE3E9', 
  border: '#FFE3E9', 
  borderStrong: '#FFCAD5', 
  text2: '#CC5C78',
  onBtn: '#FFFFFF', 
  glow: '#FFB5C3', 
};

const glow = (opacity = 0.25, radius = 22, y = 8) => ({
  shadowColor: P.glow,
  shadowOffset: { width: 0, height: y },
  shadowOpacity: opacity,
  shadowRadius: radius,
  elevation: 3,
});

export const GREEN = '#2E7D5B';
export const GREEN_BG = '#E8F7EF';
export const RED_BG = '#FFE9E6';

export const statusColor = (st: VaccineStatus) =>
  st === 'overdue' ? { bg: RED_BG, fg: colors.danger } : st === 'done' ? { bg: GREEN_BG, fg: GREEN } : { bg: P.pinkBg, fg: P.text2 };

export const Card = ({ children, style }: { children: ReactNode; style?: ViewStyle | ViewStyle[] }) => (
  <View style={[u.card, style]}>{children}</View>
);

export const Pill = ({ status, label }: { status: VaccineStatus; label?: string }) => {
  const c = statusColor(status);
  return (
    <View style={[u.pill, { backgroundColor: c.bg }]}>
      <Text style={[u.pillText, { color: c.fg }]}>{label ?? STATUS_LABEL[status]}</Text>
    </View>
  );
};

export const SectionLabel = ({ label }: { label: string }) => (
  <View style={u.sectionLabel}>
    <Text style={u.sectionLabelText}>{label}</Text>
  </View>
);

export function BabyHeader(_props: { onBack?: () => void }) {
  return (
    <View style={u.header}>
      <BabySwitcher />
    </View>
  );
}

export function TopBar({ title, onBack, right }: { title: string; onBack?: () => void; right?: ReactNode }) {
  return (
    <View style={[u.between, u.topBar]}>
      <Pressable onPress={onBack} style={u.circleBtn} hitSlop={8}>
        <Ionicons name="chevron-back" size={20} color={colors.icon} />
      </Pressable>
      <Text style={[type.h2, { fontSize: 17 }]}>{title}</Text>
      <View style={{ width: 40, alignItems: 'flex-end' }}>{right}</View>
    </View>
  );
}

export const PrimaryButton = ({ label, icon, onPress, style }: { label: string; icon?: keyof typeof Ionicons.glyphMap; onPress?: () => void; style?: ViewStyle }) => (
  <Pressable onPress={onPress} style={({ pressed }) => [u.primaryBtn, pressed && { opacity: 0.85 }, style]}>
    {icon ? <Ionicons name={icon} size={18} color={P.onBtn} /> : null}
    <Text style={u.primaryBtnText}>{label}</Text>
  </Pressable>
);

export const OutlineButton = ({ label, icon, onPress, style }: { label: string; icon?: keyof typeof Ionicons.glyphMap; onPress?: () => void; style?: ViewStyle }) => (
  <Pressable onPress={onPress} style={({ pressed }) => [u.outlineBtn, pressed && { opacity: 0.85 }, style]}>
    {icon ? <Ionicons name={icon} size={18} color={P.text2} /> : null}
    <Text style={u.outlineBtnText}>{label}</Text>
  </Pressable>
);

export const Chip = ({ label, active, onPress }: { label: string; active?: boolean; onPress?: () => void }) => (
  <Pressable onPress={onPress} style={[u.chip, active && u.chipActive]}>
    <Text style={[u.chipText, active && u.chipTextActive]}>{label}</Text>
  </Pressable>
);

export const VaccineIcon = ({ status, size = 40 }: { status: VaccineStatus; size?: number }) => {
  const c = statusColor(status);
  return (
    <View style={[u.vaccineIcon, { width: size, height: size, backgroundColor: c.bg }]}>
      <MaterialCommunityIcons name="needle" size={size * 0.45} color={c.fg} />
    </View>
  );
};

const confirmDeleteVaccine = (item: VaccineItem) =>
  Alert.alert('Xóa mũi tiêm?', `"${item.name}" sẽ bị xóa khỏi sổ tiêm chủng.`, [
    { text: 'Hủy', style: 'cancel' },
    {
      text: 'Xóa',
      style: 'destructive',
      onPress: () => {
        vaccineStore.remove(item.id).catch((e: any) => Alert.alert('Không xóa được', e instanceof Error ? e.message : 'Mẹ thử lại nhé.'));
      },
    },
  ]);

export function VaccineCard({ item, onPress }: { item: VaccineItem; onPress?: () => void }) {
  return (
    <SwipeToDelete onDelete={() => confirmDeleteVaccine(item)}>
    <Pressable onPress={onPress} style={({ pressed }) => [u.vaccineCard, pressed && { opacity: 0.9 }]}>
      <View style={[u.row, { gap: 12, alignItems: 'flex-start' }]}>
        <VaccineIcon status={item.status} />
        <View style={{ flex: 1, gap: 4 }}>
          <View style={[u.between, { alignItems: 'flex-start', gap: 8 }]}>
            <Text style={[type.label, { color: colors.text, flex: 1 }]} numberOfLines={2}>
              {item.name}
            </Text>
            <Pill status={item.status} />
          </View>
          {item.purpose ? (
            <Text style={[type.body, { color: colors.muted }]} numberOfLines={2}>
              {item.purpose}
            </Text>
          ) : null}
          {item.date ? (
            <View style={[u.row, { gap: 6, marginTop: 2 }]}>
              <Ionicons name="calendar-outline" size={12} color={P.text2} />
              <Text style={type.body}>{item.status === 'done' ? 'Ngày tiêm' : 'Ngày hẹn'}: {item.date}</Text>
            </View>
          ) : null}
        </View>
      </View>
    </Pressable>
    </SwipeToDelete>
  );
}

export const Field = ({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) => (
  <View style={{ gap: 6 }}>
    <View style={u.between}>
      <Text style={[type.label, { color: colors.label }]}>{label}</Text>
      {hint ? <Text style={[type.body, { fontSize: 11, color: colors.placeholder }]}>{hint}</Text> : null}
    </View>
    {children}
  </View>
);

export const Input = ({ style, multiline, ...rest }: TextInputProps) => (
  <TextInput placeholderTextColor={colors.placeholder} multiline={multiline} style={[u.input, multiline && u.inputMulti, style]} {...rest} />
);

export const InfoRow = ({ icon, label, value }: { icon: keyof typeof Ionicons.glyphMap; label: string; value?: string }) => (
  <View style={[u.row, { gap: 10, paddingVertical: 9, alignItems: 'flex-start' }]}>
    <Ionicons name={icon} size={16} color={P.text2} style={{ marginTop: 2 }} />
    <Text style={[type.body, { width: 96 }]}>{label}</Text>
    <Text style={[type.label, { color: colors.text, flex: 1 }]}>{value || 'Chưa cập nhật'}</Text>
  </View>
);

export const Toast = ({ text }: { text: string }) => (
  <View style={u.toast}>
    <Ionicons name="checkmark-circle" size={20} color={GREEN} />
    <Text style={[type.label, { color: GREEN, flex: 1 }]}>{text}</Text>
  </View>
);

/** Thanh hành động cố định ở cuối màn hình (không cuộn theo nội dung) */
export const BottomBar = ({ children }: { children: ReactNode }) => <View style={u.bottomBar}>{children}</View>;

/** Hộp lưu ý hồng nhạt (giống hộp "Bảo mật tuyệt đối" ở màn OTP) */
export const Disclaimer = () => (
  <View style={u.note}>
    <View style={u.noteIcon}>
      <Ionicons name="shield-checkmark-outline" size={16} color={P.text2} />
    </View>
    <Text style={[type.body, { flex: 1, color: colors.label }]}>
      <Text style={{ fontWeight: '700', color: colors.text }}>Lưu ý: </Text>
      thông tin tiêm chủng được tham khảo từ Bộ Y tế và các nguồn uy tín. Mẹ nên tham khảo bác sĩ trước khi tiêm.
    </Text>
  </View>
);

export const u = StyleSheet.create({
  safe: { flex: 1, backgroundColor: P.pageBg },
  content: { padding: 16, paddingBottom: 28, gap: 16 },
  header: { paddingHorizontal: 20, paddingVertical: 12 },
  topBar: { paddingHorizontal: 16, paddingVertical: 10 },
  row: { flexDirection: 'row', alignItems: 'center' },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },

  avatarRing: { padding: 2, borderRadius: 999, borderWidth: 2, borderColor: colors.primary, ...glow(0.3, 12, 4) },
  avatarPlaceholder: { width: 40, height: 40, borderRadius: 999, backgroundColor: P.pinkBg, alignItems: 'center', justifyContent: 'center' },
  heartBtn: { width: 40, height: 40, borderRadius: 999, backgroundColor: colors.surface, borderWidth: 1, borderColor: P.border, alignItems: 'center', justifyContent: 'center', ...glow(0.25, 10, 3) },
  circleBtn: { width: 40, height: 40, borderRadius: 999, backgroundColor: colors.surface, borderWidth: 1, borderColor: P.border, alignItems: 'center', justifyContent: 'center', ...glow(0.25, 10, 3) },

  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: P.border, borderRadius: 24, ...glow() },

  pill: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999 },
  pillText: { fontFamily: type.caption.fontFamily, fontWeight: '700', fontSize: 10, lineHeight: 14 },

  sectionLabel: { backgroundColor: P.pinkBg, alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999 },
  sectionLabelText: { ...type.caption, color: P.text2, fontWeight: '700', letterSpacing: 0.5 },

  vaccineCard: { backgroundColor: colors.surface, borderWidth: 1, borderColor: P.border, borderRadius: 20, padding: 14, ...glow(0.18, 14, 5) },
  vaccineIcon: { borderRadius: 999, alignItems: 'center', justifyContent: 'center' },

  bottomBar: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 16,
    backgroundColor: colors.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: P.border,
    shadowColor: P.glow,
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.28,
    shadowRadius: 18,
    elevation: 14,
  },

  primaryBtn: { backgroundColor: colors.primary, height: 52, borderRadius: 26, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', ...glow(0.45, 18, 8) },
  primaryBtnText: { ...type.button, fontSize: 15, color: P.onBtn, textShadowColor: 'rgba(204,92,120,0.45)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 3 },
  outlineBtn: { height: 52, borderRadius: 26, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: P.borderStrong, backgroundColor: colors.surface },
  outlineBtnText: { ...type.button, color: P.text2 },

  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: P.border, backgroundColor: colors.surface },
  chipActive: { backgroundColor: P.pinkBg, borderColor: colors.primary },
  chipText: { ...type.label, color: colors.muted },
  chipTextActive: { color: P.text2, fontWeight: '700' },

  note: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', padding: 14, borderRadius: 16, backgroundColor: '#FFF3F6', borderWidth: 1, borderColor: '#FFD9E1' },
  input: { height: 48, borderRadius: 16, borderWidth: 1, borderColor: P.border, paddingHorizontal: 14, fontSize: 14, color: colors.text, backgroundColor: P.pageBg },
  inputMulti: { height: 96, paddingTop: 12, textAlignVertical: 'top' },
  toast: { flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: 16, marginBottom: 10, padding: 12, borderRadius: 16, backgroundColor: GREEN_BG, borderWidth: 1, borderColor: '#CDEBDC' },
  noteIcon: { width: 30, height: 30, borderRadius: 15, backgroundColor: P.pinkBg, alignItems: 'center', justifyContent: 'center' },
});