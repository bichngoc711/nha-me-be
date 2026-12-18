import { Ionicons } from '@expo/vector-icons';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import SwipeToDelete from '../../../components/SwipeToDelete';
import { colors, type } from '../../../constants/theme';
import { Occ, Task, taskStore } from '../taskData';
import { Checkbox, P, TagPill } from '../TasksUI';

const confirmDelete = (task: Task) =>
  Alert.alert('Xóa nhiệm vụ?', `"${task.title}" sẽ bị xóa.`, [
    { text: 'Hủy', style: 'cancel' },
    {
      text: 'Xóa',
      style: 'destructive',
      onPress: () => {
        taskStore.deleteTask(task.id).catch((e: any) =>
          Alert.alert(
            'Không xóa được nhiệm vụ',
            e?.response?.data?.message ? ([] as string[]).concat(e.response.data.message).join('\n') : 'Vui lòng thử lại.',
          ),
        );
      },
    },
  ]);

export const showTaskMenu = (task: Task, nav?: (k: string) => void) =>
  Alert.alert(task.title, undefined, [
    { text: 'Chỉnh sửa', onPress: () => nav?.(`editTask:${task.id}`) },
    { text: 'Xóa nhiệm vụ', style: 'destructive', onPress: () => confirmDelete(task) },
    { text: 'Đóng', style: 'cancel' },
  ]);

type Props = { occ: Occ; onToggle: () => void; onMore?: () => void; subtitle?: string };

export default function TaskRow({ occ, onToggle, onMore, subtitle }: Props) {
  const done = !!occ.done;
  return (
    <SwipeToDelete onDelete={() => confirmDelete(occ.task)}>
    <View style={[s.row, done && s.rowDone]}>
      <Checkbox checked={done} onPress={onToggle} />
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={[type.label, { fontSize: 14, color: done ? colors.muted : colors.text }, done && { textDecorationLine: 'line-through' }]} numberOfLines={2}>
          {occ.task.title}
        </Text>
        <View style={s.meta}>
          <Ionicons name="time-outline" size={12} color={P.text2} />
          <Text style={type.body}>{subtitle ?? occ.time}</Text>
          {done ? <TagPill label={`Đã hoàn thành ${occ.done!.time}`} tone="green" /> : occ.task.tag ? <TagPill label={occ.task.tag} /> : null}
        </View>
      </View>
      {onMore && (
        <Pressable onPress={onMore} hitSlop={10}>
          <Ionicons name="ellipsis-vertical" size={18} color={colors.muted} />
        </Pressable>
      )}
    </View>
    </SwipeToDelete>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 20, backgroundColor: colors.surface, borderWidth: 1, borderColor: P.border, shadowColor: P.glow, shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.16, shadowRadius: 12, elevation: 2 },
  rowDone: { backgroundColor: '#FFFAFB' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
});