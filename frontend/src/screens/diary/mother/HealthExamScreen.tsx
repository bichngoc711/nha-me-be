import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { getErrorMessage } from '../../../api/client';
import { healthExamApi, Rec } from '../../../api/extrasApi';
import { Card, layout } from '../../../components/common';
import { FormProps, FormScreen, Input, Labeled, Notice, PickerField, Section, SwitchRow } from '../../../components/form';
import { colors, type } from '../../../constants/theme';
import { syncExamReminders } from '../../../services/reminders';
import { restorePhone } from '../../../utils/phone';
import { useBabyProfile } from '../../baby-profile/BabyProfileContext';

const p2 = (n: number) => String(n).padStart(2, '0');
const fmt = (v: unknown) => {
  const d = new Date(String(v));
  return Number.isNaN(d.getTime()) ? '' : `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()}`;
};
const need = (label: string, v: string, max: number) => {
  const t = v.trim();
  if (!t) throw new Error(`Vui lòng nhập ${label}.`);
  if (t.length > max) throw new Error(`${label} tối đa ${max} ký tự (hiện ${t.length}).`);
  return t;
};
const confirmDel = (what: string, run: () => void) =>
  Alert.alert('Xóa', `Xóa ${what}?`, [
    { text: 'Hủy', style: 'cancel' },
    { text: 'Xóa', style: 'destructive', onPress: run },
  ]);

const Trash = ({ onPress }: { onPress: () => void }) => (
  <Pressable onPress={onPress} hitSlop={10}>
    <Ionicons name="trash-outline" size={18} color={colors.danger} />
  </Pressable>
);
const AddButton = ({ label, onPress }: { label: string; onPress: () => void }) => (
  <Pressable onPress={onPress} style={[layout.row, { gap: 6, justifyContent: 'center', padding: 12, borderRadius: 14, backgroundColor: colors.soft }]}>
    <Ionicons name="add-circle-outline" size={18} color={colors.accent} />
    <Text style={[type.label, { color: colors.accent }]}>{label}</Text>
  </Pressable>
);


const EMPTY_EXAM = { title: '', purpose: '', doctor: '', phone: '', site: '', result: '' };

export default function HealthExamScreen({ onBack }: FormProps) {
  const { userId } = useBabyProfile();
  const [list, setList] = useState<Rec[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [f, setF] = useState(EMPTY_EXAM);
  const [date, setDate] = useState(new Date());
  const [reminder, setReminder] = useState(true);
  const set = (k: keyof typeof EMPTY_EXAM) => (v: string) => setF((p) => ({ ...p, [k]: v }));

  const load = useCallback(async () => {
    if (!userId) return;
    setErr(null);
    try {
      const rows = [...(await healthExamApi.list(userId))];
      rows.sort((a, b) => new Date(b.scheduledDate).getTime() - new Date(a.scheduledDate).getTime());
      setList(rows);
      void syncExamReminders(rows as any);
    } catch (e) {
      setErr(getErrorMessage(e));
    }
  }, [userId]);
  useEffect(() => {
    load();
  }, [load]);

  const save = async () => {
    if (saving || !userId) return;
    try {
      const phone = f.phone.replace(/[\s.\-]/g, '');
      const body = {
        title: need('tiêu đề', f.title, 30),
        purpose: need('mục đích khám', f.purpose, 50),
        scheduledDate: date.toISOString(),
        examinationDate: date.toISOString(),
        doctorName: need('tên bác sĩ', f.doctor, 20),
        medicalContactPhoneNumber: phone,
        reminder,
        examinationSite: need('nơi khám', f.site, 40),
        result: f.result.trim() ? need('kết quả', f.result, 100) : 'Chưa có kết quả',
        userID: userId,
      };
      if (!/^\d{8,15}$/.test(phone)) throw new Error('Số điện thoại cơ sở y tế chỉ gồm chữ số (8–15 số).');
      setSaving(true);
      await healthExamApi.create(body);
      setAdding(false);
      setF(EMPTY_EXAM);
      await load();
    } catch (e) {
      Alert.alert('Không lưu được', getErrorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <FormScreen
      title="Lịch khám sức khỏe của mẹ"
      onBack={adding ? () => setAdding(false) : onBack}
      showBack
      save={adding ? { label: saving ? 'Đang lưu...' : 'Lưu lịch khám', icon: 'save-outline', onPress: save, disabled: saving } : undefined}
    >
      {!adding && (
        <>
          <AddButton label="Thêm lịch khám" onPress={() => setAdding(true)} />
          {!!err && <Notice tone="warn">{err}</Notice>}
          {!err && list.length === 0 && <Text style={[type.body, { textAlign: 'center' }]}>Chưa có lịch khám nào.</Text>}
          {list.map((x) => (
            <Card key={String(x.ID)} style={{ padding: 14, gap: 4 }}>
              <View style={layout.between}>
                <Text style={[type.h2, { fontSize: 15, flex: 1 }]}>{x.title}</Text>
                <Trash onPress={() => confirmDel('lịch khám này', async () => {
                  try {
                    await healthExamApi.remove(userId!, String(x.ID));
                    await load();
                  } catch (e) {
                    Alert.alert('Không xóa được', getErrorMessage(e));
                  }
                })} />
              </View>
              <Text style={type.body}>{fmt(x.scheduledDate)} · {x.examinationSite}</Text>
              <Text style={type.body}>Bác sĩ: {x.doctorName} · {restorePhone(x.medicalContactPhoneNumber)}</Text>
              <Text style={type.body}>Mục đích: {x.purpose}</Text>
              <Text style={type.body}>Kết quả: {x.result}</Text>
              {x.reminder ? <Text style={[type.caption, { color: colors.accent }]}>Có nhắc lịch</Text> : null}
            </Card>
          ))}
        </>
      )}
      {adding && (
        <>
          <Section icon="medkit-outline" title="Thông tin buổi khám">
            <Labeled label="Tiêu đề"><Input value={f.title} onChangeText={set('title')} placeholder="Khám thai định kỳ" maxLength={30} /></Labeled>
            <Labeled label="Mục đích"><Input value={f.purpose} onChangeText={set('purpose')} placeholder="Siêu âm, xét nghiệm máu..." maxLength={50} /></Labeled>
            <Labeled label="Ngày khám"><PickerField mode="date" value={date} onChange={setDate} /></Labeled>
            <Labeled label="Nơi khám"><Input value={f.site} onChangeText={set('site')} placeholder="Bệnh viện / phòng khám" maxLength={40} /></Labeled>
          </Section>
          <Section icon="person-outline" title="Bác sĩ & kết quả">
            <Labeled label="Tên bác sĩ"><Input value={f.doctor} onChangeText={set('doctor')} maxLength={20} /></Labeled>
            <Labeled label="SĐT cơ sở y tế"><Input value={f.phone} onChangeText={set('phone')} keyboardType="phone-pad" /></Labeled>
            <Labeled label="Kết quả (có thể bổ sung sau)"><Input value={f.result} onChangeText={set('result')} rows={3} maxLength={100} /></Labeled>
            <SwitchRow title="Nhắc lịch khám" value={reminder} onChange={setReminder} />
          </Section>
        </>
      )}
    </FormScreen>
  );
}