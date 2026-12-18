import { StyleSheet, Text, View } from 'react-native';
import { IconButton, layout } from '../../../components/common';
import { colors, type } from '../../../constants/theme';
import BotAvatar from './BotAvatar';

const ONLINE = '#10B981';

export default function ChatHeader({ busy, onBack, onHistory }: { busy: boolean; onBack?: () => void; onHistory?: () => void }) {
  return (
    <View style={[layout.between, s.bar]}>
      <View style={[layout.row, { gap: 10 }]}>
        <IconButton name="chevron-back" onPress={onBack} />
        <BotAvatar size={40} />
        <View style={{ gap: 2 }}>
          <Text style={[type.h2, { fontSize: 15, lineHeight: 20 }]}>Trợ lý Nhà Mẹ Bé</Text>
          <View style={[layout.row, { gap: 4 }]}>
            <View style={[s.dot, busy && { backgroundColor: colors.primary }]} />
            <Text style={[type.body, { fontSize: 11 }]}>{busy ? 'Đang soạn câu trả lời…' : 'Sẵn sàng hỗ trợ mẹ'}</Text>
          </View>
        </View>
      </View>
      <IconButton name="time-outline" onPress={onHistory} />
    </View>
  );
}

const s = StyleSheet.create({
  bar: { paddingHorizontal: 16, paddingVertical: 10 },
  dot: { width: 6, height: 6, borderRadius: 999, backgroundColor: ONLINE },
});