import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, type } from '../../constants/theme';
import { HAS_DATE, parseDate, todayStr, useVaccineState, vaccineStore } from './VaccineData';
import { DateField } from './VaccineDatePicker';
import { BottomBar, Card, Field, Input, OutlineButton, P, Pill, PrimaryButton, Toast, TopBar, u, VaccineIcon } from './VaccineUI';

type Props = { id?: string; onNavigate?: (key: string) => void; onBack?: () => void };

export default function ConfirmVaccineScreen({ id, onNavigate, onBack }: Props) {
  const { items, loading } = useVaccineState();
  const item = items.find((v) => v.id === id);

  const [date, setDate] = useState(todayStr());
  const [doctor, setDoctor] = useState(item?.doctor ?? '');
  const [note, setNote] = useState(item?.note ?? '');
  const [agree, setAgree] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!saved) return;
    const t = setTimeout(() => onNavigate?.(`replaceDetail:${id}`), 1100);
    return () => clearTimeout(t);
  }, [saved]);

  if (!item) {
    return (
      <SafeAreaView style={u.safe}>
        <TopBar title="Xác nhận mũi tiêm" onBack={onBack} />
        <Text style={[type.body, { textAlign: 'center', marginTop: 40 }]}>{loading ? 'Đang tải...' : 'Không tìm thấy mũi tiêm'}</Text>
      </SafeAreaView>
    );
  }

  const submit = async () => {
    if (saving) return;
    if (HAS_DATE && !parseDate(date)) return Alert.alert('Ngày chưa đúng', 'Mẹ chọn ngày trên lịch nhé.');
    if (!agree) return Alert.alert('Mẹ chưa xác nhận', 'Mẹ tick xác nhận đã hoàn thành mũi tiêm nhé.');
    try {
      setSaving(true);
      await vaccineStore.update(item.id, {
        status: 'done',
        doctor: doctor.trim(),
        note: note.trim(),
        date: HAS_DATE ? date : undefined,
      });
      setSaved(true);
    } catch (e) {
      Alert.alert('Không lưu được', e instanceof Error ? e.message : 'Mẹ thử lại nhé.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={u.safe}>
      <TopBar title="Xác nhận mũi tiêm" onBack={onBack} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={u.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {/* Tóm tắt mũi tiêm */}
          <Card style={{ padding: 16, flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
            <VaccineIcon status="upcoming" size={48} />
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={[type.h2, { fontSize: 16 }]}>{item.name}</Text>
              {item.purpose || item.date ? (
                <Text style={type.body}>
                  {item.purpose ?? ''}
                  {item.purpose && item.date ? ' • ' : ''}
                  {item.date ? `Ngày hẹn: ${item.date}` : ''}
                </Text>
              ) : null}
            </View>
            <Pill status="upcoming" />
          </Card>

          <View style={u.note}>
            <View style={u.noteIcon}>
              <Ionicons name="information-circle-outline" size={16} color={P.text2} />
            </View>
            <Text style={[type.body, { flex: 1, color: colors.label }]}>
              Mẹ nhập thông tin thực tế để lưu vào sổ tiêm chủng điện tử của bé. Có thể chỉnh sửa lại sau.
            </Text>
          </View>

          <View style={{ gap: 4 }}>
            <Text style={[type.h2, { fontSize: 17 }]}>Thông tin thực tế khi tiêm</Text>
            <Text style={type.body}>Mẹ cập nhật để hồ sơ của bé chính xác hơn.</Text>
          </View>

          <Card style={{ padding: 16, gap: 16 }}>
            {HAS_DATE && (
              <Field label="Ngày đã tiêm *" hint="Chọn trên lịch">
                <DateField value={date} onChange={setDate} />
              </Field>
            )}

            <Field label="Người thực hiện" hint="Bác sĩ / điều dưỡng">
              <Input value={doctor} onChangeText={setDoctor} placeholder="VD: BS. Nguyễn Thái Lan" />
            </Field>

            <Field label="Ghi chú phản ứng & theo dõi" hint="Không bắt buộc">
              <Input value={note} onChangeText={setNote} placeholder="VD: bé sốt nhẹ, sưng chỗ tiêm, quấy khóc…" multiline />
            </Field>
          </Card>

          <Pressable onPress={() => setAgree(!agree)} style={s.agreeRow}>
            <View style={[s.box, agree && s.boxOn]}>{agree && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}</View>
            <View style={{ flex: 1 }}>
              <Text style={[type.label, { color: colors.text }]}>Xác nhận hoàn thành mũi tiêm theo lịch</Text>
              <Text style={type.body}>Mẹ xác nhận bé đã được tiêm mũi này.</Text>
            </View>
          </Pressable>
        </ScrollView>

        {saved && <Toast text="Đã lưu mũi tiêm thành công" />}
        <BottomBar>
          <OutlineButton label="Để sau" onPress={onBack} style={{ flex: 1 }} />
          <PrimaryButton label={saving ? 'Đang lưu...' : 'Lưu thông tin mũi tiêm'} icon="checkmark-circle-outline" onPress={submit} style={{ flex: 2 }} />
        </BottomBar>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  agreeRow: { flexDirection: 'row', gap: 12, alignItems: 'center', padding: 14, borderRadius: 20, backgroundColor: P.pinkBg, borderWidth: 1, borderColor: P.border },
  box: { width: 24, height: 24, borderRadius: 8, borderWidth: 1.5, borderColor: P.borderStrong, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  boxOn: { backgroundColor: colors.primary, borderColor: colors.primary },
});