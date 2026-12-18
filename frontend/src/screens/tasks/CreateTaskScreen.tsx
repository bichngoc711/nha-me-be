
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, type } from '../../constants/theme';
import { useBabyProfile } from '../baby-profile/BabyProfileContext';
import DatePickerModal from './DatePickerModal';
import { fmt, parse, REMIND_OPTIONS, shortDateVN, startOfDay, taskStore, useTasks, useTaskSync } from './taskData';
import TimePickerModal from './TimePickerModal';
import { BottomBar, Card, Chip, Field, Input, P, PrimaryButton, TopBar, u } from './TasksUI';

type Props = { editId?: string; initialDate?: string; onNavigate?: (key: string) => void; onBack?: () => void };

const QUICK = [
  { title: 'Uống Vitamin D3', time: '08:00' },
  { title: 'Ăn dặm cữ chiều', time: '16:30' },
  { title: 'Vệ sinh răng miệng', time: '20:00' },
  { title: 'Tắm và massage cho bé', time: '19:00' },
  { title: 'Đo nhiệt độ cho bé', time: '14:00' },
];

const Setting = ({ icon, label, value, action, onPress }: { icon: keyof typeof Ionicons.glyphMap; label: string; value: string; action?: string; onPress: () => void }) => (
  <Pressable onPress={onPress} style={s.setting}>
    <View style={s.settingIcon}>
      <Ionicons name={icon} size={18} color={P.text2} />
    </View>
    <View style={{ flex: 1 }}>
      <Text style={type.body}>{label}</Text>
      <Text style={[type.label, { color: colors.text, fontSize: 14 }]}>{value}</Text>
    </View>
    {action ? <Text style={[type.caption, { color: P.text2 }]}>{action}</Text> : <Ionicons name="chevron-forward" size={16} color={colors.muted} />}
  </Pressable>
);

export default function CreateTaskScreen({ editId, initialDate, onBack }: Props) {
  const { tasks } = useTasks();
  useTaskSync();
  const { profile } = useBabyProfile();
  const editing = editId ? tasks.find((t) => t.id === editId) : undefined;

  const [title, setTitle] = useState(editing?.title ?? '');
  const [desc, setDesc] = useState(editing?.desc ?? '');
  const [date, setDate] = useState<Date>(() => (editing && parse(editing.date)) || (initialDate ? parse(initialDate) : null) || startOfDay(new Date()));
  const [time, setTime] = useState(editing?.time ?? '08:00');
  const [remind, setRemind] = useState(editing?.remind ?? 15);
  const [dateOpen, setDateOpen] = useState(false);
  const [timeOpen, setTimeOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (saving) return;
    if (!title.trim()) return Alert.alert('Mẹ chưa nhập tên nhiệm vụ', 'Mẹ đặt tên cho việc cần nhắc nhé.');
    const data = {
      title: title.trim(),
      desc: desc.trim() || undefined,
      date: fmt(date),
      time,
      repeat: 'none' as const,
      repeatDays: [] as number[],
      remind,
    };
    try {
      setSaving(true);
      if (editing) await taskStore.updateTask(editing.id, data);
      else await taskStore.addTask(data);
      onBack?.();
    } catch (e: any) {
      Alert.alert(
        'Không lưu được nhiệm vụ',
        e?.response?.data?.message ? ([] as string[]).concat(e.response.data.message).join('\n') : 'Vui lòng thử lại.',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={u.safe}>
      <TopBar title={editing ? 'Chỉnh sửa nhiệm vụ' : 'Tạo Nhiệm Vụ Mới'} onBack={onBack} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={u.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <Card style={{ padding: 16, gap: 14 }}>
            <View style={u.between}>
              <View style={[u.row, { gap: 8 }]}>
                <Ionicons name="create-outline" size={18} color={P.text2} />
                <Text style={[type.h2, { fontSize: 16 }]}>{editing ? 'Cập nhật nhiệm vụ' : 'Thêm nhiệm vụ mới'}</Text>
              </View>
              <Pressable onPress={save} disabled={saving} style={[s.saveMini, saving && { opacity: 0.6 }]}>
                <Text style={[type.caption, { color: '#FFFFFF', fontSize: 12 }]}>{saving ? 'Đang lưu' : 'Lưu'}</Text>
              </Pressable>
            </View>

            <View style={s.baby}>
              <Ionicons name="happy-outline" size={22} color={colors.icon} />
              <View style={{ flex: 1 }}>
                <Text style={type.body}>Áp dụng cho bé</Text>
                <Text style={[type.label, { color: colors.text }]}>{profile?.nickname ?? 'Bé'}</Text>
              </View>
            </View>

            <View style={{ gap: 6 }}>
              <Text style={type.body}>Gợi ý nhanh cho bé:</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                {QUICK.map((q) => (
                  <Pressable
                    key={q.title}
                    onPress={() => {
                      setTitle(q.title);
                      setTime(q.time);
                    }}
                    style={s.quick}
                  >
                    <Ionicons name="sparkles" size={12} color={P.text2} />
                    <Text style={[type.caption, { color: P.text2, fontSize: 11 }]}>{q.title}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>

            <Field label="Tên nhiệm vụ *" hint={`${title.length}/80`}>
              <Input value={title} onChangeText={(t) => setTitle(t.slice(0, 80))} placeholder="VD: Cho bé uống vitamin D3" />
            </Field>
            <Field label="Mô tả (tùy chọn)" hint={`${desc.length}/500`}>
              <Input value={desc} onChangeText={(t) => setDesc(t.slice(0, 500))} placeholder="Thêm chi tiết cho mẹ hoặc người nhà cùng chăm bé…" multiline />
            </Field>
          </Card>

          <Card style={{ paddingHorizontal: 16, paddingVertical: 6 }}>
            <Setting icon="calendar-outline" label="Ngày thực hiện" value={shortDateVN(date)} action="Thay đổi" onPress={() => setDateOpen(true)} />
            <Setting icon="alarm-outline" label="Giờ nhắc" value={time} onPress={() => setTimeOpen(true)} />
          </Card>

          <View style={{ gap: 8 }}>
            <View style={[u.row, { gap: 6 }]}>
              <Ionicons name="notifications-outline" size={16} color={P.text2} />
              <Text style={[type.label, { color: colors.text }]}>Nhắc nhở</Text>
            </View>
            <View style={[u.row, { gap: 8, flexWrap: 'wrap' }]}>
              {REMIND_OPTIONS.map((o) => (
                <Chip key={o.min} label={o.label} active={remind === o.min || (o.min > 0 && remind > 0)} onPress={() => setRemind(o.min)} />
              ))}
            </View>
          </View>

          <View style={u.note}>
            <View style={u.noteIcon}>
              <Ionicons name="moon-outline" size={16} color={P.text2} />
            </View>
            <Text style={[type.body, { flex: 1, color: colors.label }]}>Nhiệm vụ sẽ gửi thông báo nhắc nhở âm dịu, không phát âm thanh lớn làm bé giật mình.</Text>
          </View>
        </ScrollView>

        <BottomBar>
          <PrimaryButton label={editing ? 'Lưu thay đổi' : 'Lưu nhiệm vụ'} icon="checkmark-circle-outline" onPress={save} style={{ flex: 1 }} />
        </BottomBar>
      </KeyboardAvoidingView>

      <DatePickerModal
        visible={dateOpen}
        value={date}
        onClose={() => setDateOpen(false)}
        onPick={(d) => {
          setDate(d);
          setDateOpen(false);
        }}
      />
      <TimePickerModal
        visible={timeOpen}
        value={time}
        onClose={() => setTimeOpen(false)}
        onPick={(t) => {
          setTime(t);
          setTimeOpen(false);
        }}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  saveMini: { height: 30, paddingHorizontal: 16, borderRadius: 15, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  baby: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 18, backgroundColor: P.pinkBg, borderWidth: 1, borderColor: P.border },
  quick: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, backgroundColor: P.pinkBg, borderWidth: 1, borderColor: P.border },
  setting: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: P.border },
  settingIcon: { width: 38, height: 38, borderRadius: 19, backgroundColor: P.pinkBg, alignItems: 'center', justifyContent: 'center' },
});