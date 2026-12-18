import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, shadow, type } from '../../constants/theme';
import { PrimaryButton, SoftButton } from './components';

type Props = { visible: boolean; babyLabel: string; onCancel: () => void; onConfirm: () => void };

export default function DeleteBabyModal({ visible, babyLabel, onCancel, onConfirm }: Props) {
  const [agreed, setAgreed] = useState(false);
  useEffect(() => {
    if (!visible) setAgreed(false);
  }, [visible]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={s.overlay}>
        <View style={s.sheet}>
          <View style={s.banner}>
            <View style={s.badge}>
              <Ionicons name="heart-dislike-outline" size={26} color={colors.icon} />
            </View>
            <Text style={[type.h1, { fontSize: 26 }]}>Xóa hồ sơ bé?</Text>
            <View style={s.pill}>
              <Text style={[type.label, { color: colors.accent }]}>Hồ sơ: {babyLabel}</Text>
            </View>
          </View>

          <View style={s.body}>
            <View style={s.warning}>
              <Text style={type.input}>Mẹ có chắc chắn muốn xóa hồ sơ của {babyLabel} không?</Text>
              <Text style={type.body}>
                Toàn bộ dữ liệu lịch tiêm chủng, chỉ số cân nặng, chiều cao và nhật ký chăm sóc đáng nhớ của con sẽ bị
                gỡ bỏ vĩnh viễn khỏi ứng dụng và không thể phục hồi.
              </Text>
            </View>

            <Pressable style={s.checkRow} onPress={() => setAgreed((v) => !v)}>
              <View style={[s.check, agreed && s.checkOn]}>
                {agreed && <Ionicons name="checkmark" size={14} color={colors.onPrimary} />}
              </View>
              <Text style={[type.bodyDark, { flex: 1 }]}>
                Tôi hiểu rằng hành động này sẽ xóa toàn bộ dữ liệu của bé và không thể hoàn tác sau khi xác nhận.
              </Text>
            </Pressable>

            <View style={{ gap: 8 }}>
              <SoftButton label="Xác nhận xóa hồ sơ bé" icon="trash-outline" danger disabled={!agreed} onPress={onConfirm} />
              <PrimaryButton label="Giữ lại hồ sơ (Hủy)" icon="heart-outline" onPress={onCancel} />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end', padding: 16, backgroundColor: colors.overlay },
  sheet: { borderRadius: 32, overflow: 'hidden', backgroundColor: colors.surface, ...shadow.card },
  banner: { alignItems: 'center', gap: 8, padding: 24, backgroundColor: colors.tint },
  badge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.soft,
  },
  pill: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 9999, backgroundColor: colors.surface },
  body: { padding: 24, gap: 16 },
  warning: { gap: 6, padding: 16, borderRadius: 16, backgroundColor: colors.soft },
  checkRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  check: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.tint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkOn: { backgroundColor: colors.primary, borderColor: colors.primary },
});