import { Ionicons } from '@expo/vector-icons';
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, shadow, type } from '../../constants/theme';
import { GENDER_LABEL, ageLabel, useBabyProfile } from './BabyProfileContext';

type Props = {
  visible: boolean;
  onClose: () => void;
  onAdd?: () => void;
  onManage?: () => void;
};

export default function SwitchBabySheet({ visible, onClose, onAdd, onManage }: Props) {
  const { babies, profile, switchBaby } = useBabyProfile();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={s.overlay} onPress={onClose} />
      <View style={s.sheet}>
        <View style={s.handle} />

        {profile && (
          <View style={s.banner}>
            <View style={s.bannerCheck}>
              <Ionicons name="checkmark" size={14} color={colors.surface} />
            </View>
            <Text style={[type.label, { flex: 1, color: colors.text, fontSize: 12 }]} numberOfLines={1}>
              Đang xem hồ sơ của {profile.nickname || profile.fullName}
            </Text>
            <View style={s.nowPill}>
              <Text style={[type.caption, { fontSize: 10 }]}>Hiện tại</Text>
            </View>
          </View>
        )}

        <ScrollView style={{ maxHeight: 360 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
          {babies.map((b) => {
            const active = b.id === profile?.id;
            return (
              <Pressable
                key={b.id}
                onPress={() => {
                  switchBaby(b.id);
                  onClose();
                }}
                style={[s.row, active && s.rowActive]}
              >
                {b.avatarUri ? (
                  <Image source={{ uri: b.avatarUri }} style={s.avatar} />
                ) : (
                  <View style={[s.avatar, s.avatarEmpty]}>
                    <Ionicons name="happy-outline" size={26} color={colors.icon} />
                  </View>
                )}
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={[type.h2, { fontSize: 16, lineHeight: 22 }]} numberOfLines={1}>
                    {b.nickname || b.fullName}
                  </Text>
                  <Text style={type.body}>
                    {ageLabel(b)} • {GENDER_LABEL[b.gender]}
                  </Text>
                </View>
                <Ionicons
                  name={active ? 'checkmark-circle' : 'radio-button-off'}
                  size={24}
                  color={active ? colors.primary : colors.border}
                />
              </Pressable>
            );
          })}

          <Pressable
            onPress={() => {
              onClose();
              onAdd?.();
            }}
            style={s.addRow}
          >
            <View style={s.addIcon}>
              <Ionicons name="add" size={22} color={colors.text} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[type.label, { color: colors.accent, fontSize: 13 }]}>Thêm hồ sơ bé mới</Text>
              <Text style={type.body}>Quản lý nhiều bé tiện lợi trong cùng một ứng dụng</Text>
            </View>
          </Pressable>
        </ScrollView>

        <Pressable
          onPress={() => {
            onClose();
            onManage?.();
          }}
          style={s.manage}
        >
          <Ionicons name="people-outline" size={16} color={colors.accent} />
          <Text style={[type.button, { color: colors.accent }]}>Quản lý danh sách hồ sơ</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: colors.overlay },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 16,
    paddingBottom: 28,
    gap: 12,
  },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 999, backgroundColor: colors.border },
  banner: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, borderRadius: 999, backgroundColor: colors.tint },
  bannerCheck: { width: 22, height: 22, borderRadius: 999, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  nowPill: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999, backgroundColor: colors.surface },
  row: {
    flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 20,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, ...shadow.soft,
  },
  rowActive: { backgroundColor: colors.soft, borderColor: colors.primary, borderWidth: 2 },
  avatar: { width: 52, height: 52, borderRadius: 999 },
  avatarEmpty: { backgroundColor: colors.tint, alignItems: 'center', justifyContent: 'center' },
  addRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  addIcon: { width: 44, height: 44, borderRadius: 999, backgroundColor: colors.soft, alignItems: 'center', justifyContent: 'center' },
  manage: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    height: 48, borderRadius: 999, backgroundColor: colors.tint,
  },
});