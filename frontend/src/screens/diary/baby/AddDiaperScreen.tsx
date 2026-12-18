import { useState } from 'react';
import { Alert, View } from 'react-native';
import { getErrorMessage } from '../../../api/client';
import { layout } from '../../../components/common';
import { Chips, FormProps, FormScreen, Input, Labeled, MultiChips, Notice, Opt, PickerField, Section, Tiles } from '../../../components/form';
import { useBabyProfile } from '../../baby-profile/BabyProfileContext';
import BabyBanner from './BabyBanner';
import { saveDiaper } from './diaryService';

const KINDS: Opt[] = [
  { key: 'wet', label: 'Tã ướt', sub: 'Bé đi tiểu', icon: 'water-outline' },
  { key: 'dirty', label: 'Tã bẩn', sub: 'Bé đi ngoài', icon: 'alert-circle-outline' },
  { key: 'both', label: 'Cả hai', sub: 'Ướt và bẩn', icon: 'layers-outline' },
  { key: 'other', label: 'Khác', sub: 'Tã khô, kiểm tra', icon: 'ellipsis-horizontal' },
];
const SKIN: Opt[] = ['Bình thường', 'Hơi đỏ', 'Hăm tã'].map((l) => ({ key: l, label: l }));
const STOOL: Opt[] = ['Màu vàng sáng', 'Mềm, mịn', 'Lỏng', 'Cứng', 'Có nhầy', 'Màu xanh'].map((l) => ({ key: l, label: l }));

export default function AddDiaperScreen({ onBack, onSaved }: FormProps) {
  const { profile } = useBabyProfile();
  const [saving, setSaving] = useState(false);

  const [date, setDate] = useState(new Date());
  const [time, setTime] = useState(new Date());
  const [kind, setKind] = useState('wet');
  const [skin, setSkin] = useState('Bình thường');
  const [stool, setStool] = useState<string[]>([]);
  const [note, setNote] = useState('');

  const dirty = kind === 'dirty' || kind === 'both';

  const handleSave = async () => {
    if (saving) return;
    if (!profile) {
      Alert.alert('Chưa có hồ sơ bé', 'Mẹ hãy tạo hồ sơ bé trước nhé.');
      return;
    }
    setSaving(true);
    try {
      await saveDiaper(profile.id, { date, time, kind, skin, stool: dirty ? stool : [], note });
      onSaved?.();
    } catch (e) {
      Alert.alert('Không lưu được', getErrorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <FormScreen
      title="Thêm Lần Thay Tã"
      onBack={onBack}
      save={{ label: saving ? 'Đang lưu...' : 'Lưu lần thay tã', icon: 'save-outline', onPress: handleSave, disabled: saving }}
    >
      <BabyBanner />

      <Section icon="time-outline" title="Thời điểm thay tã">
        <View style={[layout.row, { gap: 10, alignItems: 'flex-start' }]}>
          <Labeled label="Ngày ghi chép" flex>
            <PickerField mode="date" value={date} onChange={setDate} />
          </Labeled>
          <Labeled label="Giờ" flex>
            <PickerField mode="time" value={time} onChange={setTime} />
          </Labeled>
        </View>
      </Section>

      <Section icon="water-outline" title="Loại tã">
        <Tiles options={KINDS} value={kind} onChange={setKind} />
      </Section>

      <Section icon="create-outline" title="Mô tả thêm (tùy chọn)">
        <Labeled label="Tình trạng da">
          <Chips options={SKIN} value={skin} onChange={setSkin} />
        </Labeled>
        {dirty && (
          <Labeled label="Màu sắc & kết cấu">
            <MultiChips options={STOOL} value={stool} onChange={setStool} />
          </Labeled>
        )}
        <Labeled label="Ghi chú">
          <Input rows={3} placeholder="Nhập ghi chú..." value={note} onChangeText={setNote} />
        </Labeled>
      </Section>

      {dirty && <Notice>Màu sắc và kết cấu phân giúp mẹ nhận ra sớm dấu hiệu bất thường về tiêu hóa.</Notice>}
    </FormScreen>
  );
}