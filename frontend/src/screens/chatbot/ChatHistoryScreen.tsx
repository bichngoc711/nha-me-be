import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Card, layout, Pill, SectionHeader } from '../../components/common';
import SwipeToDelete from '../../components/SwipeToDelete';
import { Chips, FormScreen, Input, Notice, Opt } from '../../components/form';
import { colors, type } from '../../constants/theme';
import { TOPICS } from './data';
import { clearHistory, loadHistory, removeHistory, toItem } from './history';
import type { HistoryItem } from './types';

type Props = {
  onBack?: () => void;
  onOpen?: (question: string) => void;
  onNew?: () => void;
};

const FILTERS: Opt[] = [{ key: 'all', label: 'Tất cả' }, ...TOPICS.map((t) => ({ key: t.title, label: t.title }))];
const GROUPS = [
  { key: 'today', label: 'Hôm nay' },
  { key: 'yesterday', label: 'Hôm qua' },
  { key: 'earlier', label: 'Trước đó' },
] as const;

export default function ChatHistoryScreen({ onBack, onOpen, onNew }: Props) {
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState('all');

  const [history, setHistory] = useState<HistoryItem[]>([]);
  useEffect(() => {
    loadHistory().then((l) => setHistory(l.map((h) => toItem(h))));
  }, []);

  const confirmRemove = (h: HistoryItem) =>
    Alert.alert('Xóa cuộc trò chuyện?', `"${h.title}" sẽ bị xóa khỏi lịch sử.`, [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: async () => {
          await removeHistory(h.id);
          setHistory((p) => p.filter((x) => x.id !== h.id));
        },
      },
    ]);

  const confirmClear = () =>
    Alert.alert('Xóa lịch sử trò chuyện?', 'Toàn bộ câu hỏi đã lưu sẽ bị xóa và không thể khôi phục.', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: async () => {
          await clearHistory();
          setHistory([]);
          setQuery('');
          setTopic('all');
        },
      },
    ]);

  const q = query.trim().toLowerCase();
  const items = history.filter(
    (h) => (topic === 'all' || h.topic === topic) && (!q || `${h.title} ${h.snippet}`.toLowerCase().includes(q)),
  );

  return (
    <FormScreen
      title="Lịch Sử Trò Chuyện"
      onBack={onBack}
      save={{ label: 'Bắt đầu trò chuyện mới', icon: 'add', onPress: () => onNew?.() }}
    >
      <Input icon="search-outline" placeholder="Tìm kiếm cuộc trò chuyện..." value={query} onChangeText={setQuery} />
      <Chips options={FILTERS} value={topic} onChange={setTopic} />
      {history.length > 0 && (
        <Pressable
          onPress={confirmClear}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Xóa lịch sử trò chuyện"
          style={[layout.row, { alignSelf: 'flex-end', gap: 6 }]}
        >
          <Ionicons name="trash-outline" size={14} color={colors.danger} />
          <Text style={[type.label, { color: colors.danger, fontSize: 12 }]}>Xóa lịch sử</Text>
        </Pressable>
      )}

      {GROUPS.map((g) => {
        const list = items.filter((h) => h.group === g.key);
        if (!list.length) return null;
        return (
          <View key={g.key} style={{ gap: 10 }}>
            <SectionHeader title={g.label} right={<Text style={[type.body, { fontSize: 10 }]}>{list.length} cuộc trò chuyện</Text>} />
            {list.map((h) => (
              <SwipeToDelete key={h.id} onDelete={() => confirmRemove(h)}>
              <Pressable onPress={() => onOpen?.(h.snippet)}>
                <Card style={{ padding: 12, gap: 6 }}>
                  <View style={layout.between}>
                    <Pill label={h.topic} />
                    <Text style={[type.caption, { color: colors.muted }]}>{h.time}</Text>
                  </View>
                  <View style={[layout.between, { gap: 8 }]}>
                    <Text style={[type.label, { color: colors.text, fontSize: 14, flex: 1 }]}>{h.title}</Text>
                    <Ionicons name="chevron-forward" size={14} color={colors.muted} />
                  </View>
                  <Text style={type.body} numberOfLines={2}>{h.snippet}</Text>
                </Card>
              </Pressable>
              </SwipeToDelete>
            ))}
          </View>
        );
      })}

      {!items.length && <Notice icon="search-outline">{history.length ? 'Không tìm thấy cuộc trò chuyện phù hợp.' : 'Mẹ chưa có cuộc trò chuyện nào.'}</Notice>}
    </FormScreen>
  );
}