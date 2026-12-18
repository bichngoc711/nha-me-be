import { useState } from 'react';
import { Alert, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, Card, Field, ScreenHeader } from '../../components/ui';
import { colors, type } from '../../constants/theme';
import { PASSWORD_RULE } from '../../api/contracts';

type Props = {
  onBack?: () => void;
  onSubmit?: (oldPassword: string, newPassword: string) => Promise<void>;
};

const errMsg = (e: any) =>
  e?.response?.data?.message
    ? ([] as string[]).concat(e.response.data.message).join('\n')
    : e?.message ?? 'Không đổi được mật khẩu, mẹ thử lại nhé.';

export default function ChangePasswordScreen({ onBack, onSubmit }: Props) {
  const [oldPw, setOldPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const filled = oldPw.length > 0 && newPw.length > 0 && confirm.length > 0;

  const validate = () => {
    if (newPw.length < PASSWORD_RULE.min || newPw.length > PASSWORD_RULE.max)
      return `Mật khẩu mới cần từ ${PASSWORD_RULE.min} đến ${PASSWORD_RULE.max} ký tự.`;
    if (newPw === oldPw) return 'Mật khẩu mới phải khác mật khẩu hiện tại.';
    if (newPw !== confirm) return 'Mật khẩu nhập lại chưa khớp.';
    return '';
  };

  const submit = async () => {
    const v = validate();
    setError(v);
    if (v) return;
    if (!onSubmit) {
      setError('Chức năng đổi mật khẩu chưa được nối với máy chủ.');
      return;
    }
    setBusy(true);
    try {
      await onSubmit(oldPw, newPw);
      Alert.alert('Thành công', 'Mẹ đã đổi mật khẩu.');
      onBack?.();
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={s.safe}>
      <ScreenHeader title="Đổi mật khẩu" onBack={onBack} />
      <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Card style={{ padding: 16, gap: 14 }}>
          <Field
            label="Mật khẩu hiện tại"
            icon="lock-closed-outline"
            placeholder="Nhập mật khẩu hiện tại"
            value={oldPw}
            onChangeText={setOldPw}
            secureTextEntry
            autoCapitalize="none"
          />
          <Field
            label="Mật khẩu mới"
            icon="key-outline"
            placeholder="Ít nhất 8 ký tự"
            value={newPw}
            onChangeText={setNewPw}
            secureTextEntry
            autoCapitalize="none"
          />
          <Field
            label="Nhập lại mật khẩu mới"
            icon="key-outline"
            placeholder="Nhập lại mật khẩu mới"
            value={confirm}
            onChangeText={setConfirm}
            secureTextEntry
            autoCapitalize="none"
          />
        </Card>

        {!!error && <Text style={[type.body, { color: colors.danger }]}>{error}</Text>}

        <View style={{ gap: 8 }}>
          <Button label={busy ? 'Đang đổi...' : 'Đổi mật khẩu'} icon="save-outline" disabled={!filled || busy} onPress={submit} />
          <Button label="Hủy" outline onPress={onBack} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 32, gap: 16 },
});
