import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import TypingCard from './TypingCard';
import { colors, type } from '../../../constants/theme';
import { Message } from '../types';
import AnswerCard from './AnswerCard';
import BotAvatar from './BotAvatar';
import EmergencyCard from './EmergencyCard';
import ErrorCard from './ErrorCard';
import SupportCard from './SupportCard';

type Props = {
  m: Message;
  onAsk: (q: string) => void;
  onRetry: (id: string) => void;
  onCancel: () => void;
  onFocusInput: () => void;
  onScreening?: () => void;
};

/** Một tin nhắn: bong bóng của mẹ, hoặc thẻ trả lời của trợ lý tùy theo loại */
function MessageBubble({ m, onAsk, onRetry, onCancel, onFocusInput, onScreening }: Props) {
  if (m.role === 'user') {
    return (
      <View style={s.userRow}>
        <View style={s.user}>
          <Text style={[type.input, { color: colors.onPrimary }]}>{m.text}</Text>
        </View>
        <Text style={s.time}>{m.time}</Text>
      </View>
    );
  }

  return (
    <View style={s.botRow}>
      <BotAvatar size={28} />
      <View style={{ flex: 1, gap: 4 }}>
        {m.kind === 'answer' && <AnswerCard reply={m} onAsk={onAsk} />}
        {m.kind === 'support' && <SupportCard reply={m} onAsk={onAsk} onScreening={onScreening} />}
        {m.kind === 'emergency' && <EmergencyCard reply={m} />}
        {m.kind === 'typing' && <TypingCard onCancel={onCancel} />}
        {m.kind === 'error' && <ErrorCard reason={m.reason} onRetry={() => onRetry(m.id)} onOther={onFocusInput} />}
        {m.kind !== 'typing' && <Text style={s.time}>{m.time}</Text>}
      </View>
    </View>
  );
}

export default memo(MessageBubble);

const s = StyleSheet.create({
  userRow: { alignSelf: 'flex-end', maxWidth: '85%', alignItems: 'flex-end', gap: 4 },
  user: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 18, borderBottomRightRadius: 4, backgroundColor: colors.primary },
  botRow: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  time: { ...type.body, fontSize: 10 },
});