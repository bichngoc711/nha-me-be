
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Image, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, Card, Circle, IonName, Notice, ScreenHeader } from '../../components/ui';
import { colors, type } from '../../constants/theme';

type Props = {
  initialUri?: string;
  displayName?: string;
  onBack?: () => void;
  onSave?: (uri?: string) => void | Promise<void>;
};

export default function AvatarScreen({ initialUri, displayName = 'Mẹ', onBack, onSave }: Props) {
  const [uri, setUri] = useState<string | undefined>(initialUri);
  const [done, setDone] = useState(false);

  const pick = async (camera: boolean) => {
    const perm = camera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;

    const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.8 };
    const res = camera ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
    if (!res.canceled) {
      setUri(res.assets[0].uri);
      setDone(false);
    }
  };

  const options: { icon: IonName; label: string; desc: string; danger?: boolean; onPress: () => void }[] = [
    { icon: 'camera-outline', label: 'Chụp ảnh mới', desc: 'Sử dụng camera để chụp ảnh ngay', onPress: () => pick(true) },
    { icon: 'images-outline', label: 'Chọn từ thư viện ảnh', desc: 'Chọn ảnh có sẵn trong máy', onPress: () => pick(false) },
    { icon: 'trash-outline', label: 'Xóa ảnh hiện tại', desc: 'Quay về ảnh đại diện mặc định', danger: true, onPress: () => setUri(undefined) },
  ];

  return (
    <SafeAreaView style={s.safe}>
      <ScreenHeader title="Ảnh đại diện" onBack={onBack} />

      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        {done && <Notice text="Đã cập nhật ảnh đại diện thành công." />}

        <View style={s.center}>
          <Text style={[type.h2, { fontSize: 17 }]}>{displayName}</Text>
          <Text style={type.body}>Ảnh sẽ hiển thị trên hồ sơ của mẹ.</Text>

          <View style={s.bigRing}>
            {uri ? (
              <Image source={{ uri }} style={s.big} />
            ) : (
              <Circle size={180} bg={colors.tint}>
                <Ionicons name="person" size={84} color={colors.icon} />
              </Circle>
            )}
          </View>
          <Text style={[type.body, { fontSize: 11, textAlign: 'center' }]}>
            Nên chọn ảnh rõ mặt, đủ sáng để mọi người dễ nhận ra mẹ.
          </Text>
        </View>

        <Card style={{ paddingHorizontal: 12 }}>
          {options.map((o, i) => (
            <Pressable key={o.label} onPress={o.onPress} style={[s.row, i < options.length - 1 && s.divider]}>
              <Circle size={36} bg={o.danger ? colors.dangerBg : colors.tint}>
                <Ionicons name={o.icon} size={18} color={o.danger ? colors.danger : colors.icon} />
              </Circle>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[type.input, o.danger && { color: colors.danger }]}>{o.label}</Text>
                <Text style={[type.body, { fontSize: 11 }]}>{o.desc}</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={colors.muted} />
            </Pressable>
          ))}
        </Card>

        <View style={{ gap: 8 }}>
          <Button
            label="Lưu ảnh đại diện"
            icon="checkmark-circle-outline"
            onPress={async () => {
              try {
                await onSave?.(uri);
                setDone(true);
              } catch {
                setDone(false);
              }
            }}
          />
          <Button label="Chọn ảnh khác" icon="swap-horizontal-outline" outline onPress={() => pick(false)} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 32, gap: 16 },
  center: { alignItems: 'center', gap: 6 },
  bigRing: { marginVertical: 12, padding: 4, borderRadius: 999, borderWidth: 3, borderColor: colors.primary },
  big: { width: 180, height: 180, borderRadius: 999 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.border },
});