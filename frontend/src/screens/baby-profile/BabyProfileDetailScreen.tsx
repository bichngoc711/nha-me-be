import { Ionicons } from '@expo/vector-icons';
import { ReactNode } from 'react';
import { Image, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, type } from '../../constants/theme';
import { GENDER_LABEL, ageInMonths, formatDate, useBabyProfile } from './BabyProfileContext';
import { IconName, InfoBox, PrimaryButton, ScreenHeader, SoftButton, ui } from './components';

type Props = { onBack?: () => void; onEdit?: () => void };

function Row({ icon, label, children, last }: { icon: IconName; label: string; children: ReactNode; last?: boolean }) {
  return (
    <View style={[s.row, !last && s.rowDivider]}>
      <View style={s.rowLabel}>
        <Ionicons name={icon} size={16} color={colors.muted} />
        <Text style={type.body}>{label}</Text>
      </View>
      <View style={{ alignItems: 'flex-end', flexShrink: 1 }}>{children}</View>
    </View>
  );
}

function Stat({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  return (
    <View style={s.stat}>
      <View>
        <Text style={type.body}>{label}</Text>
        <Text style={type.label}>{value}</Text>
      </View>
      <View style={s.statIcon}>
        <Ionicons name={icon} size={15} color={colors.accent} />
      </View>
    </View>
  );
}

export default function BabyProfileDetailScreen({ onBack, onEdit }: Props) {
  const { profile } = useBabyProfile();
  if (!profile) return null;

  const { fullName, nickname, gender, birthDate, dueDate, avatarUri, bloodType, birthWeightKg } = profile;
  const value = (text: string) => <Text style={[type.label, { fontSize: 14, lineHeight: 20 }]}>{text}</Text>;

  return (
    <SafeAreaView style={ui.safe}>
      <ScrollView contentContainerStyle={ui.content} showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Hồ Sơ Của Bé" onBack={onBack} />

        <View style={[ui.center, { gap: 12 }]}>
          {avatarUri ? (
            <Image source={{ uri: avatarUri }} style={s.avatar} />
          ) : (
            <View style={[s.avatar, s.avatarEmpty]}>
              <Ionicons name="happy-outline" size={44} color={colors.primary} />
            </View>
          )}
          <View style={[ui.pill, s.nickPill]}>
            <Ionicons name="heart" size={12} color={colors.accent} />
            <Text style={[type.label, { color: colors.accent }]}>{nickname} yêu</Text>
          </View>
          <Text style={[type.h1, { fontSize: 26 }]}>{fullName}</Text>
        </View>

        <View style={ui.card}>
          <View style={s.cardHead}>
            <View style={s.cardTitle}>
              <View style={s.headIcon}>
                <Ionicons name="heart-outline" size={14} color={colors.accent} />
              </View>
              <Text style={type.h2}>Chi tiết bé yêu</Text>
            </View>
            <Pressable style={s.editChip} onPress={onEdit}>
              <Ionicons name="pencil" size={11} color={colors.accent} />
              <Text style={[type.label, { color: colors.accent }]}>Chỉnh sửa</Text>
            </Pressable>
          </View>

          <Row icon="person-outline" label="Họ và tên">{value(fullName)}</Row>
          <Row icon="male-female-outline" label="Giới tính">
            <View style={s.genderChip}>
              <Text style={[type.label, { color: colors.accent }]}>{GENDER_LABEL[gender]}</Text>
            </View>
          </Row>
          <Row icon="calendar-outline" label="Ngày sinh">
            {birthDate ? (
              <>
                {value(formatDate(birthDate))}
                <Text style={[type.body, { color: colors.accent }]}>Tròn {ageInMonths(birthDate)} tháng tuổi</Text>
              </>
            ) : (
              value('—')
            )}
          </Row>
          <Row icon="time-outline" label="Ngày dự sinh ban đầu" last>
            <Text style={type.input}>{dueDate ? formatDate(dueDate) : '—'}</Text>
          </Row>

          <View style={s.statRow}>
            <Stat icon="water-outline" label="Nhóm máu" value={bloodType ?? '—'} />
            <Stat icon="barbell-outline" label="Cân nặng sinh" value={birthWeightKg ? `${birthWeightKg} kg` : '—'} />
          </View>
        </View>

        <View style={[ui.card, { backgroundColor: colors.tint, gap: 12 }]}>
          <View style={s.cardTitle}>
            <View style={s.headIcon}>
              <Ionicons name="information-circle-outline" size={16} color={colors.accent} />
            </View>
            <Text style={type.label}>Thông tin này dùng để làm gì?</Text>
          </View>
          <Text style={type.bodyDark}>
            Hệ thống Nhà Mẹ Bé sử dụng ngày sinh và giới tính của con để tự động lập lịch tiêm chủng khoa học chuẩn,
            sau và so sánh dữ liệu tăng trưởng theo chuẩn WHO phù hợp nhất.
          </Text>
          <InfoBox icon="lock-closed-outline" style={{ backgroundColor: 'rgba(255,255,255,0.8)' }}>
            Dữ liệu sức khỏe của bé được bảo vệ và mã hóa, bạn tiếp có và cho thành viên gia đình được cấp quyền mới có
            thể xem.
          </InfoBox>
        </View>

        <View style={s.quote}>
          <Ionicons name="heart" size={14} color={colors.primary} />
          <Text style={[type.body, { fontStyle: 'italic', flex: 1, textAlign: 'center' }]}>
            Mỗi bước đi đầu đời của bé, luôn có mẹ và Nhà Mẹ Bé đồng hành.
          </Text>
        </View>

        <View style={{ gap: 10 }}>
          <PrimaryButton label="Chỉnh sửa hồ sơ" onPress={onEdit} />
          <SoftButton label="Quay lại" onPress={onBack} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  avatar: { width: 112, height: 112, borderRadius: 56, borderWidth: 4, borderColor: colors.surface },
  avatarEmpty: { backgroundColor: colors.tint, alignItems: 'center', justifyContent: 'center' },
  nickPill: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  cardTitle: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.tint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 9999,
    backgroundColor: colors.soft,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, gap: 12 },
  rowDivider: { borderBottomWidth: 1, borderBottomColor: colors.tint },
  rowLabel: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  genderChip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 9999, backgroundColor: colors.tint },
  statRow: { flexDirection: 'row', gap: 12, marginTop: 4 },
  stat: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderRadius: 16,
    backgroundColor: colors.soft,
  },
  statIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.tint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quote: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 8 },
});