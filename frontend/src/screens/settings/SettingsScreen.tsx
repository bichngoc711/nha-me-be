import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Alert, Pressable, SafeAreaView, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import ThemeToggle from '../../components/ThemeToggle';
import { Card, IconBubble, ScreenHeader } from '../../components/ui';
import { colors, type } from '../../constants/theme';
import { authenticate, isLockAvailable, isLockEnabled, setLockEnabled } from '../../services/appLock/appLock';

export type SettingsRoute = 'changePassword' | 'displaySettings' | 'privacy' | 'terms' | 'policy';

type Item = { emoji: string; label: string; route: SettingsRoute };

const GROUPS: { title: string; emoji: string; items: Item[] }[] = [
  {
    title: 'Tài khoản',
    emoji: '🔒',
    items: [{ emoji: '🔒', label: 'Đổi mật khẩu', route: 'changePassword' }],
  },
  {
    title: 'Hiển thị & nhắc nhở',
    emoji: '⚙️',
    items: [{ emoji: '⚙️', label: 'Cài đặt hiển thị & nhắc nhở', route: 'displaySettings' }],
  },
  {
    title: 'Bảo mật & quyền riêng tư',
    emoji: '🛡️',
    items: [
      { emoji: '🔑', label: 'Quyền riêng tư dữ liệu', route: 'privacy' },
      { emoji: '📄', label: 'Điều khoản sử dụng', route: 'terms' },
      { emoji: '🔐', label: 'Chính sách bảo mật', route: 'policy' },
    ],
  },
];

type Props = {
  onBack?: () => void;
  onOpen: (route: SettingsRoute) => void;
};

export default function SettingsScreen({ onBack, onOpen }: Props) {
  const [lockAvailable, setLockAvailable] = useState(false);
  const [lockOn, setLockOn] = useState(false);

  useEffect(() => {
    isLockAvailable().then(setLockAvailable);
    isLockEnabled().then(setLockOn);
  }, []);

  const toggleLock = async (on: boolean) => {
    if (on && !(await authenticate('Xác thực để bật khóa ứng dụng'))) {
      Alert.alert('Chưa bật được khóa', 'Xác thực không thành công nên khóa ứng dụng chưa được bật.');
      return;
    }
    setLockOn(on);
    await setLockEnabled(on);
  };

  return (
    <SafeAreaView style={s.safe}>
      <ScreenHeader title="Cài đặt" onBack={onBack} />
      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        {GROUPS.map((g) => (
          <View key={g.title} style={{ gap: 8 }}>
            <Text style={type.label}>{g.emoji}  {g.title}</Text>
            <Card style={{ paddingHorizontal: 12 }}>
              {g.items.map((it, i) => (
                <Pressable
                  key={it.route}
                  onPress={() => onOpen(it.route)}
                  style={[s.row, i < g.items.length - 1 && s.divider]}
                >
                  <IconBubble emoji={it.emoji} size={36} bg={colors.soft} />
                  <Text style={[type.input, { flex: 1 }]}>{it.label}</Text>
                  <Ionicons name="chevron-forward" size={16} color={colors.muted} />
                </Pressable>
              ))}
            </Card>
          </View>
        ))}

        <Card style={{ paddingHorizontal: 0 }}>
          <ThemeToggle />
        </Card>

        {lockAvailable && (
          <Card style={{ paddingHorizontal: 12 }}>
            <View style={s.row}>
              <IconBubble emoji="🔐" size={36} bg={colors.soft} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={type.input}>Khóa ứng dụng</Text>
                <Text style={[type.body, { fontSize: 11 }]}>Yêu cầu vân tay / Face ID khi mở app.</Text>
              </View>
              <Switch
                value={lockOn}
                onValueChange={toggleLock}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#FFFFFF"
              />
            </View>
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 32, gap: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.border },
});
