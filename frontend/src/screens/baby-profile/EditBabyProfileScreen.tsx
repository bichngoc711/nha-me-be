import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { getErrorMessage } from '../../api/client';
import { colors, type } from '../../constants/theme';
import { BabyProfile, ageInMonths, babyLabel, useBabyProfile } from './BabyProfileContext';
import DeleteBabyModal from './DeleteBabyModal';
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

type Props = { onBack?: () => void; onSaved?: () => void; onDeleted?: () => void };

export default function EditBabyProfileScreen({ onBack, onSaved, onDeleted }: Props) {
  const { profile, saveProfile, deleteProfile } = useBabyProfile();
  const [draft, setDraft] = useState<BabyProfile | null>(profile);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  if (!profile || !draft) return null;

  const set = <K extends keyof BabyProfile>(key: K, value: BabyProfile[K]) =>
    setDraft((p) => (p ? { ...p, [key]: value } : p));

  const canSave = !!draft.fullName.trim() && !saving;
  const handleSave = async () => {
    if (!canSave) return;
    setSaving(true);
    try {
      await saveProfile({ ...draft, fullName: draft.fullName.trim(), nickname: draft.nickname.trim() });
      onSaved?.();
    } catch (e) {
      Alert.alert('Không lưu được hồ sơ', getErrorMessage(e));
    } finally {
      setSaving(false);
    }
  };
  const handleDelete = async () => {
    setConfirmOpen(false);
    try {
      await deleteProfile();
      onDeleted?.();
    } catch (e) {
      Alert.alert('Không xóa được hồ sơ', getErrorMessage(e));
    }
  };

  const ageHint = draft.birthDate ? `Đã trên ${ageInMonths(draft.birthDate)} tháng tuổi` : undefined;

  return (
    <SafeAreaView style={ui.safe}>
      <ScrollView contentContainerStyle={ui.content} showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Chỉnh Sửa Hồ Sơ" onBack={onBack} rightIcon="help-circle-outline" />

        <View style={s.sectionHead}>
          <View style={s.sectionTitle}>
            <View style={s.sectionIcon}>
              <Ionicons name="id-card-outline" size={15} color={colors.icon} />
            </View>
            <Text style={[type.label, s.upper]}>Thông tin định danh bé</Text>
          </View>
          <Pressable style={[s.saveChip, !canSave && { opacity: 0.5 }]} onPress={handleSave} disabled={!canSave}>
            <Ionicons name="checkmark" size={13} color={colors.onPrimary} />
            <Text style={[type.label, { color: colors.onPrimary, fontSize: 14 }]}>Lưu</Text>
          </Pressable>
        </View>

        <View style={[ui.card, { alignItems: 'center', gap: 10 }]}>
          <AvatarPicker uri={draft.avatarUri} onChange={(u) => set('avatarUri', u)} size={112} />
          <Text style={[type.label, { color: colors.accent, fontSize: 14 }]}>Đổi ảnh đại diện bé</Text>
          <Text style={type.body}>Hỗ trợ định dạng JPG, PNG, dung lượng dưới 5MB</Text>
        </View>

        <Field label="Tên khai sinh của bé" required>
          <IconInput icon="person-outline" value={draft.fullName} maxLength={30} onChangeText={(v) => set('fullName', v)} />
        </Field>

        <Field label="Biệt danh ở nhà" hint="Tên gọi thân mật">
          <IconInput icon="heart-outline" value={draft.nickname} maxLength={30} onChangeText={(v) => set('nickname', v)} />
        </Field>

        <Field label="Giới tính của bé">
          <GenderSelector value={draft.gender} onChange={(g) => set('gender', g)} />
        </Field>

        <Field label="Ngày sinh chính thức" hint={ageHint}>
          <DateField value={draft.birthDate} maximumDate={new Date()} onChange={(d) => set('birthDate', d)} />
        </Field>

        <Field label="Ngày dự sinh ban đầu" hint="Tham khảo cho kỳ">
          <DateField value={draft.dueDate} onChange={(d) => set('dueDate', d)} />
        </Field>

        <Field label="Nhóm máu" required>
          <BloodTypeSelector value={draft.bloodType} onChange={(v) => set('bloodType', v)} />
        </Field>

        <Field label="Cân nặng lúc sinh (kg)" required={!!draft.birthDate}>
          <IconInput
            icon="barbell-outline"
            keyboardType="decimal-pad"
            value={draft.birthWeightKg ?? ''}
            onChangeText={(v) => set('birthWeightKg', v)}
          />
        </Field>

        <View style={{ gap: 12, paddingTop: 8 }}>
          <PrimaryButton label="Lưu thay đổi" icon="save-outline" onPress={handleSave} disabled={!canSave} />
          <View style={s.note}>
            <Ionicons name="lock-closed" size={12} color={colors.icon} />
            <Text style={type.body}>Dữ liệu được sao lưu an toàn trên đám mây</Text>
          </View>
        </View>

        <View style={s.danger}>
          <View style={s.sectionTitle}>
            <Ionicons name="warning-outline" size={20} color={colors.danger} />
            <Text style={[type.h2, { color: colors.danger }]}>Khu vực nguy hiểm</Text>
          </View>
          <Text style={type.label}>Xóa hồ sơ bé này</Text>
          <Text style={type.body}>
            Hành động này sẽ xóa vĩnh viễn toàn bộ lịch sử tiêm chủng, chiều cao – cân nặng, nhật ký chăm sóc của{' '}
            <Text style={{ fontWeight: '600', color: colors.text }}>{profile.fullName}</Text>. Bạn sẽ không thể khôi
            phục sau khi xóa.
          </Text>
          <SoftButton label="Xóa hồ sơ bé này" icon="trash-outline" danger onPress={() => setConfirmOpen(true)} />
        </View>
      </ScrollView>

      <DeleteBabyModal
        visible={confirmOpen}
        babyLabel={babyLabel(profile)}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.tint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  upper: { textTransform: 'uppercase', letterSpacing: 0.6, color: colors.muted },
  saveChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 9999,
    backgroundColor: colors.primary,
  },
  note: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 4 },
  danger: { gap: 12, padding: 20, borderRadius: 24, backgroundColor: colors.dangerBg },
});