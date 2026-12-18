import { useState } from 'react';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, Card, Circle, ConfirmDialog, Field, ScreenHeader } from '../../components/ui';
import { colors, type } from '../../constants/theme';
import { PlatformIcon, SocialPlatform, useLinks } from './LinksContext';

type Platform = Exclude<SocialPlatform, 'facebook'>;

const PLATFORMS: { key: Platform; label: string; sub: string; urlHint: string }[] = [
  { key: 'zalo', label: 'Zalo', sub: 'Ưu tiên khuyên dùng', urlHint: 'https://zalo.me/0912345678' },
  { key: 'messenger', label: 'Messenger', sub: 'Facebook', urlHint: 'https://m.me/username' },
  { key: 'instagram', label: 'Instagram', sub: 'Hình ảnh & Clip', urlHint: 'https://instagram.com/username' },
];

type Props = {
  onBack?: () => void;
  linkId?: string;
};

export default function LinkAccountScreen({ onBack, linkId }: Props) {
  const { links, saveLink, removeLink } = useLinks();
  const existing = linkId ? links.find((l) => l.id === linkId) : undefined;

  const [platform, setPlatform] = useState<Platform>((existing?.platform as Platform) ?? 'zalo');
  const [displayName, setDisplayName] = useState(existing?.displayName ?? '');
  const [url, setUrl] = useState(existing?.url ?? '');
  const [username, setUsername] = useState(existing?.username ?? '');
  const [confirmRemove, setConfirmRemove] = useState(false);

  const current = PLATFORMS.find((p) => p.key === platform)!;
  const valid = url.trim().length > 0;

  const submit = () => {
    saveLink({
      id: existing?.id,
      platform,
      displayName: displayName.trim(),
      url: url.trim(),
      username: username.trim(),
    });
    onBack?.();
  };

  return (
    <SafeAreaView style={s.safe}>
      <ScreenHeader title="Liên kết" onBack={onBack} />

      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {/* Chọn nền tảng */}
        <View style={{ gap: 8 }}>
          <Text style={type.label}>Chọn nền tảng</Text>
          <View style={s.row}>
            {PLATFORMS.map((p) => {
              const active = p.key === platform;
              return (
                <Pressable key={p.key} onPress={() => setPlatform(p.key)} style={[s.platform, active && s.platformActive]}>
                  <PlatformIcon platform={p.key} size={34} />
                  <Text style={[type.label, { color: colors.text }]}>{p.label}</Text>
                  <Text style={[type.body, { fontSize: 9, textAlign: 'center' }]}>{p.sub}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <Card style={{ padding: 16, gap: 14 }}>
          <Field
            label="Tên hiển thị (tùy chọn)"
            placeholder="VD: Mẹ Bắp Sau Thảo"
            value={displayName}
            onChangeText={setDisplayName}
            hint="Tên hiển thị của liên kết trên hồ sơ của mẹ."
          />
          <Field
            label="Đường dẫn trang cá nhân"
            icon="link-outline"
            placeholder={current.urlHint}
            value={url}
            onChangeText={setUrl}
            autoCapitalize="none"
            keyboardType="url"
            hint="Mẹ sao chép link trang cá nhân từ ứng dụng rồi dán vào đây."
          />
          <Field
            label="Tên người dùng (tùy chọn)"
            placeholder="@thanhthaomommy"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
          />
        </Card>

        <View style={{ gap: 8 }}>
          <Button label="Lưu liên kết" icon="save-outline" disabled={!valid} onPress={submit} />
          <Button label="Hủy" outline onPress={onBack} />
          {existing && (
            <Pressable onPress={() => setConfirmRemove(true)} style={s.remove}>
              <Text style={[type.button, { color: colors.danger }]}>Xóa liên kết</Text>
            </Pressable>
          )}
        </View>
      </ScrollView>

      {/* Popup xác nhận xóa liên kết */}
      <ConfirmDialog
        visible={confirmRemove}
        danger
        icon="unlink-outline"
        title="Xóa liên kết?"
        message="Mẹ có chắc chắn muốn xóa liên kết này không? Liên kết này sẽ biến mất khỏi hồ sơ của mẹ."
        confirmLabel="Xóa liên kết"
        cancelLabel="Hủy & Giữ lại"
        onCancel={() => setConfirmRemove(false)}
        onConfirm={() => {
          setConfirmRemove(false);
          if (existing) removeLink(existing.id);
          onBack?.();
        }}
      >
        {existing && (
          <View style={s.preview}>
            <Circle size={32} bg={colors.tint}>
              <PlatformIcon platform={existing.platform} size={20} />
            </Circle>
            <View style={{ flex: 1 }}>
              <Text style={[type.label, { color: colors.text }]}>{existing.displayName || existing.username}</Text>
              <Text style={[type.body, { fontSize: 10 }]} numberOfLines={1}>{existing.url}</Text>
            </View>
          </View>
        )}
      </ConfirmDialog>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 32, gap: 16 },
  row: { flexDirection: 'row', gap: 8 },
  platform: { flex: 1, alignItems: 'center', gap: 4, paddingVertical: 12, paddingHorizontal: 6, borderRadius: 14, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  platformActive: { borderColor: colors.primary, borderWidth: 2, backgroundColor: colors.soft },
  remove: { height: 44, alignItems: 'center', justifyContent: 'center' },
  preview: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: 12, backgroundColor: colors.soft, alignSelf: 'stretch' },
});