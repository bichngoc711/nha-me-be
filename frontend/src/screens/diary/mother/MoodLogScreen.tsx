import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { Card, layout, Pill } from '../../../components/common';
import { FormScreen, Input, MultiChips, Notice, Opt, Section, Tiles } from '../../../components/form';
import { colors, type } from '../../../constants/theme';
import { longDate } from '../../../utils/date';
import { newId, nowTime } from './helpers';
import { MomEntry } from '../types';

const MOODS: Opt[] = [
  { key: 'great', label: 'Rất tốt', emoji: '😄' },
  { key: 'good', label: 'Ổn', emoji: '🙂' },
  { key: 'neutral', label: 'Bình thường', emoji: '😐' },
  { key: 'sad', label: 'Buồn', emoji: '😔' },
  { key: 'verySad', label: 'Rất buồn', emoji: '😢' },
];

const toOpts = (labels: string[]): Opt[] => labels.map((l) => ({ key: l, label: l }));

const POSITIVE_SIGNS: Opt[] = toOpts([
  'Ngủ ngon',
  'Ăn ngon miệng',
  'Nhiều năng lượng',
  'Thấy thư thái',
  'Tập trung tốt',
  'Thấy được yêu thương',
  'Thoải mái',
  'Tự tin',
]);

const NEGATIVE_SIGNS: Opt[] = toOpts([
  'Mệt mỏi',
  'Khó ngủ',
  'Lo lắng',
  'Dễ cáu gắt',
  'Ăn không ngon',
  'Khó tập trung',
  'Đau đầu',
  'Hay khóc',
]);

const NEUTRAL_SIGNS: Opt[] = [...POSITIVE_SIGNS.slice(0, 4), ...NEGATIVE_SIGNS.slice(0, 4)];

const signsFor = (mood: string): Opt[] => {
  if (mood === 'great' || mood === 'good') return POSITIVE_SIGNS;
  if (mood === 'sad' || mood === 'verySad') return NEGATIVE_SIGNS;
  return NEUTRAL_SIGNS;
};

type Props = { onBack: () => void; onSave: (e: MomEntry) => void };

export default function MoodLogScreen({ onBack, onSave }: Props) {
  const [mood, setMood] = useState('neutral');
  const [signs, setSigns] = useState<string[]>([]);
  const [joy, setJoy] = useState('');

  const low = mood === 'sad' || mood === 'verySad';
  const options = signsFor(mood);

  const handleMood = (next: string) => {
    const allowed = new Set(signsFor(next).map((o) => o.key));
    setMood(next);
    setSigns((prev) => prev.filter((s) => allowed.has(s)));
  };

  const handleSave = () => {
    const label = MOODS.find((m) => m.key === mood)?.label ?? '';
    const parts: string[] = [];
    if (signs.length) parts.push(`Biểu hiện: ${signs.join(', ')}.`);
    if (joy.trim()) parts.push(`Điều khiến mẹ vui: ${joy.trim()}`);
    onSave({
      id: newId(),
      kind: 'mood',
      time: nowTime(),
      title: 'Tâm trạng hôm nay',
      tag: label,
      text: parts.length ? parts.join(' ') : 'Mẹ chưa viết thêm gì.',
    });
  };

  return (
    <FormScreen
      title="Ghi Nhận Tâm Lý"
      onBack={onBack}
      showBack
      save={{ label: 'Lưu nhật ký', icon: 'create-outline', onPress: handleSave }}
    >
      <Card style={[layout.between, { padding: 12 }]}>
        <View style={[layout.row, { gap: 8 }]}>
          <Ionicons name="calendar-outline" size={16} color={colors.icon} />
          <Text style={[type.label, { color: colors.text }]}>{longDate()}</Text>
        </View>
        <Pill label="Hôm nay" />
      </Card>

      <Section title="Hôm nay mẹ cảm thấy thế nào?">
        <Tiles options={MOODS} value={mood} onChange={handleMood} columns={5} />
        {low && (
          <Notice icon="heart-outline">
            Cảm xúc nào cũng đáng được lắng nghe. Nếu cảm giác buồn kéo dài, mẹ hãy chia sẻ với người thân hoặc bác sĩ nhé.
          </Notice>
        )}
      </Section>

      <Section icon="pulse-outline" title="Biểu hiện hằng ngày">
        <MultiChips options={options} value={signs} onChange={setSigns} />
      </Section>

      <Section icon="sunny-outline" title="Điều khiến mẹ vui hôm nay">
        <Input rows={3} placeholder="Một điều nhỏ khiến mẹ mỉm cười..." value={joy} onChangeText={setJoy} />
      </Section>
    </FormScreen>
  );
}