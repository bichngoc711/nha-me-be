import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { getErrorMessage } from '../../../api/client';
import { layout } from '../../../components/common';
import { FormProps, FormScreen, Input, Labeled, MultiChips, Notice, Opt, PickerField, Section, SwitchRow, Tiles } from '../../../components/form';
import { colors, type } from '../../../constants/theme';
import { fmtDuration } from '../../../utils/date';
import { useBabyProfile } from '../../baby-profile/BabyProfileContext';
import BabyBanner from './BabyBanner';
import { saveSleep } from './diaryService';

const TYPES: Opt[] = [
  { key: 'day', label: 'Ngủ ngày', sub: 'Các giấc ngắn ban ngày', icon: 'sunny-outline' },
  { key: 'night', label: 'Ngủ đêm', sub: 'Giấc dài ban đêm', icon: 'moon-outline' },
];
const TAGS: Opt[] = ['Ngủ sâu', 'Hay giật mình', 'Ngủ ngon', 'Quấy khóc', 'Khó vào giấc'].map((l) => ({ key: l, label: l }));

const at = (h: number, m: number) => {
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d;
};

export default function AddSleepScreen({ onBack, onSaved }: FormProps) {
  const { profile } = useBabyProfile();
  const [saving, setSaving] = useState(false);

  const [kind, setKind] = useState('day');
  const [sleeping, setSleeping] = useState(false);
  const [date, setDate] = useState(new Date());
  const [start, setStart] = useState(at(9, 0));
  const [end, setEnd] = useState(at(10, 15));
  const [tags, setTags] = useState<string[]>([]);
  const [note, setNote] = useState('');

  const minutes = Math.round(((end.getTime() - start.getTime()) / 60000 + 1440) % 1440);
  const canSave = sleeping || minutes > 0;

  const handleSave = async () => {
    if (!canSave || saving) return;
    if (!profile) {
      Alert.alert('Chưa có hồ sơ bé', 'Mẹ hãy tạo hồ sơ bé trước nhé.');
      return;
    }
    setSaving(true);
    try {
      await saveSleep(profile.id, { date, start, end, kind, sleeping, tags, note });
      onSaved?.();
    } catch (e) {
      Alert.alert('Không lưu được', getErrorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <FormScreen
      title="Thêm Giấc Ngủ"
      onBack={onBack}
      save={{ label: saving ? 'Đang lưu...' : 'Lưu giấc ngủ', icon: 'moon-outline', onPress: handleSave, disabled: !canSave || saving }}
    >
      <BabyBanner />

      <Section icon="moon-outline" title="Loại giấc ngủ">
        <Tiles options={TYPES} value={kind} onChange={setKind} />
      </Section>

      <Section title="Thời lượng giấc ngủ">
        <Text style={[type.h1, { textAlign: 'center', color: colors.accent }]}>{sleeping ? 'Bé đang ngủ…' : fmtDuration(minutes)}</Text>
        <SwitchRow title="Bé đang ngủ" sub="Bật nếu bé chưa thức dậy, mẹ cập nhật giờ thức sau." value={sleeping} onChange={setSleeping} />
      </Section>

      <Section icon="time-outline" title="Thời gian ghi nhận">
        <Labeled label="Ngày ghi nhận">
          <PickerField mode="date" value={date} onChange={setDate} />
        </Labeled>
        <View style={[layout.row, { gap: 10, alignItems: 'flex-start' }]}>
          <Labeled label="Bắt đầu ngủ" flex>
            <PickerField mode="time" value={start} onChange={setStart} />
          </Labeled>
          {!sleeping && (
            <Labeled label="Thức dậy" flex>
              <PickerField mode="time" value={end} onChange={setEnd} />
            </Labeled>
          )}
        </View>
      </Section>

      <Notice icon="thermometer-outline">Nhiệt độ phòng lý tưởng cho giấc ngủ của bé là 22–26°C.</Notice>

      <Section icon="create-outline" title="Ghi chú">
        <Input rows={3} placeholder="Bé ngủ sâu, ít giật mình..." value={note} onChangeText={setNote} />
        <MultiChips options={TAGS} value={tags} onChange={setTags} />
      </Section>
    </FormScreen>
  );
}