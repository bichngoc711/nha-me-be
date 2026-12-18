
import { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text } from 'react-native';
import { colors, type } from '../../constants/theme';
import { nowHHmm, Occ, taskStore } from './taskData';
import { Input, OutlineButton, P, PrimaryButton } from './TasksUI';

type Props = { visible: boolean; occ?: Occ; onClose: () => void };

export default function CompleteSheet({ visible, occ, onClose }: Props) {
  const [note, setNote] = useState('');
  useEffect(() => {
    if (visible) setNote('');
  }, [visible]);
  if (!occ) return null;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={s.backdrop} onPress={onClose} />
      <Pressable style={s.sheet} onPress={() => {}}>
        <Text style={[type.h2, { fontSize: 17 }]}>Ghi nhận hoàn thành</Text>
        <Text style={[type.label, { color: colors.text }]}>{occ.task.title}</Text>
        <Text style={type.body}>Hẹn lúc {occ.time} · Hoàn thành lúc {nowHHmm()}</Text>
        <Input value={note} onChangeText={setNote} placeholder="Ghi chú (không bắt buộc): bé ăn hết, ngủ ngoan…" multiline style={{ height: 90 }} />
        <Pressable />
        <PrimaryButton
          label="Xác nhận hoàn thành"
          icon="checkmark-circle-outline"
          onPress={() => {
            taskStore.complete(occ.key, { time: nowHHmm(), note: note.trim() || undefined });
            onClose();
          }}
        />
        <OutlineButton label="Để sau" onPress={onClose} />
      </Pressable>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: colors.overlay },
  sheet: { backgroundColor: colors.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, paddingBottom: 28, gap: 10, borderTopWidth: 1, borderColor: P.border },
});
