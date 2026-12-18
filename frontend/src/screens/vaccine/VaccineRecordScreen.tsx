import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, type } from '../../constants/theme';
import DeleteVaccineModal from './DeleteVaccineModal';
import { HAS_DATE, useVaccineState, vaccineStore } from './VaccineData';
import { BottomBar, Card, InfoRow, OutlineButton, P, Pill, PrimaryButton, SectionLabel, TopBar, u } from './VaccineUI';

type Props = { id?: string; onNavigate?: (key: string) => void; onBack?: () => void };

const baseName = (n: string) => n.split('(')[0].trim();

export default function VaccineRecordScreen({ id, onNavigate, onBack }: Props) {
  const { items: vaccines, loading } = useVaccineState();
  const item = vaccines.find((v) => v.id === id);
  const [askDelete, setAskDelete] = useState(false);

  if (!item) {
    return (
      <SafeAreaView style={u.safe}>
        <TopBar title="Chi tiết mũi tiêm" onBack={onBack} />
        <Text style={[type.body, { textAlign: 'center', marginTop: 40 }]}>{loading ? 'Đang tải...' : 'Không tìm thấy bản ghi'}</Text>
      </SafeAreaView>
    );
  }

  const next = vaccines.find((v) => v.id !== item.id && v.status !== 'done' && baseName(v.name) === baseName(item.name));

  const remove = async () => {
    setAskDelete(false);
    try {
      await vaccineStore.remove(item.id);
      onNavigate?.('vaccineHome');
    } catch (e) {
      Alert.alert('Không xóa được', e instanceof Error ? e.message : 'Mẹ thử lại nhé.');
    }
  };

  return (
    <SafeAreaView style={u.safe}>
      <TopBar title="Chi tiết mũi tiêm" onBack={onBack} />
      <ScrollView contentContainerStyle={u.content} showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <Card style={s.hero}>
          <View style={s.badge}>
            <Ionicons name="checkmark" size={28} color="#FFFFFF" />
          </View>
          <Pill status="done" />
          <Text style={[type.h2, { fontSize: 18, textAlign: 'center' }]}>{item.name}</Text>
          {item.purpose ? <Text style={[type.body, { textAlign: 'center' }]}>{item.purpose}</Text> : null}
          <Text style={[type.body, { textAlign: 'center' }]}>Bé đã hoàn thành mũi tiêm này. Thông tin đã được lưu vào sổ tiêm chủng.</Text>
        </Card>

        {/* 2 ô nhanh: chỉ có khi backend trả về ngày tiêm */}
        {HAS_DATE && (
          <View style={[u.row, { gap: 10 }]}>
            <Card style={s.tile}>
              <Ionicons name="calendar-outline" size={18} color={P.text2} />
              <Text style={type.body}>Ngày tiêm</Text>
              <Text style={[type.h2, { fontSize: 16 }]}>{item.date ?? 'Chưa cập nhật'}</Text>
            </Card>
            <Card style={s.tile}>
              <Ionicons name="time-outline" size={18} color={P.text2} />
              <Text style={type.body}>Mũi tiếp theo</Text>
              <Text style={[type.h2, { fontSize: 16 }]}>{next ? next.date ?? 'Đã hẹn' : 'Hoàn tất'}</Text>
            </Card>
          </View>
        )}

        <SectionLabel label="THÔNG TIN BẢN GHI TIÊM CHỦNG" />
        <Card style={{ paddingHorizontal: 16, paddingVertical: 8 }}>
          <InfoRow icon="medkit-outline" label="Tên vắc xin" value={baseName(item.name)} />
          <InfoRow icon="shield-checkmark-outline" label="Phòng bệnh" value={item.purpose} />
          {HAS_DATE && <InfoRow icon="calendar-outline" label="Ngày tiêm" value={item.date} />}
          <InfoRow icon="person-outline" label="Người thực hiện" value={item.doctor} />
          <InfoRow icon="call-outline" label="SĐT cơ sở y tế" value={item.phone} />
        </Card>

        <SectionLabel label="GHI CHÚ THEO DÕI SAU TIÊM" />
        <Card style={{ padding: 16 }}>
          <Text style={[type.body, { color: colors.label, lineHeight: 20 }]}>{item.note || 'Chưa có ghi chú theo dõi.'}</Text>
        </Card>
      </ScrollView>

      <BottomBar>
        <OutlineButton label="Xóa bản ghi" icon="trash-outline" onPress={() => setAskDelete(true)} style={{ flex: 1 }} />
        <PrimaryButton label="Chỉnh sửa thông tin" icon="create-outline" onPress={() => onNavigate?.(`editVaccine:${item.id}`)} style={{ flex: 1.5 }} />
      </BottomBar>

      <DeleteVaccineModal visible={askDelete} item={item} onCancel={() => setAskDelete(false)} onConfirm={remove} />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  hero: { padding: 20, alignItems: 'center', gap: 8, backgroundColor: P.pinkBg },
  badge: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', shadowColor: P.glow, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.6, shadowRadius: 14, elevation: 5 },
  tile: { flex: 1, padding: 14, gap: 4 },
});