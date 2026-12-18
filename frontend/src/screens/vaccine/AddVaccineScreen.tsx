import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  View,
} from 'react-native';

import { useAuth } from '../../context/AuthContext';
import { firstName, useMother } from '../mother-profile/MotherContext';
import {
  HAS_DATE,
  parseDate,
  VaccineStatus,
  vaccineStore,
} from './VaccineData';

import {
  BottomBar,
  Card,
  Chip,
  Field,
  Input,
  OutlineButton,
  PrimaryButton,
  TopBar,
  u,
} from './VaccineUI';
import { DateField } from './VaccineDatePicker';

type Props = {
  onNavigate?: (key: string) => void;
  onBack?: () => void;
};

export default function AddVaccineScreen({ onBack }: Props) {
  const { role, mother } = useMother();
  const { userId } = useAuth();

  const [status, setStatus] = useState<VaccineStatus>('upcoming');
  const [name, setName] = useState('');
  const [purpose, setPurpose] = useState('');
  const [date, setDate] = useState('');
  const [doctor, setDoctor] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (saving) return;

    if (!name.trim()) {
      return Alert.alert('Thiếu thông tin', 'Nhập tên vắc xin nhé.');
    }

    if (!purpose.trim()) {
      return Alert.alert('Thiếu thông tin', 'Nhập thông tin phòng bệnh nhé.');
    }

    if (!doctor.trim()) {
      return Alert.alert('Thiếu thông tin', 'Nhập tên bác sĩ hoặc điều dưỡng nhé.');
    }

    if (!phone.trim()) {
      return Alert.alert('Thiếu thông tin', 'Nhập số điện thoại cơ sở y tế nhé.');
    }

    if (!note.trim()) {
      return Alert.alert('Thiếu thông tin', 'Nhập ghi chú nhé.');
    }

    if (HAS_DATE && !parseDate(date)) {
      return Alert.alert('Ngày chưa đúng', 'Chọn ngày hẹn tiêm trên lịch nhé.');
    }

    const author =
      role === 'relative' && userId
        ? { id: String(userId), name: firstName(mother?.fullName) || 'Người nhà' }
        : undefined;

    try {
      setSaving(true);

      await vaccineStore.add(
        {
          name: name.trim(),
          purpose: purpose.trim(),
          status,
          doctor: doctor.trim(),
          phone: phone.trim(),
          note: note.trim(),
          date: HAS_DATE ? date : undefined,
        },
        author,
      );

      Alert.alert('Thành công', 'Đã thêm mũi tiêm.');

      onBack?.();
    } catch (e) {
      Alert.alert('Không lưu được', e instanceof Error ? e.message : 'Thử lại nhé.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={u.safe}>
      <TopBar title="Thêm mũi tiêm" onBack={onBack} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={u.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Card style={{ padding: 16, gap: 16 }}>
            <Field label="Tên vắc xin *">
              <Input
                value={name}
                onChangeText={setName}
                placeholder="VD: Vắc xin 6 trong 1"
              />
            </Field>

            <Field label="Phòng bệnh *">
              <Input
                value={purpose}
                onChangeText={setPurpose}
                placeholder="VD: Bạch hầu, ho gà, uốn ván…"
              />
            </Field>

            <Field label="Trạng thái *">
              <View style={[u.row, { gap: 8 }]}>
                <Chip
                  label="Đã hẹn"
                  active={status === 'upcoming'}
                  onPress={() => setStatus('upcoming')}
                />

                <Chip
                  label="Đã tiêm"
                  active={status === 'done'}
                  onPress={() => setStatus('done')}
                />
              </View>
            </Field>

            {HAS_DATE && (
              <Field label={status === 'done' ? 'Ngày tiêm *' : 'Ngày hẹn tiêm *'} hint="Chọn trên lịch">
                <DateField value={date} onChange={setDate} />
              </Field>
            )}

            <Field label="Người thực hiện *" hint="Bác sĩ / điều dưỡng">
              <Input
                value={doctor}
                onChangeText={setDoctor}
                placeholder="VD: BS. Nguyễn Thái Lan"
              />
            </Field>

            <Field label="SĐT cơ sở y tế *">
              <Input
                value={phone}
                onChangeText={setPhone}
                placeholder="VD: 0243xxxxxxx"
                keyboardType="phone-pad"
              />
            </Field>

            <Field label="Ghi chú *">
              <Input
                value={note}
                onChangeText={setNote}
                placeholder="VD: bé sốt nhẹ, sưng chỗ tiêm…"
                multiline
              />
            </Field>
          </Card>
        </ScrollView>

        <BottomBar>
          <OutlineButton label="Hủy" onPress={onBack} style={{ flex: 1 }} />

          <PrimaryButton
            label={saving ? 'Đang lưu...' : 'Thêm mũi tiêm'}
            icon="add-circle-outline"
            onPress={submit}
            style={{ flex: 2 }}
          />
        </BottomBar>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}