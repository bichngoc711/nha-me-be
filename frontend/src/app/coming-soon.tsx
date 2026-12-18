import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { colors } from '../constants/theme';

export default function ComingSoon() {
  const router = useRouter();
  return (
    <SafeAreaView style={s.safe}>
      <View style={s.box}>
        <Ionicons name="construct-outline" size={56} color={colors.primary} />
        <Text style={s.title}>Tính năng đang hoàn thiện</Text>
        <Text style={s.desc}>Mục này sẽ sớm có mặt trong bản cập nhật tiếp theo.</Text>
        <Pressable style={s.btn} onPress={() => router.back()}>
          <Text style={s.btnText}>Quay lại</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  box: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  title: { fontSize: 18, fontWeight: '700', color: colors.text, textAlign: 'center' },
  desc: { fontSize: 13, color: colors.muted, textAlign: 'center' },
  btn: { marginTop: 8, backgroundColor: colors.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 999 },
  btnText: { color: '#fff', fontWeight: '700' },
});
