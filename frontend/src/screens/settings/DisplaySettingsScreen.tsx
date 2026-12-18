import { useEffect, useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Card, ScreenHeader } from '../../components/ui';
import { colors, type } from '../../constants/theme';
import { applyReminderSettings } from '../../services/reminders';
import { AppSettings, DEFAULT_SETTINGS, loadAppSettings, saveAppSettings } from '../../services/settings/appSettings';
export { DEFAULT_SETTINGS, loadAppSettings, SETTINGS_KEY } from '../../services/settings/appSettings';
export type { AppSettings } from '../../services/settings/appSettings';

const ROWS: { key: keyof AppSettings; title: string; desc: string; group: 'remind' | 'display' }[] = [
  { key: 'remindTasks', title: 'Nhắc nhiệm vụ chăm bé', desc: 'Báo khi đến giờ làm việc mẹ đã tạo.', group: 'remind' },
  { key: 'remindVaccine', title: 'Nhắc lịch tiêm chủng', desc: 'Báo trước khi đến ngày tiêm của bé.', group: 'remind' },
  { key: 'remindExam', title: 'Nhắc lịch khám của mẹ', desc: 'Báo trước ngày khám mẹ đã tạo (nếu bật nhắc cho lịch đó).', group: 'remind' },
  { key: 'remindDiary', title: 'Nhắc ghi nhật ký mỗi tối', desc: 'Nhắc mẹ ghi lại ngày hôm nay của bé.', group: 'remind' },
  { key: 'showOverdue', title: 'Hiện việc quá giờ ở Trang chủ', desc: 'Đưa việc chưa làm lên mục "Cần lưu ý".', group: 'display' },
];

export default function DisplaySettingsScreen({ onBack }: { onBack?: () => void }) {
  const [st, setSt] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    loadAppSettings().then((v) => {
      setSt(v);
      setReady(true);
    });
  }, []);

  const toggle = (key: keyof AppSettings) => async (value: boolean) => {
    const next = { ...st, [key]: value };
    setSt(next);
    await saveAppSettings(next); 
    if (key.startsWith('remind')) void applyReminderSettings(); 
  };

  const renderGroup = (group: 'remind' | 'display', title: string) => (
    <View style={{ gap: 8 }}>
      <Text style={type.label}>{title}</Text>
      <Card style={{ paddingHorizontal: 12 }}>
        {ROWS.filter((r) => r.group === group).map((r, i, arr) => (
          <View key={r.key} style={[s.row, i < arr.length - 1 && s.divider]}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[type.label, { color: colors.text, fontSize: 13 }]}>{r.title}</Text>
              <Text style={[type.body, { fontSize: 11 }]}>{r.desc}</Text>
            </View>
            <Switch
              value={st[r.key]}
              onValueChange={toggle(r.key)}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>
        ))}
      </Card>
    </View>
  );

  return (
    <SafeAreaView style={s.safe}>
      <ScreenHeader title="Cài đặt hiển thị & nhắc nhở" onBack={onBack} />
      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        {ready && (
          <>
            {renderGroup('remind', 'Nhắc nhở')}
            {renderGroup('display', 'Hiển thị')}
            <Text style={[type.body, { fontSize: 11, color: colors.muted }]}>
              Cài đặt được lưu trên máy này và áp dụng ngay.
            </Text>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 32, gap: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.border },
});