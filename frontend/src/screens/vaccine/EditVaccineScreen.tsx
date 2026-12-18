import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, SafeAreaView, ScrollView, Text, View } from 'react-native';
import { type } from '../../constants/theme';
import DeleteVaccineModal from './DeleteVaccineModal';
import { DateField } from './VaccineDatePicker';
import { HAS_DATE, parseDate, useVaccineState, vaccineStore, VaccineStatus } from './VaccineData';
import { BottomBar, Card, Chip, Field, Input, OutlineButton, Pill, PrimaryButton, TopBar, u, VaccineIcon } from './VaccineUI';

type Props = { id?: string; onNavigate?: (key: string) => void; onBack?: () => void };

const STATUSES: { key: VaccineStatus; label: string }[] = [
  { key: 'upcoming', label: 'Đã hẹn' },
  { key: 'done', label: 'Đã tiêm' },
];

export default function EditVaccineScreen({ id, onNavigate, onBack }: Props) {
  const { items, loading } = useVaccineState();
  const item = items.find((v) => v.id === id);

  const [status, setStatus] = useState<VaccineStatus>(item?.status === 'done' ? 'done' : 'upcoming');
  const [date, setDate] = useState(item?.date ?? '');
  const [purpose, setPurpose] = useState(item?.purpose ?? '');
  const [doctor, setDoctor] = useState(item?.doctor ?? '');
  const [phone, setPhone] = useState(item?.phone ?? '');
  const [note, setNote] = useState(item?.note ?? '');
  const [askDelete, setAskDelete] = useState(false);
  const [saving, setSaving] = useState(false);

  if (!item) {
    return (
      <SafeAreaView style={u.safe}>
        <TopBar title="Chỉnh sửa mũi tiêm" onBack={onBack} />
        <Text style={[type.body, { textAlign: 'center', marginTop: 40 }]}>{loading ? 'Đang tải...' : 'Không tìm thấy mũi tiêm'}</Text>
      </SafeAreaView>
    );
  }

  const save = async () => {
    if (saving) return;
    if (HAS_DATE && !parseDate(date)) return Alert.alert('Ngày chưa đúng', 'Mẹ chọn ngày trên lịch nhé.');
    try {
      setSaving(true);
      await vaccineStore.update(item.id, {
        status,
        purpose: purpose.trim(),
        doctor: doctor.trim(),
        phone: phone.trim(),
        note: note.trim(),
        date: HAS_DATE ? date : undefined,
      });
      onBack?.();
    } catch (e) {
      Alert.alert('Không lưu được', e instanceof Error ? e.message : 'Mẹ thử lại nhé.');
    } finally {
      setSaving(false);
    }
  };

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
      <TopBar title="Chỉnh sửa mũi tiêm" onBack={onBack} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={u.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <Card style={{ padding: 16, flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
            <VaccineIcon status={status} size={48} />
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={[type.h2, { fontSize: 16 }]}>{item.name}</Text>
              {item.purpose ? <Text style={type.body}>{item.purpose}</Text> : null}
            </View>
            <Pill status={status} />
          </Card>

          <Card style={{ padding: 16, gap: 16 }}>
            <Field label="Trạng thái mũi tiêm">
              <View style={[u.row, { gap: 8, flexWrap: 'wrap' }]}>
                {STATUSES.map((st) => (
                  <Chip key={st.key} label={st.label} active={status === st.key} onPress={() => setStatus(st.key)} />
                ))}
              </View>
            </Field>

            {HAS_DATE && (
              <Field label={status === 'done' ? 'Ngày tiêm *' : 'Ngày hẹn tiêm *'} hint="Chọn trên lịch">
                <DateField value={date} onChange={setDate} />
              </Field>
            )}

            <Field label="Phòng bệnh">
              <Input value={purpose} onChangeText={setPurpose} placeholder="VD: Bạch hầu, ho gà, uốn ván…" />
            </Field>

            <Field label="Người thực hiện" hint="Bác sĩ / điều dưỡng">
              <Input value={doctor} onChangeText={setDoctor} placeholder="VD: BS. Nguyễn Thái Lan" />
            </Field>

            <Field label="SĐT cơ sở y tế">
              <Input value={phone} onChangeText={setPhone} placeholder="VD: 0243xxxxxxx" keyboardType="phone-pad" />
            </Field>

            <Field label="Ghi chú theo dõi sau tiêm">
              <Input value={note} onChangeText={setNote} placeholder="VD: bé sốt nhẹ, sưng chỗ tiêm…" multiline />
            </Field>
          </Card>
        </ScrollView>

        <BottomBar>
          <OutlineButton label="Xóa" icon="trash-outline" onPress={() => setAskDelete(true)} style={{ flex: 1 }} />
          <PrimaryButton label={saving ? 'Đang lưu...' : 'Lưu thay đổi'} icon="checkmark-circle-outline" onPress={save} style={{ flex: 1.6 }} />
        </BottomBar>
      </KeyboardAvoidingView>

      <DeleteVaccineModal visible={askDelete} item={item} onCancel={() => setAskDelete(false)} onConfirm={remove} />
    </SafeAreaView>
  );
}