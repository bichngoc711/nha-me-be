import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, Pressable, SafeAreaView, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { getErrorMessage } from '../../api/client';
import { Button, Card, Circle, Field, Notice, Pill, ScreenHeader, SectionHeader } from '../../components/ui';
import { colors, type } from '../../constants/theme';
import { useMother } from '../mother-profile/MotherContext';
import { ALL_PERMISSIONS, isValidContact, useFamily } from './FamilyContext';

type Props = { onBack?: () => void };

const STATUS_LABEL = {
  invited: 'Đã mời',
  accepted: 'Đã kết nối',
  revoked: 'Đã thu hồi',
  declined: 'Đã từ chối',
} as const;

export default function InviteFamilyScreen({ onBack }: Props) {
  const { mother } = useMother();
  const { invites, error, sendInvite, revokeInvite } = useFamily();
  const [contact, setContact] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const valid = isValidContact(contact);

  const guard = async (fn: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      Alert.alert('Không thực hiện được', getErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const shareText = async (message: string) => {
    try {
      await Share.share({ message });
    } catch {
    }
  };

  const shareAdded = (to: string) => {
    const from = mother?.fullName?.trim() || 'Mẹ';
    return shareText(
      `${from} đã thêm bạn vào gia đình trên Nhà Mẹ Bé. Hãy đăng nhập bằng tài khoản ${to} để xem thông tin bé nhé.`,
    );
  };

  const shareDownload = (to?: string) => {
    const from = mother?.fullName?.trim() || 'Mẹ';
    const who = to?.trim() ? ` bằng ${to.trim()}` : '';
    return shareText(
      `${from} mời bạn theo dõi bé trên Nhà Mẹ Bé. Hãy tải ứng dụng, đăng ký với vai trò "Người thân"${who}, rồi nhắn lại để mẹ thêm bạn vào gia đình.`,
    );
  };

  const submit = () =>
    guard(async () => {
      const c = contact.trim();
      await sendInvite(c, ALL_PERMISSIONS); 
      setContact('');
      setNotice(`Đã thêm ${c} vào gia đình.`);
      shareAdded(c);
    });

  const confirmRemove = (id: string, name: string) =>
    Alert.alert('Gỡ khỏi gia đình?', `${name} sẽ không xem được thông tin bé nữa.`, [
      { text: 'Giữ lại', style: 'cancel' },
      { text: 'Gỡ', style: 'destructive', onPress: () => guard(() => revokeInvite(id)) },
    ]);

  return (
    <SafeAreaView style={s.safe}>
      <ScreenHeader title="Người thân của bé" onBack={onBack} />
      <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {!!notice && <Notice text={notice} />}
        {!!error && <Notice text={error} />}

        <Card style={{ padding: 16, gap: 14 }}>
          <Text style={type.body}>
            Nhập email hoặc số điện thoại mà người thân đã dùng để đăng ký (vai trò "Người thân"). Thêm xong, họ đăng nhập là xem
            được thông tin bé.
          </Text>
          <Field
            label="SĐT hoặc email người thân"
            icon="person-add-outline"
            placeholder="0912345678 hoặc ba@email.com"
            value={contact}
            onChangeText={(t) => {
              setContact(t);
              if (notice) setNotice('');
            }}
            autoCapitalize="none"
            hint="Người thân cần đăng ký tài khoản trước."
          />
          <Button
            label={busy ? 'Đang thêm...' : 'Thêm vào gia đình'}
            icon="person-add-outline"
            disabled={!valid || busy}
            onPress={submit}
          />
          <Pressable onPress={() => shareDownload(valid ? contact : undefined)} style={s.link} hitSlop={8}>
            <Text style={[type.button, { color: colors.accent }]}>Người thân chưa có tài khoản? Nhắn họ tải app</Text>
          </Pressable>
        </Card>

        {invites.length > 0 && (
          <View style={{ gap: 8 }}>
            <SectionHeader title={`Người thân trong gia đình (${invites.filter((i) => i.status !== 'revoked').length})`} />
            <Card style={{ padding: 12, gap: 10 }}>
              {invites.map((i) => (
                <View key={i.id} style={s.invite}>
                  <View style={[s.row, { gap: 10 }]}>
                    <Circle size={32} bg={colors.tint}>
                      <Ionicons name="people-outline" size={16} color={colors.icon} />
                    </Circle>
                    <View style={{ flex: 1 }}>
                      <Text style={[type.label, { color: colors.text, fontSize: 13 }]} numberOfLines={1}>
                        {i.contact || 'Người thân'}
                      </Text>
                    </View>
                    <Pill label={STATUS_LABEL[i.status]} solid={i.status === 'accepted'} />
                  </View>
                  {i.status !== 'revoked' && (
                    <View style={[s.between, { paddingTop: 6 }]}>
                      <Pressable onPress={() => shareAdded(i.contact)} hitSlop={8}>
                        <Text style={[type.label, { color: colors.accent, fontSize: 11 }]}>Nhắn báo người thân</Text>
                      </Pressable>
                      <Pressable onPress={() => confirmRemove(i.id, i.contact || 'Người thân')} disabled={busy} hitSlop={8}>
                        <Text style={[type.label, { color: colors.danger, fontSize: 11 }]}>Gỡ khỏi gia đình</Text>
                      </Pressable>
                    </View>
                  )}
                </View>
              ))}
            </Card>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 32, gap: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  invite: { padding: 10, borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.soft },
  link: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
});