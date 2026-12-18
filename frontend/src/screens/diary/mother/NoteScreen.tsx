import { useState } from 'react';
import { FormScreen, Input, Section } from '../../../components/form';
import { newId, nowTime } from './helpers';
import { MomEntry } from '../types';

type Props = { onBack: () => void; onSave: (e: MomEntry) => void };

export default function NoteScreen({ onBack, onSave }: Props) {
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');

  const canSave = text.trim().length > 0;

  const handleSave = () => {
    if (!canSave) return;
    onSave({ id: newId(), kind: 'note', time: nowTime(), title: title.trim() || 'Ghi chú', text: text.trim() });
  };

  return (
    <FormScreen
      title="Ghi Chú Nhanh"
      onBack={onBack}
      showBack
      save={{ label: 'Lưu ghi chú', icon: 'save-outline', onPress: handleSave, disabled: !canSave }}
    >
      <Section icon="create-outline" title="Tiêu đề (không bắt buộc)">
        <Input rows={1} placeholder="Ví dụ: Việc cần nhớ" value={title} onChangeText={setTitle} />
      </Section>

      <Section icon="document-text-outline" title="Nội dung">
        <Input rows={5} placeholder="Mẹ muốn ghi lại điều gì?" value={text} onChangeText={setText} />
      </Section>
    </FormScreen>
  );
}