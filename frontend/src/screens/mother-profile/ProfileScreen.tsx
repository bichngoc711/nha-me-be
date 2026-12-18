import { Ionicons } from '@expo/vector-icons';
import { ComponentProps, useState } from 'react';
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Card, ConfirmDialog, IconBubble, Pill, SectionHeader } from '../../components/ui';
import { Theme } from '../../constants/theme';
import { useStyles, useTheme } from '../../context/ThemeContext';
import { BabyProfile, GENDER_LABEL, ageLabel, useBabyProfile } from '../baby-profile/BabyProfileContext';
import { useFamily } from '../family/FamilyContext';
import ChangePasswordScreen from '../settings/ChangePasswordScreen';
import DisplaySettingsScreen from '../settings/DisplaySettingsScreen';
import LinkAccountScreen from './LinkAccountScreen';
import { PlatformIcon, SocialLink, SocialPlatform, openLink, useLinks } from './LinksContext';
import { useMother } from './MotherContext';
import { PolicyScreen, PrivacyScreen, TermsScreen } from '../settings/PrivacyScreens';
import SettingsScreen from '../settings/SettingsScreen';

type IonName = ComponentProps<typeof Ionicons>['name'];
type SharedBaby = { id: string; name: string; owner: string; age: string; date: string };

const PLATFORM_NAME: Record<SocialPlatform, string> = {
  facebook: 'Facebook',
  instagram: 'Instagram',
  zalo: 'Zalo',
  messenger: 'Messenger',
};

type Props = {
  onChangePassword?: (oldPassword: string, newPassword: string) => Promise<void>;
  onNavigate?: (key: string, params?: Record<string, string>) => void;
  onLogout?: () => void;
  counts?: { milestones: number; diaries: number };
  sharedBabies?: SharedBaby[];
};

type MenuItem = { emoji: string; label: string; route: string; badge?: string };
const buildSections = (
  babyCount: number,
  isMother: boolean,
  requestCount: number,
): { title: string; emoji: string; items: MenuItem[] }[] => [
  {
    title: 'Tài khoản',
    emoji: '🌸',
    items: [
      { emoji: '👩', label: 'Thông tin cá nhân', route: 'motherInfo' },
      ...(isMother
        ? [
            { emoji: '👶', label: 'Quản lý bé', route: 'manageBaby', badge: babyCount ? `${babyCount} bé` : undefined } as MenuItem,
            {
              emoji: '👨‍👩‍👧',
              label: 'Người thân của bé',
              route: 'invite',
              badge: requestCount > 0 ? `${requestCount} yêu cầu` : undefined,
            } as MenuItem,
          ]
        : []),
    ],
  },
];

const LOCAL_SCREENS = ['settings', 'changePassword', 'displaySettings', 'privacy', 'terms', 'policy'] as const;
type LocalScreen = (typeof LOCAL_SCREENS)[number];

const MenuRow = ({ emoji, label, badge, last, onPress }: MenuItem & { last?: boolean; onPress: () => void }) => {
  const { colors, type } = useTheme();
  const s = useStyles(makeStyles);
  return (
    <Pressable onPress={onPress} style={[s.menuRow, !last && s.menuDivider]}>
      <IconBubble emoji={emoji} size={36} bg={colors.soft} />
      <Text style={[type.input, { flex: 1 }]}>{label}</Text>
      {badge && <Pill label={badge} />}
      <Ionicons name="chevron-forward" size={16} color={colors.muted} />
    </Pressable>
  );
};


const LinkChip = ({ link, onOpen, onEdit }: { link: SocialLink; onOpen: () => void; onEdit: () => void }) => {
  const { colors, type } = useTheme();
  const s = useStyles(makeStyles);
  const label = link.displayName || link.username || PLATFORM_NAME[link.platform];
  return (
    <Pressable onPress={onOpen} onLongPress={onEdit} delayLongPress={400} style={s.linkChip}>
      <PlatformIcon platform={link.platform} size={18} />
      <Text style={[type.body, { fontSize: 11, color: colors.text, flexShrink: 1 }]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
};

const BabyCard = ({ b, active, onPress }: { b: BabyProfile; active: boolean; onPress: () => void }) => {
  const { colors, type } = useTheme();
  const s = useStyles(makeStyles);
  return (
    <Pressable onPress={onPress} style={[s.babyCard, active && { borderColor: colors.primary, borderWidth: 2 }]}>
      {active && (
        <View style={s.activeTag}>
          <Text style={[type.caption, { fontSize: 9, color: colors.onPrimary }]}>Đang hoạt động</Text>
        </View>
      )}
      {b.avatarUri ? (
        <Image source={{ uri: b.avatarUri }} style={s.babyAvatar} />
      ) : (
        <IconBubble emoji="👶" size={48} bg={colors.tint} />
      )}
      <Text style={[type.label, { color: colors.text, fontSize: 13 }]} numberOfLines={1}>
        {b.nickname || b.fullName}
      </Text>
      <Text style={type.body}>{ageLabel(b)}</Text>
      <Text style={[type.caption, { fontSize: 10 }]}>
        {[GENDER_LABEL[b.gender], b.birthWeightKg ? `${b.birthWeightKg} kg lúc sinh` : ''].filter(Boolean).join(' • ')}
      </Text>
    </Pressable>
  );
};

export default function ProfileScreen({ onNavigate, onLogout, onChangePassword, counts, sharedBabies = [] }: Props) {
  const { colors, type } = useTheme();
  const s = useStyles(makeStyles);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [screen, setScreen] = useState<LocalScreen | null>(null);
  const [linkEditor, setLinkEditor] = useState<{ id?: string } | null>(null);
  const { mother, role: userRole, roleReady } = useMother();
  const { links } = useLinks();
  const { babies, profile: activeBaby, switchBaby } = useBabyProfile();
  const { requests, connection } = useFamily();
  const go = (key: string, params?: Record<string, string>) => () => onNavigate?.(key, params);

  const isRelative = userRole === 'relative';
  const isMother = userRole === 'mother' || userRole === null;
  if (!roleReady) return <SafeAreaView style={s.safe} />;

  const name = mother?.fullName?.trim() || mother?.publicName?.trim() || (isRelative ? 'Người thân' : 'Mẹ');
  const role = isRelative ? 'Người thân' : activeBaby ? `Mẹ ${activeBaby.nickname || activeBaby.fullName}` : 'Mẹ';
  const since = mother?.createdAt
    ? `Tham gia từ ${String(mother.createdAt.getMonth() + 1).padStart(2, '0')}/${mother.createdAt.getFullYear()}`
    : '';
  const daysTogether = mother?.createdAt
    ? Math.max(1, Math.floor((Date.now() - mother.createdAt.getTime()) / 86400000))
    : 0;

  const stats = isRelative
    ? [
        { value: String(daysTogether), label: 'Ngày đồng hành' },
        { value: String(connection.status === 'approved' ? connection.permissions.length : 0), label: 'Mục được xem' },
      ]
    : [
        { value: String(daysTogether), label: 'Ngày đồng hành' },
        { value: String(counts?.milestones ?? 0), label: 'Cột mốc' },
        { value: String(counts?.diaries ?? 0), label: 'Nhật ký' },
      ];

  const sections = buildSections(babies.length, isMother, requests.length);

  const conn =
    connection.status === 'approved'
      ? { title: 'Đã kết nối với mẹ', desc: 'Bạn xem được các mục mẹ cho phép.', pill: 'Đã kết nối' }
      : connection.status === 'pending'
        ? { title: 'Đang chờ mẹ duyệt', desc: `Đã gửi yêu cầu tới ${connection.motherContact}.`, pill: 'Chờ duyệt' }
        : { title: 'Chưa kết nối với mẹ', desc: 'Nhập SĐT/email của mẹ hoặc chờ mẹ gửi lời mời.', pill: 'Chưa kết nối' };

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        <Card style={{ padding: 16, gap: 14 }}>
          <View style={s.cardActions}>
            <Pressable onPress={go('notifications')} style={s.iconBtn} hitSlop={6}>
              <Ionicons name="notifications-outline" size={18} color={colors.accent} />
            </Pressable>
            <Pressable onPress={() => setScreen('settings')} style={s.iconBtn} hitSlop={6}>
              <Ionicons name="settings-outline" size={18} color={colors.accent} />
            </Pressable>
          </View>

          <View style={[s.row, { gap: 12, paddingRight: 84 }]}>
            <View style={s.avatarRing}>
              {mother?.avatarUri ? (
                <Image source={{ uri: mother.avatarUri }} style={s.avatar} />
              ) : (
                <IconBubble emoji="👩" size={60} bg={colors.tint} style={{ borderWidth: 0 }} />
              )}
              <View style={s.avatarBadge}>
                <Ionicons name="heart" size={10} color={colors.surface} />
              </View>
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[type.h2, { fontSize: 17, lineHeight: 24 }]} numberOfLines={1}>{name}</Text>
              {!!mother?.publicName && (
                <Text style={[type.body, { fontSize: 11 }]} numberOfLines={1}>@{mother.publicName}</Text>
              )}
              <View style={[s.row, { gap: 6 }]}>
                <Pill label={role} solid />
                {!!since && <Text style={[type.body, { fontSize: 11 }]}>{since}</Text>}
              </View>
            </View>
          </View>

          <View style={[s.row, s.stats]}>
            {stats.map((st, i) => (
              <View key={st.label} style={[s.stat, i > 0 && s.statDivider]}>
                <Text style={s.statValue}>{st.value}</Text>
                <Text style={[type.body, { fontSize: 10 }]}>{st.label}</Text>
              </View>
            ))}
          </View>

          <View style={{ gap: 6 }}>
            <View style={s.linkWrap}>
              {links.map((l) => (
                <LinkChip
                  key={l.id}
                  link={l}
                  onOpen={() => openLink(l)}
                  onEdit={() => setLinkEditor({ id: l.id })}
                />
              ))}
              <Pressable onPress={() => setLinkEditor({})} style={[s.linkChip, s.linkAdd]} hitSlop={6}>
                <Ionicons name="add" size={13} color={colors.accent} />
                <Text style={s.linkText}>Thêm</Text>
              </Pressable>
            </View>
            {links.length > 0 && (
              <Text style={[type.body, { fontSize: 10, color: colors.muted }]}>Nhấn giữ để sửa liên kết</Text>
            )}
          </View>

          <Button label="Chỉnh sửa thông tin cá nhân" emoji="✏️" onPress={go('editProfile')} />
        </Card>

        {isRelative ? (
          <View style={{ gap: 8 }}>
            <SectionHeader title="Kết nối với mẹ" emoji="🫶" />
            <Card style={{ padding: 16, gap: 12 }}>
              <View style={[s.row, { gap: 10 }]}>
                <IconBubble emoji="👨‍👩‍👧" size={40} bg={colors.soft} />
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={[type.label, { color: colors.text, fontSize: 13 }]}>{conn.title}</Text>
                  <Text style={type.body}>{conn.desc}</Text>
                </View>
                <Pill label={conn.pill} solid={connection.status === 'approved'} />
              </View>
              {connection.status !== 'approved' && (
                <Button
                  label={connection.status === 'pending' ? 'Xem yêu cầu đã gửi' : 'Nhập SĐT/email của mẹ'}
                  icon="person-add-outline"
                  outline
                  onPress={go('familyConnect')}
                />
              )}
            </Card>
          </View>
        ) : isMother ? (
          <View style={{ gap: 8 }}>
            <SectionHeader
              title="Hồ sơ của bé"
              emoji="👶"
              right={
                <Pressable onPress={go('addBaby')} style={s.row} hitSlop={8}>
                  <Ionicons name="add" size={14} color={colors.accent} />
                  <Text style={s.linkText}>Thêm bé</Text>
                </Pressable>
              }
            />
            {babies.length === 0 ? (
              <Card style={{ padding: 16, gap: 10, alignItems: 'center' }}>
                <IconBubble emoji="🍼" size={56} bg={colors.soft} />
                <Text style={[type.body, { textAlign: 'center' }]}>Mẹ chưa tạo hồ sơ cho bé nào.</Text>
                <Button label="Tạo hồ sơ cho bé" icon="add" onPress={go('addBaby')} />
              </Card>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingTop: 8 }}>
                {babies.map((b) => (
                  <BabyCard
                    key={b.id}
                    b={b}
                    active={b.id === activeBaby?.id && babies.length > 1}
                    onPress={() => switchBaby(b.id)}
                  />
                ))}
              </ScrollView>
            )}
          </View>
        ) : null}

        {sharedBabies.length > 0 && (
          <View style={{ gap: 8 }}>
            <SectionHeader title="Các bé khác trong gia đình" emoji="🧸" />
            <Card style={{ padding: 12, gap: 10 }}>
              {sharedBabies.map((b) => (
                <View key={b.id} style={s.otherBaby}>
                  <View style={[s.row, { gap: 10 }]}>
                    <IconBubble emoji="👶" size={40} bg={colors.tint} />
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={[type.label, { color: colors.text, fontSize: 13 }]}>{b.name}</Text>
                      <Text style={type.body}>{b.owner} • {b.age}</Text>
                    </View>
                    <Pill label="Chỉ xem" />
                  </View>
                  <View style={[s.between, s.divider, { marginTop: 8, paddingTop: 6 }]}>
                    <Text style={[type.body, { fontSize: 10 }]}>Ngày sinh: {b.date}</Text>
                    <Pressable onPress={go('babyShared')} style={s.row} hitSlop={8}>
                      <Text style={s.linkText}>Chuyển sang bé</Text>
                      <Ionicons name="chevron-forward" size={12} color={colors.accent} />
                    </Pressable>
                  </View>
                </View>
              ))}
              <Button label="Quản lý thông tin tài khoản" icon="shield-outline" outline onPress={go('accountManage')} />
            </Card>
          </View>
        )}

        {sections.map((sec) => (
          <View key={sec.title} style={{ gap: 8 }}>
            <SectionHeader title={sec.title} emoji={sec.emoji} />
            <Card style={{ paddingHorizontal: 12 }}>
              {sec.items.map((it, i) => (
                <MenuRow key={it.route} {...it} last={i === sec.items.length - 1} onPress={() => ((LOCAL_SCREENS as readonly string[]).includes(it.route) ? setScreen(it.route as LocalScreen) : onNavigate?.(it.route))} />
              ))}
            </Card>
          </View>
        ))}

        <View style={{ gap: 8 }}>
          <Button
            label="Đăng xuất"
            icon="log-out-outline"
            onPress={() => setConfirmLogout(true)}
          />
          <Pressable onPress={go('deleteAccount')} style={s.dangerBtn}>
            <Text style={s.dangerText}>Xóa tài khoản</Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* Cài đặt và các màn con (quay lại thì về Cài đặt) */}
      <Modal
        visible={!!screen}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => setScreen(screen === 'settings' ? null : 'settings')}
      >
        {screen === 'settings' && (
          <SettingsScreen onBack={() => setScreen(null)} onOpen={(r) => setScreen(r)} />
        )}
        {screen === 'changePassword' && (
          <ChangePasswordScreen onBack={() => setScreen('settings')} onSubmit={onChangePassword} />
        )}
        {screen === 'displaySettings' && <DisplaySettingsScreen onBack={() => setScreen('settings')} />}
        {screen === 'privacy' && (
          <PrivacyScreen
            onBack={() => setScreen('settings')}
            onOpenFamily={
              isMother
                ? () => {
                    setScreen(null);
                    onNavigate?.('invite');
                  }
                : undefined
            }
            onDeleteAccount={() => {
              setScreen(null);
              onNavigate?.('deleteAccount');
            }}
          />
        )}
        {screen === 'terms' && <TermsScreen onBack={() => setScreen('settings')} />}
        {screen === 'policy' && <PolicyScreen onBack={() => setScreen('settings')} />}
      </Modal>

      {/* Thêm / sửa liên kết */}
      <Modal
        visible={!!linkEditor}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => setLinkEditor(null)}
      >
        {linkEditor && <LinkAccountScreen linkId={linkEditor.id} onBack={() => setLinkEditor(null)} />}
      </Modal>

      <ConfirmDialog
        visible={confirmLogout}
        emoji="👋"
        title="Đăng xuất?"
        message={
          isRelative
            ? 'Bạn có chắc chắn muốn tạm đăng xuất khỏi ứng dụng này không?'
            : 'Mẹ có chắc chắn muốn tạm đăng xuất khỏi ứng dụng này không?'
        }
        note={
          isRelative
            ? 'Quyền xem mẹ đã cấp vẫn được giữ, bạn có thể đăng nhập lại bất cứ lúc nào.'
            : 'Dữ liệu của bé vẫn được lưu an toàn, mẹ có thể đăng nhập lại bất cứ lúc nào.'
        }
        confirmLabel="Đăng xuất tài khoản"
        cancelLabel="Ở lại cùng Nhà Mẹ Bé"
        onCancel={() => setConfirmLogout(false)}
        onConfirm={() => {
          setConfirmLogout(false);
          onLogout?.();
        }}
      />
    </SafeAreaView>
  );
}

const makeStyles = ({ colors, shadow, type, radius, isDark }: Theme) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.bg },
    content: { padding: 16, paddingTop: 12, paddingBottom: 32, gap: 16 },

    row: { flexDirection: 'row', alignItems: 'center' },
    between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    divider: { borderTopWidth: 1, borderTopColor: colors.border },
    linkText: { ...type.label, color: colors.accent, fontSize: 12 },

    cardActions: { position: 'absolute', top: 12, right: 12, flexDirection: 'row', gap: 8, zIndex: 1 },
    iconBtn: {
      width: 36, height: 36, borderRadius: radius.pill, backgroundColor: colors.surface,
      borderWidth: 1, borderColor: colors.border,
      alignItems: 'center', justifyContent: 'center', ...shadow.soft,
    },

    avatarRing: { padding: 2, borderRadius: radius.pill, borderWidth: 2, borderColor: colors.primary },
    avatar: { width: 60, height: 60, borderRadius: radius.pill },
    avatarBadge: {
      position: 'absolute', right: -2, bottom: -2, width: 20, height: 20, borderRadius: radius.pill,
      backgroundColor: colors.icon, borderWidth: 2, borderColor: colors.surface,
      alignItems: 'center', justifyContent: 'center',
    },

    stats: { borderRadius: radius.md, backgroundColor: colors.soft, paddingVertical: 12 },
    stat: { flex: 1, alignItems: 'center', gap: 2 },
    statDivider: { borderLeftWidth: 1, borderLeftColor: colors.border },
    statValue: { ...type.h2, fontSize: 18, lineHeight: 24, color: colors.accent },

    linkWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
    linkChip: {
      flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 5,
      maxWidth: 160, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    linkAdd: { borderStyle: 'dashed', borderColor: colors.accent },

    babyCard: {
      width: 150, alignItems: 'center', gap: 4, padding: 14, borderRadius: radius.lg,
      backgroundColor: colors.surface, borderWidth: isDark ? 1 : 0, borderColor: colors.border, ...shadow.card,
    },
    babyAvatar: { width: 48, height: 48, borderRadius: radius.pill },
    activeTag: {
      position: 'absolute', top: -8, backgroundColor: colors.primary,
      paddingHorizontal: 8, paddingVertical: 2, borderRadius: radius.pill,
    },

    otherBaby: { padding: 10, borderRadius: radius.md, backgroundColor: colors.soft },

    menuRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
    menuDivider: { borderBottomWidth: 1, borderBottomColor: colors.border },

    dangerBtn: { height: 44, alignItems: 'center', justifyContent: 'center' },
    dangerText: { ...type.button, color: colors.danger },
  });