import { useState } from 'react';
import { FormScreen, Input, Opt, Section, Tiles } from '../../../components/form';
import { newId, nowTime } from './helpers';
import { MomEntry } from '../types';

const MEALS: Opt[] = [
  { key: 'Ăn sáng', label: 'Sáng', emoji: '🌅' },
  { key: 'Ăn trưa', label: 'Trưa', emoji: '🍚' },
  { key: 'Ăn tối', label: 'Tối', emoji: '🌙' },
  { key: 'Bữa phụ', label: 'Phụ', emoji: '🍎' },
];

type Props = { onBack: () => void; onSave: (e: MomEntry) => void };

export default function MealLogScreen({ onBack, onSave }: Props) {
  const [meal, setMeal] = useState('Ăn sáng');
  const [food, setFood] = useState('');
  const [water, setWater] = useState('');

  const canSave = food.trim().length > 0;

  const handleSave = () => {
    if (!canSave) return;
    const text = water.trim() ? `${food.trim()}. Uống ${water.trim()}.` : food.trim();
    onSave({ id: newId(), kind: 'meal', time: nowTime(), title: meal, tag: 'Mới ghi', text });
  };

  return (
    <FormScreen
      title="Ghi Nhận Ăn Uống"
      onBack={onBack}
      showBack
      save={{ label: 'Lưu bữa ăn', icon: 'save-outline', onPress: handleSave, disabled: !canSave }}
    >
      <Section title="Bữa nào?">
        <Tiles options={MEALS} value={meal} onChange={setMeal} columns={4} />
      </Section>

      <Section icon="restaurant-outline" title="Mẹ đã ăn gì?">
        <Input rows={3} placeholder="Ví dụ: cháo yến mạch, chuối, trứng luộc..." value={food} onChangeText={setFood} />
      </Section>

      <Section icon="water-outline" title="Nước uống (không bắt buộc)">
        <Input rows={1} placeholder="Ví dụ: 500 ml nước ấm" value={water} onChangeText={setWater} />
      </Section>
    </FormScreen>
  );
}