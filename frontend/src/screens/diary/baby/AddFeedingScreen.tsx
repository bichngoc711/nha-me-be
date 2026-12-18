import { useState } from 'react';
import { Alert, View } from 'react-native';
import { getErrorMessage } from '../../../api/client';
import { layout } from '../../../components/common';
import { Chips, FormProps, FormScreen, Input, Labeled, Notice, Opt, PickerField, Section, Stepper } from '../../../components/form';
import { useBabyProfile } from '../../baby-profile/BabyProfileContext';
import BabyBanner from './BabyBanner';
import { saveFeeding } from './diaryService';

const KINDS: Opt[] = [
  { key: 'breast', label: 'Sữa mẹ', icon: 'heart-outline' },
  { key: 'formula', label: 'Sữa công thức', icon: 'water-outline' },
  { key: 'mixed', label: 'Sữa kết hợp', icon: 'git-merge-outline' },
  { key: 'solid', label: 'Ăn dặm', icon: 'restaurant-outline' },
  { key: 'other', label: 'Khác', icon: 'ellipsis-horizontal' },
];
const PRESETS: Opt[] = [60, 90, 120, 150, 180].map((v) => ({ key: String(v), label: `${v}ml` }));

export default function AddFeedingScreen({ onBack, onSaved }: FormProps) {
  const { profile } = useBabyProfile();
  const [saving, setSaving] = useState(false);

  const [date, setDate] = useState(new Date());
  const [start, setStart] = useState(() => new Date(Date.now() - 25 * 60000));
  const [end, setEnd] = useState(new Date());
  const [kind, setKind] = useState('formula');
  const [ml, setMl] = useState(120);
  const [left, setLeft] = useState(8);
  const [right, setRight] = useState(7);
  const [food, setFood] = useState('');
  const [portion, setPortion] = useState('');
  const [note, setNote] = useState('');

  const showMilk = kind === 'formula' || kind === 'mixed';
  const showBreast = kind === 'breast' || kind === 'mixed';
  const validTime = end.getTime() > start.getTime();

  const handleSave = async () => {
    if (!validTime || saving) return;
    if (!profile) {
      Alert.alert('Chưa có hồ sơ bé', 'Mẹ hãy tạo hồ sơ bé trước nhé.');
      return;
    }
    setSaving(true);
    try {
      await saveFeeding(profile.id, { date, start, end, kind, ml, left, right, food, portion, note });
      onSaved?.();
    } catch (e) {
      Alert.alert('Không lưu được', getErrorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <FormScreen
      title="Thêm Cữ Ăn / Bú"
      onBack={onBack}
      footnote="Thông tin giúp mẹ theo dõi lượng sữa và lịch ăn của bé."
      save={{ label: saving ? 'Đang lưu...' : 'Lưu cữ ăn / bú', icon: 'save-outline', onPress: handleSave, disabled: !validTime || saving }}
    >
      <BabyBanner />

      <Section icon="time-outline" title="Thời điểm ăn / bú">
        <Labeled label="Ngày">
          <PickerField mode="date" value={date} onChange={setDate} />
        </Labeled>
        <View style={[layout.row, { gap: 10, alignItems: 'flex-start' }]}>
          <Labeled label="Bắt đầu" flex>
            <PickerField mode="time" value={start} onChange={setStart} />
          </Labeled>
          <Labeled label="Kết thúc" flex>
            <PickerField mode="time" value={end} onChange={setEnd} />
          </Labeled>
        </View>
        {!validTime && <Notice tone="warn" icon="alert-circle-outline">Thời gian kết thúc phải sau thời gian bắt đầu.</Notice>}
      </Section>

      <Section icon="restaurant-outline" title="Bé ăn / bú gì?">
        <Chips options={KINDS} value={kind} onChange={setKind} />
      </Section>

      {showMilk && (
        <Section icon="water-outline" title={kind === 'mixed' ? 'Chi tiết cữ sữa' : 'Chi tiết cữ sữa công thức'} hint="Lượng sữa bé uống trong cữ này.">
          <Stepper value={ml} onChange={setMl} step={10} max={500} unit="ml" />
          <Chips options={PRESETS} value={String(ml)} onChange={(v) => setMl(Number(v))} />
        </Section>
      )}

      {showBreast && (
        <Section icon="heart-outline" title="Thời gian bú mẹ">
          <Labeled label="Ngực trái">
            <Stepper value={left} onChange={setLeft} max={60} unit="phút" />
          </Labeled>
          <Labeled label="Ngực phải">
            <Stepper value={right} onChange={setRight} max={60} unit="phút" />
          </Labeled>
        </Section>
      )}

      <Section icon="nutrition-outline" title="Mục ăn dặm kèm theo (tùy chọn)">
        <Labeled label="Món ăn">
          <Input placeholder="Ví dụ: Cháo cá hồi, bí đỏ" value={food} onChangeText={setFood} />
        </Labeled>
        <Labeled label="Khẩu phần">
          <Input placeholder="Ví dụ: 3 thìa" value={portion} onChangeText={setPortion} />
        </Labeled>
      </Section>

      <Section icon="create-outline" title="Ghi chú">
        <Input rows={3} placeholder="Bé bú ngoan, hợp sữa, ợ hơi tốt..." value={note} onChangeText={setNote} />
      </Section>
    </FormScreen>
  );
}