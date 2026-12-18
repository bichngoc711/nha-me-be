import { Ionicons } from '@expo/vector-icons';
import { useCallback, useRef } from 'react';
import type { ComponentRef } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { layout } from '../../components/common';
import { colors, type } from '../../constants/theme';
import { ageInMonths, ageLabel } from '../../utils/date';
import { useBabyProfile } from '../baby-profile/BabyProfileContext';
import ChatHeader from './components/ChatHeader';
import ChatInput from './components/ChatInput';
import MessageBubble from './components/MessageBubble';
import type { Message } from './types';
import { useChat } from './useChat';

type Props = {
  initialQuestion?: string;
  onBack?: () => void;
  onHistory?: () => void;
  onScreening?: () => void;
};

export default function ChatScreen({ initialQuestion, onBack, onHistory, onScreening }: Props) {
  const { profile } = useBabyProfile();
  const { messages, busy, send, retry, cancel } = useChat(initialQuestion, {
    ageMonths: ageInMonths(profile?.birthDate),
  });

  const scroll = useRef<FlatList<Message>>(null);
  const lastKey = useRef('');
  const input = useRef<ComponentRef<typeof TextInput>>(null);

  const focusInput = useCallback(() => input.current?.focus(), []);

  const renderItem = useCallback(
    ({ item }: { item: Message }) => (
      <MessageBubble
        m={item}
        onAsk={send}
        onRetry={retry}
        onCancel={cancel}
        onFocusInput={focusInput}
        onScreening={onScreening}
      />
    ),
    [send, retry, cancel, focusInput, onScreening],
  );

  const onContentSizeChange = useCallback(() => {
    const last = messages[messages.length - 1];
    const k = last ? `${last.id}:${'kind' in last ? last.kind : 'user'}` : '';
    if (k === lastKey.current) return;
    lastKey.current = k;
    scroll.current?.scrollToEnd({ animated: true });
  }, [messages]);

  return (
    <SafeAreaView style={s.safe}>
      <ChatHeader busy={busy} onBack={onBack} onHistory={onHistory} />

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <FlatList
          ref={scroll}
          data={messages}
          keyExtractor={(m) => m.id}
          renderItem={renderItem}
          contentContainerStyle={s.list}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          onContentSizeChange={onContentSizeChange}
          ListHeaderComponent={
            <View style={s.head}>
          <View style={[layout.row, s.context]}>
            <Ionicons name="happy-outline" size={14} color={colors.icon} />
            <Text style={[type.label, { color: colors.accent, fontSize: 12 }]}>
              Đang hỏi về {profile?.nickname ?? 'bé'} · {ageLabel(profile?.birthDate)}
            </Text>
          </View>

          <Text style={s.divider}>Hôm nay{messages[0] ? `, ${messages[0].time}` : ''}</Text>
            </View>
          }
        />

        <View style={s.inputWrap}>
          <ChatInput
            inputRef={input}
            onSend={send}
            disabled={busy}
            placeholder={busy ? 'Đang soạn câu trả lời…' : 'Hỏi về thực đơn, giấc ngủ, cảm xúc...'}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  list: { padding: 16, paddingBottom: 24, gap: 14 },
  head: { gap: 14 },
  context: {
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: colors.tint,
  },
  divider: { ...type.body, fontSize: 11, textAlign: 'center' },
  inputWrap: {
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
});