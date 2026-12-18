import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, type } from '../../constants/theme';
import { useVaccineState } from './VaccineData';
import { BottomBar, Card, Disclaimer, InfoRow, OutlineButton, P, Pill, PrimaryButton, SectionLabel, TopBar, u, VaccineIcon } from './VaccineUI';

type Props = { id?: string; onNavigate?: (key: string) => void; onBack?: () => void };

const CARE = [
  { icon: 'thermometer-outline', title: 'Theo dõi thân nhiệt', desc: 'Đo nhiệt độ cho bé trong 24–48 giờ sau tiêm.' },
  { icon: 'time-outline', title: 'Ở lại cơ sở y tế 30 phút', desc: 'Để kịp xử trí nếu bé có phản ứng sau tiêm.' },
  { icon: 'water-outline', title: 'Cho bé bú đầy đủ', desc: 'Giữ bé thoải mái, tránh chườm hoặc xoa mạnh vết tiêm.' },
] as const;

export default function VaccineDetailScreen({ id, onNavigate, onBack }: Props) {
  const { items, loading } = useVaccineState();
  const item = items.find((v) => v.id === id);

  if (!item) {
    return (
      <SafeAreaView style={u.safe}>
        <TopBar title="Chi tiết mũi tiêm" onBack={onBack} />
        <Text style={[type.body, { textAlign: 'center', marginTop: 40 }]}>{loading ? 'Đang tải...' : 'Không tìm thấy mũi tiêm'}</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={u.safe}>
      <TopBar title="Chi tiết mũi tiêm" onBack={onBack} />
      <ScrollView contentContainerStyle={u.content} showsVerticalScrollIndicator={false}>
        <Card style={s.hero}>
          <VaccineIcon status={item.status} size={56} />
          <Pill status={item.status} />
          <Text style={[type.h2, { fontSize: 18, textAlign: 'center' }]}>{item.name}</Text>
          {item.purpose ? <Text style={[type.body, { textAlign: 'center' }]}>{item.purpose}</Text> : null}
        </Card>

        <SectionLabel label="THÔNG TIN MŨI TIÊM" />
        <Card style={{ paddingHorizontal: 16, paddingVertical: 8 }}>
          {item.date ? <InfoRow icon="calendar-outline" label={item.status === 'done' ? 'Ngày tiêm' : 'Ngày hẹn tiêm'} value={item.date} /> : null}
          <InfoRow icon="medkit-outline" label="Phòng bệnh" value={item.purpose} />
          <InfoRow icon="person-outline" label="Người thực hiện" value={item.doctor} />
          <InfoRow icon="call-outline" label="SĐT cơ sở y tế" value={item.phone} />
          <InfoRow icon="create-outline" label="Ghi chú" value={item.note} />
        </Card>

        <SectionLabel label="LƯU Ý CHĂM SÓC BÉ" />
        <Card style={{ padding: 14, gap: 12 }}>
          {CARE.map((c) => (
            <View key={c.title} style={[u.row, { gap: 12, alignItems: 'flex-start' }]}>
              <View style={s.careIcon}>
                <Ionicons name={c.icon} size={18} color={P.text2} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[type.label, { color: colors.text }]}>{c.title}</Text>
                <Text style={type.body}>{c.desc}</Text>
              </View>
            </View>
          ))}
        </Card>

        <Disclaimer />
      </ScrollView>

      <BottomBar>
        <OutlineButton label="Chỉnh sửa" icon="create-outline" onPress={() => onNavigate?.(`editVaccine:${item.id}`)} style={{ flex: 1 }} />
        {item.status !== 'done' && (
          <PrimaryButton
            label="Xác nhận đã tiêm"
            icon="checkmark-circle-outline"
            style={{ flex: 1.3 }}
            onPress={() => onNavigate?.(`confirmVaccine:${item.id}`)}
          />
        )}
      </BottomBar>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  hero: { padding: 20, alignItems: 'center', gap: 8, backgroundColor: P.pinkBg },
  careIcon: { width: 36, height: 36, borderRadius: 12, backgroundColor: P.pinkBg, alignItems: 'center', justifyContent: 'center' },
});