import { Ionicons } from '@expo/vector-icons';
import { Image, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, shadow, type } from '../../constants/theme';
import { GENDER_LABEL, ageInMonths, useBabyProfile } from './BabyProfileContext';
import { IconName, InfoBox, PrimaryButton, ui } from './components';

type Props = { onStart?: () => void; onExplore?: () => void };

const FEATURES: { icon: IconName; title: string; tag: string; desc: string }[] = [
  {
    icon: 'medkit-outline',
    title: 'Lịch tiêm chủng',
    tag: 'Bộ Y Tế',
    desc: 'Tự động nhắc lịch các mũi tiêm định kỳ chuẩn Bộ Y tế, không lo bỏ sót ngày hẹn quan trọng của bé.',
  },
  {
    icon: 'stats-chart-outline',
    title: 'Theo dõi tăng trưởng',
    tag: 'Chuẩn WHO',
    desc: 'Cập nhật cân nặng, chiều cao nhanh chóng với biểu đồ trực quan, theo dõi sát sao từng mốc phát triển.',
  },
  {
    icon: 'book-outline',
    title: 'Nhật ký chăm con',
    tag: 'Khoảnh khắc',
    desc: 'Lưu giữ những nụ cười đầu đời đáng nhớ nhất.',
  },
];

export default function SetupSuccessScreen({ onStart, onExplore }: Props) {
  const { profile } = useBabyProfile();
  if (!profile) return null;

  const name = profile.nickname || profile.fullName;
  const age = profile.birthDate ? `${ageInMonths(profile.birthDate)} tháng tuổi` : 'Chưa chào đời';

  return (
    <SafeAreaView style={ui.safe}>
      <ScrollView contentContainerStyle={[ui.content, { paddingTop: 24 }]} showsVerticalScrollIndicator={false}>
        <View style={s.badge}>
          <Ionicons name="checkmark" size={32} color={colors.onPrimary} />
        </View>

        <View style={[ui.center, { gap: 8 }]}>
          <View style={ui.pill}>
            <Text style={[type.label, { color: colors.accent }]}>Sẵn sàng đồng hành cùng mẹ</Text>
          </View>
          <Text style={[type.h1, { textAlign: 'center' }]}>Thiết lập thành công!</Text>
          <Text style={[type.bodyDark, { textAlign: 'center', maxWidth: 300 }]}>
            Hồ sơ của {name} đã được tạo xong và sẵn sàng lưu lại từng bước trưởng thành đầu đời.
          </Text>
        </View>


        <View style={s.miniCard}>
          {profile.avatarUri ? (
            <Image source={{ uri: profile.avatarUri }} style={s.miniAvatar} />
          ) : (
            <View style={[s.miniAvatar, s.miniAvatarEmpty]}>
              <Ionicons name="happy-outline" size={26} color={colors.primary} />
            </View>
          )}
          <View style={{ flex: 1 }}>
            <Text style={type.h2}>{name}</Text>
            <Text style={type.body}>
              {age} · {GENDER_LABEL[profile.gender]}
            </Text>
          </View>
          <View style={s.status}>
            <View style={s.dot} />
            <Text style={type.caption}>Đang hoạt động</Text>
          </View>
        </View>

        <View style={s.sectionHead}>
          <Text style={[type.label, s.upper]}>3 tiện ích cốt lõi</Text>
          <Text style={type.caption}>Đã đồng bộ</Text>
        </View>

        {FEATURES.map((f) => (
          <View key={f.title} style={s.feature}>
            <View style={s.featureIcon}>
              <Ionicons name={f.icon} size={20} color={colors.icon} />
            </View>
            <View style={{ flex: 1, gap: 3 }}>
              <View style={s.featureTop}>
                <Text style={[type.label, { fontSize: 14, lineHeight: 20 }]}>{f.title}</Text>
                <View style={s.tag}>
                  <Text style={[type.body, { color: colors.accent, lineHeight: 16 }]}>{f.tag}</Text>
                </View>
              </View>
              <Text style={type.body}>{f.desc}</Text>
            </View>
          </View>
        ))}

        <InfoBox icon="shield-checkmark-outline">
          Dữ liệu của {name} được bảo mật tuyệt đối và tự động sao lưu an toàn trên đám mây gia đình.
        </InfoBox>

        <View style={{ gap: 10 }}>
          <PrimaryButton label="Bắt đầu sử dụng ngay" icon="arrow-forward" onPress={onStart} />
       
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  badge: {
    alignSelf: 'center',
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 8,
    borderColor: colors.tint,
  },
  miniCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    ...shadow.soft,
  },
  miniAvatar: { width: 56, height: 56, borderRadius: 28 },
  miniAvatarEmpty: { backgroundColor: colors.tint, alignItems: 'center', justifyContent: 'center' },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 9999,
    backgroundColor: colors.tint,
  },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.accent },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 4 },
  upper: { textTransform: 'uppercase', letterSpacing: 0.7 },
  feature: {
    flexDirection: 'row',
    gap: 14,
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    ...shadow.soft,
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: colors.tint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tag: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 9999, backgroundColor: colors.soft },
});