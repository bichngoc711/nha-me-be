
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import type { ComponentRef, Ref } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { colors, type } from '../../../constants/theme';

type ChatInputProps = {
  onSend: (text: string) => void;
  disabled?: boolean;
  placeholder?: string;
  inputRef?: Ref<ComponentRef<typeof TextInput>>;
};

/** Ô nhập câu hỏi dạng viên thuốc + nút gửi. Dùng ở màn Chào và màn Trò chuyện. */
export default function ChatInput({
  onSend,
  disabled,
  placeholder = 'Nhập câu hỏi tại đây...',
  inputRef,
}: ChatInputProps) {
  const [text, setText] = useState('');
  const canSend = !!text.trim() && !disabled;

  const submit = () => {
    const message = text.trim();

    if (!message || disabled) return;

    onSend(message);
    setText('');
  };

  return (
    <View style={s.pill}>
      <TextInput
        ref={inputRef}
        value={text}
        onChangeText={setText}
        placeholder={placeholder}
        placeholderTextColor={colors.placeholder}
        editable={!disabled}
        returnKeyType="send"
        onSubmitEditing={submit}
        style={[type.input, { flex: 1, paddingVertical: 10 }]}
      />

      <Pressable
        onPress={submit}
        disabled={!canSend}
        style={[s.send, !canSend && { opacity: 0.45 }]}
        accessibilityRole="button"
        accessibilityLabel="Gửi tin nhắn"
      >
        <Ionicons name="send" size={16} color={colors.onPrimary} />
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingLeft: 14,
    paddingRight: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.field,
  },
  send: {
    width: 36,
    height: 36,
    borderRadius: 999,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
