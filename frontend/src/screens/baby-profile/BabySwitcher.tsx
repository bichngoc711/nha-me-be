import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ReactNode, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, shadow, type } from '../../constants/theme';
import { ageLabel, useBabyProfile } from './BabyProfileContext';
import SwitchBabySheet from './SwitchBabySheet';

type Props = {
  onBack?: () => void;
  right?: ReactNode;
  extra?: ReactNode;
};

export default function BabySwitcher({ onBack, right, extra }: Props) {
  const router = useRouter();
  const { profile } = useBabyProfile();
  const [open, setOpen] = useState(false);

  return (
    <View style={s.wrap}>
      {onBack && (
        <Pressable onPress={onBack} hitSlop={8} style={s.back}>
          <Ionicons name="chevron-back" size={18} color={colors.muted} />
        </Pressable>
      )}

      <Pressable onPress={() => setOpen(true)} style={s.left}>
        <View style={s.ring}>
          {profile?.avatarUri ? (
            <Image source={{ uri: profile.avatarUri }} style={s.avatar} />
          ) : (
            <View style={[s.avatar, s.empty]}>
              <Ionicons name="happy-outline" size={22} color={colors.icon} />
            </View>
          )}
        </View>
        <View style={{ gap: 2, flexShrink: 1 }}>
          <View style={s.row}>
            <Text style={[type.h2, { fontSize: 16, lineHeight: 20 }]} numberOfLines={1}>
              {profile?.nickname || 'Bé yêu'}
            </Text>
            <Ionicons name="chevron-down" size={12} color={colors.icon} />
          </View>
          <Text style={type.body}>{profile ? ageLabel(profile) : 'Chưa có hồ sơ'}</Text>
          {extra}
        </View>
      </Pressable>

      {right && <View style={[s.row, { gap: 8 }]}>{right}</View>}

      <SwitchBabySheet
        visible={open}
        onClose={() => setOpen(false)}
        onAdd={() => router.push('/baby-profile/create' as never)}
        onManage={() => router.push('/profile/manage' as never)}
      />
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  left: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  back: {
    width: 36, height: 36, borderRadius: 999, borderWidth: 1, borderColor: colors.border,
    backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', ...shadow.soft,
  },
  ring: { padding: 2, borderRadius: 999, borderWidth: 2, borderColor: colors.primary },
  avatar: { width: 40, height: 40, borderRadius: 999 },
  empty: { backgroundColor: colors.tint, alignItems: 'center', justifyContent: 'center' },
});