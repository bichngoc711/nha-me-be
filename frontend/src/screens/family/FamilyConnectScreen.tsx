import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text } from 'react-native';
import { Button, Card, Circle, Pill, ScreenHeader } from '../../components/ui';
import { colors, type } from '../../constants/theme';
import { useMother } from '../mother-profile/MotherContext';
import { useFamily } from './FamilyContext';

type Props = { onBack?: () => void; onDone: () => void };

export default function FamilyConnectScreen({ onBack, onDone }: Props) {
  const { connection, refresh, skip } = useFamily();
  const { mother } = useMother();
  const [checking, setChecking] = useState(false);

  const connected = connection.status === 'approved';
  const myContact = mother?.email || mother?.phone || '';

  const check = async () => {
    if (checking) return;
    setChecking(true);
    try {
      await refresh();
    } finally {
      setChecking(false);
    }
  };

  return (
    <SafeAreaView style={s.safe}>
      <ScreenHeader title="Kết nối với mẹ" onBack={onBack} />
      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        {connected ? (
          <Card style={{ padding: 20, gap: 12, alignItems: 'center' }}>
            <Circle size={56} bg={colors.tint}>
              <Ionicons name="checkmark-circle-outline" size={28} color={colors.icon} />
            </Circle>
            <Pill label="Đã kết nối" solid />
            <Text style={[type.body, { textAlign: 'center' }]}>
              Mẹ đã thêm bạn vào gia đình. Bạn có thể xem thông tin bé ngay bây giờ.
            </Text>
            <Button label="Xem thông tin bé" icon="arrow-forward-outline" onPress={onDone} />
          </Card>
        ) : (
          <Card style={{ padding: 20, gap: 12, alignItems: 'center' }}>
            <Circle size={56} bg={colors.tint}>
              <Ionicons name="hourglass-outline" size={26} color={colors.icon} />
            </Circle>
            <Pill label="Đang chờ mẹ mời" />
            <Text style={[type.h2, { fontSize: 16, textAlign: 'center' }]}>Hãy nhờ mẹ mời bạn</Text>
            <Text style={[type.body, { textAlign: 'center' }]}>
              Mẹ mở Nhà Mẹ Bé → Cá nhân → "Người thân của bé", rồi nhập email hoặc số điện thoại bạn đã dùng để đăng ký:
            </Text>
            {!!myContact && <Text style={[type.label, { color: colors.accent, fontSize: 15 }]}>{myContact}</Text>}
            <Button
              label={checking ? 'Đang kiểm tra...' : 'Kiểm tra lại'}
              icon="refresh-outline"
              disabled={checking}
              onPress={check}
            />
            <Pressable
              onPress={() => {
                skip();
                onDone();
              }}
              style={s.link}
            >
              <Text style={[type.button, { color: colors.accent }]}>Vào ứng dụng, chờ sau</Text>
            </Pressable>
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 32, gap: 16 },
  link: { height: 44, alignItems: 'center', justifyContent: 'center' },
});