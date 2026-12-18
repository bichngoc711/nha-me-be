import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { adminApi } from '../../api/adminApi';
import { getErrorMessage } from '../../api/client';
import { Card, layout, Link } from '../../components/common';
import { FormScreen, Notice, Section } from '../../components/form';
import { colors, type } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';

const ITEMS = [
  { route: '/admin/vaccine', emoji: '💉', title: 'Gợi ý tiêm chủng', sub: 'Tìm, lọc theo tuổi, thêm / sửa / xóa mũi tiêm' },
  { route: '/admin/growth', emoji: '📏', title: 'Cân nặng & chiều cao chuẩn', sub: 'Bảng tham chiếu WHO theo tháng tuổi và giới tính' },
];

export default function AdminHomeScreen({ onBack: _ }: { onBack?: () => void }) {
  const router = useRouter();
  const { logout } = useAuth();
  const [stats, setStats] = useState<[string, number][] | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(async () => {
    setErr(null);
    try {
      const [vaccines, male, female] = await Promise.all([adminApi.vaccines(), adminApi.who('male'), adminApi.who('female')]);
      setStats([
        ['Loại vắc xin', vaccines.length],
        ['Mũi tiêm khuyến nghị', vaccines.reduce((n, v) => n + v.injections.length, 0)],
        ['Vắc xin chưa có mũi nào', vaccines.filter((v) => v.injections.length === 0).length],
        ['Mốc chuẩn WHO bé trai', male.length],
        ['Mốc chuẩn WHO bé gái', female.length],
      ]);
    } catch (e) {
      setErr(getErrorMessage(e));
    }
  }, []);
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const out = () =>
    Alert.alert('Đăng xuất?', 'Bạn sẽ thoát khỏi tài khoản quản trị.', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Đăng xuất',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/auth/login' as never);
        },
      },
    ]);

  return (
    <FormScreen title="Quản trị">
      <Text style={type.body}>Dữ liệu ở đây áp dụng cho toàn bộ người dùng ứng dụng.</Text>
      <Section icon="stats-chart-outline" title="Tổng quan dữ liệu">
        {!!err && <Notice tone="warn">{err}</Notice>}
        {!stats && !err && <Text style={type.body}>Đang tải...</Text>}
        {stats?.map(([label, n]) => (
          <View key={label} style={layout.between}>
            <Text style={type.body}>{label}</Text>
            <Text style={type.label}>{n}</Text>
          </View>
        ))}
        <Link label="Tải lại" onPress={load} />
      </Section>
      {ITEMS.map((i) => (
        <Pressable key={i.route} onPress={() => router.push(i.route as never)}>
          <Card style={[layout.row, { padding: 14, gap: 12 }]}>
            <Text style={{ fontSize: 28 }}>{i.emoji}</Text>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[type.h2, { fontSize: 15 }]}>{i.title}</Text>
              <Text style={type.body}>{i.sub}</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={colors.accent} />
          </Card>
        </Pressable>
      ))}
      <Pressable onPress={out} style={[layout.row, { justifyContent: 'center', gap: 6, padding: 12 }]}>
        <Ionicons name="log-out-outline" size={18} color={colors.accent} />
        <Text style={[type.label, { color: colors.accent }]}>Đăng xuất</Text>
      </Pressable>
    </FormScreen>
  );
}
