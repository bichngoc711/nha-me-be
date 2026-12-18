import { useState } from 'react';
import { Alert, SafeAreaView, ScrollView, Text, View } from 'react-native';
import { getErrorMessage } from '../../api/client';
import { type } from '../../constants/theme';
import { Gender, useBabyProfile } from './BabyProfileContext';
import {
  AvatarPicker,
  BloodTypeSelector,
  DateField,
  Field,
  GenderSelector,
  IconInput,
  PrimaryButton,
  ScreenHeader,
  SoftButton,
  ui,
} from './components';

type Props = {
  onBack?: () => void;
  onSaved?: () => void;
  onSkip?: () => void;
};

type Form = {
  name: string;
  nickname: string;
  bloodType?: string;
  birthWeightKg: string;
  gender: Gender | null;
  birthDate: Date | null;
  dueDate: Date | null;
  avatarUri?: string;
};

const COLORS = {
  white: '#FFFFFF',
  title: '#524341',
  body: '#847370',
} as const;

export default function CreateBabyProfileScreen({ onBack, onSaved, onSkip }: Props) {
  const { addBaby } = useBabyProfile();
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState<Form>({
    name: '',
    nickname: '',
    birthWeightKg: '',
    gender: null,
    birthDate: null,
    dueDate: null,
  });

  const set = <K extends keyof Form>(key: K, value: Form[K]) => {
    setForm((p) => ({ ...p, [key]: value }));
  };

  const canSave =
    !!form.name.trim() &&
    !!form.gender &&
    !!(form.birthDate || form.dueDate) &&
    !!form.bloodType &&
    (!form.birthDate || !!form.birthWeightKg.trim());

  const handleSave = async () => {
    if (!canSave || !form.gender || saving) return;

    const name = form.name.trim();
    setSaving(true);
    try {
      const { avatarFailed } = await addBaby({
        fullName: name,
        nickname: form.nickname.trim() || name,
        bloodType: form.bloodType,
        birthWeightKg: form.birthWeightKg,
        gender: form.gender,
        birthDate: form.birthDate,
        dueDate: form.dueDate,
        avatarUri: form.avatarUri,
      });

      if (avatarFailed) {
        Alert.alert('Chưa tải được ảnh', 'Hồ sơ đã lưu, bạn có thể thêm ảnh lại sau.');
      }
      onSaved?.();
    } catch (e) {
      Alert.alert('Không lưu được hồ sơ', getErrorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={[ui.safe, { backgroundColor: COLORS.white }]}>
      <ScrollView
        style={{ backgroundColor: COLORS.white }}
        contentContainerStyle={[ui.content, { backgroundColor: COLORS.white }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <ScreenHeader title="Hồ Sơ Của Bé" onBack={onBack} />

        <View style={[ui.center, { gap: 8 }]}>
          <AvatarPicker uri={form.avatarUri} onChange={(u) => set('avatarUri', u)} />
          <Text style={type.label}>Thêm ảnh cho bé</Text>
        </View>

        <Field label="Tên của bé" required>
          <IconInput
            icon="person-outline"
            value={form.name}
            maxLength={30}
            onChangeText={(v) => set('name', v)}
          />
        </Field>

        <Field label="Biệt danh ở nhà">
          <IconInput
            icon="heart-outline"
            value={form.nickname}
            maxLength={30}
            onChangeText={(v) => set('nickname', v)}
          />
        </Field>

        <Field label="Giới tính của bé" required>
          <GenderSelector value={form.gender} onChange={(g) => set('gender', g)} />
        </Field>

        <Field label="Ngày sinh của bé" hint="Để trống nếu bé chưa sinh">
          <DateField
            value={form.birthDate}
            placeholder="Chọn ngày sinh..."
            maximumDate={new Date()}
            onChange={(d) => set('birthDate', d)}
          />
        </Field>

        <Field label="Ngày dự sinh">
          <DateField value={form.dueDate} placeholder="Chọn ngày dự sinh..." onChange={(d) => set('dueDate', d)} />
        </Field>

        <Field label="Nhóm máu" required>
          <BloodTypeSelector value={form.bloodType} onChange={(v) => set('bloodType', v)} />
        </Field>

        <Field label="Cân nặng lúc sinh (kg)" required={!!form.birthDate}>
          <IconInput
            icon="barbell-outline"
            placeholder="Ví dụ: 3.2"
            keyboardType="decimal-pad"
            value={form.birthWeightKg}
            onChangeText={(v) => set('birthWeightKg', v)}
          />
        </Field>

        <View style={{ gap: 10 }}>
          <PrimaryButton
            label={saving ? 'Đang lưu...' : 'Lưu'}
            icon="arrow-forward"
            onPress={handleSave}
            disabled={!canSave || saving}
          />
          <SoftButton label="Để sau" onPress={onSkip} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}