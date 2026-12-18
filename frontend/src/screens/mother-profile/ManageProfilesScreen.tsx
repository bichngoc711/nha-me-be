import { Ionicons } from '@expo/vector-icons';
import { ReactNode, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Image,
  PanResponder,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { accountApi } from '../../api/accountApi';
import { getErrorMessage } from '../../api/client';
import { familyApi } from '../../api/familyApi';
import { Button, Card, Circle, ConfirmDialog, Pill, ScreenHeader, SectionHeader } from '../../components/ui';
import { colors, type } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { BabyProfile, GENDER_LABEL, ageLabel, useBabyProfile } from '../baby-profile/BabyProfileContext';
import { useFamily } from '../family/FamilyContext';

type Props = {
  onBack?: () => void;
  onNavigate?: (key: string, id?: string) => void;
  onLogout?: () => void;
};

const babyName = (b?: BabyProfile | null) => (b ? b.nickname || b.fullName : 'bé');

const BabyRow = ({ b, active, onPress, onSwitch }: { b: BabyProfile; active: boolean; onPress: () => void; onSwitch: () => void }) => (
  <Pressable onPress={onPress} style={[s.babyRow, active && s.babyActive]}>
    {b.avatarUri ? (
      <Image source={{ uri: b.avatarUri }} style={s.avatar} />
    ) : (
      <Circle size={44} bg={colors.tint}>
        <Ionicons name="happy-outline" size={24} color={colors.icon} />
      </Circle>
    )}
    <View style={{ flex: 1, gap: 2 }}>
      <View style={[s.row, { gap: 6 }]}>
        <Text style={[type.label, { color: colors.text, fontSize: 13 }]} numberOfLines={1}>
          {b.nickname || b.fullName}
        </Text>
        {active && <Pill label="Đang chọn" solid />}
      </View>
      <Text style={type.body}>
        {ageLabel(b)} • {GENDER_LABEL[b.gender]}
      </Text>
      <Text style={[type.body, { fontSize: 10 }]}>Mẹ (chủ hồ sơ)</Text>
    </View>
    {active ? (
      <Ionicons name="checkmark-circle" size={20} color={colors.accent} />
    ) : (
      <Pressable onPress={onSwitch} hitSlop={8} style={s.switchBtn}>
        <Text style={[type.caption, { fontSize: 10 }]}>Chuyển</Text>
      </Pressable>
    )}
  </Pressable>
);

const ACTION_W = 72;

const SwipeToDelete = ({ children, onDelete }: { children: ReactNode; onDelete: () => void }) => {
  const x = useRef(new Animated.Value(0)).current;
  const open = useRef(false);

  const snap = (to: number) => {
    open.current = to !== 0;
    cur.current = to;
    Animated.spring(x, { toValue: to, useNativeDriver: true, bounciness: 0 }).start();
  };

  const cur = useRef(0);

  const settle = () => snap(cur.current < -ACTION_W / 2 ? -ACTION_W : 0);

  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 8 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
      onPanResponderTerminationRequest: () => false,
      onPanResponderMove: (_, g) => {
        const base = open.current ? -ACTION_W : 0;
        const v = Math.max(-ACTION_W, Math.min(0, base + g.dx));
        cur.current = v;
        x.setValue(v);
      },
      onPanResponderRelease: settle,
      onPanResponderTerminate: settle,
    }),
  ).current;

  return (
    <View>
      <View style={s.deleteBehind}>
        <Pressable
          onPress={() => {
            snap(0);
            onDelete();
          }}
          style={s.deleteBtn}
        >
          <Ionicons name="trash-outline" size={22} color="#fff" />
        </Pressable>
      </View>
      <Animated.View style={{ transform: [{ translateX: x }] }} {...pan.panHandlers}>
        {children}
      </Animated.View>
    </View>
  );
};

export default function ManageProfilesScreen({ onBack, onNavigate, onLogout }: Props) {
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [confirmDeleteAccount, setConfirmDeleteAccount] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [babyToDelete, setBabyToDelete] = useState<BabyProfile | null>(null);
  const { babies, profile, switchBaby, deleteProfile } = useBabyProfile();
  const { invites } = useFamily();
  const { userId } = useAuth();

  const connected = invites.filter((i) => i.status === 'accepted').length;

  const familyDesc =
    connected === 0 ? 'Thêm ba, ông bà để cùng theo dõi bé.' : `${connected} người thân đang theo dõi bé`;

  return (
    <SafeAreaView style={s.safe}>
      <ScreenHeader title="Quản lý hồ sơ" onBack={onBack} />

      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        <View style={{ gap: 8 }}>
          <SectionHeader
            title={`Hồ sơ của bé (${babies.length})`}
            right={
              <Pressable onPress={() => onNavigate?.('addBaby')} style={s.row} hitSlop={8}>
                <Ionicons name="add" size={14} color={colors.accent} />
                <Text style={[type.label, { color: colors.accent, fontSize: 12 }]}>Thêm bé</Text>
              </Pressable>
            }
          />
          <Card style={{ padding: 12, gap: 10 }}>
            {babies.length === 0 ? (
              <Text style={[type.body, { textAlign: 'center', paddingVertical: 8 }]}>Mẹ chưa tạo hồ sơ cho bé nào.</Text>
            ) : (
              babies.map((b) => (
                <SwipeToDelete key={b.id} onDelete={() => setBabyToDelete(b)}>
                  <BabyRow
                    b={b}
                    active={b.id === profile?.id}
                    onPress={() => onNavigate?.('babyProfile', b.id)}
                    onSwitch={() => switchBaby(b.id)}
                  />
                </SwipeToDelete>
              ))
            )}
          </Card>
        </View>

        <Card style={{ padding: 14, gap: 10, backgroundColor: colors.soft }}>
          <View style={[s.row, { gap: 10 }]}>
            <Circle size={36} bg={colors.tint}>
              <Ionicons name="people-outline" size={18} color={colors.icon} />
            </Circle>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[type.label, { color: colors.text, fontSize: 13 }]}>Người thân của bé</Text>
              <Text style={type.body}>{familyDesc}</Text>
            </View>
          </View>
          <Button label="Thêm người thân" icon="person-add-outline" outline onPress={() => onNavigate?.('invite')} />
        </Card>

        <Button label="Đăng xuất tài khoản" icon="log-out-outline" onPress={() => setConfirmLogout(true)} />
        <Button label="Xóa tài khoản" icon="trash-outline" outline onPress={() => setConfirmDeleteAccount(true)} />
      </ScrollView>

      <ConfirmDialog
        visible={confirmLogout}
        icon="log-out-outline"
        title="Đăng xuất?"
        message="Mẹ có chắc chắn muốn đăng xuất khỏi ứng dụng này không?"
        note="Dữ liệu của bé vẫn được lưu an toàn, mẹ có thể đăng nhập lại bất cứ lúc nào."
        confirmLabel="Đăng xuất tài khoản"
        cancelLabel="Ở lại cùng Nhà Mẹ Bé"
        onCancel={() => setConfirmLogout(false)}
        onConfirm={() => {
          setConfirmLogout(false);
          onLogout?.();
        }}
      />

      <ConfirmDialog
        visible={confirmDeleteAccount}
        icon="trash-outline"
        title="Xóa tài khoản?"
        message="Mẹ có chắc muốn xóa vĩnh viễn tài khoản này không?"
        note="Toàn bộ hồ sơ mẹ, hồ sơ bé, nhật ký, tăng trưởng và lịch tiêm sẽ bị xóa và không thể khôi phục."
        confirmLabel={deleting ? 'Đang xóa...' : 'Xóa tài khoản'}
        cancelLabel="Giữ lại"
        onCancel={() => {
          if (!deleting) setConfirmDeleteAccount(false);
        }}
        onConfirm={async () => {
          if (!userId || deleting) return;
          setDeleting(true);
          try {
            await accountApi.deleteAccount(String(userId));
            await familyApi.forgetUser(String(userId)).catch(() => {});
            setConfirmDeleteAccount(false);
            onLogout?.();
          } catch (e) {
            setConfirmDeleteAccount(false);
            Alert.alert('Không xóa được tài khoản', getErrorMessage(e));
          } finally {
            setDeleting(false);
          }
        }}
      />

      <ConfirmDialog
        visible={!!babyToDelete}
        icon="trash-outline"
        title="Xóa hồ sơ bé?"
        message={`Mẹ có chắc muốn xóa hồ sơ của ${babyName(babyToDelete)} không?`}
        note="Toàn bộ nhật ký, tăng trưởng và lịch tiêm của bé sẽ bị xóa và không thể khôi phục."
        confirmLabel="Xóa hồ sơ"
        cancelLabel="Giữ lại"
        onCancel={() => setBabyToDelete(null)}
        onConfirm={async () => {
          const id = babyToDelete?.id;
          setBabyToDelete(null);
          if (!id) return;
          try {
            await deleteProfile(id);
          } catch (e) {
            Alert.alert('Không xóa được hồ sơ', getErrorMessage(e));
          }
        }}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 32, gap: 16 },
  row: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 44, height: 44, borderRadius: 999 },
  babyRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.soft },
  babyActive: { borderColor: colors.primary, borderWidth: 2, backgroundColor: colors.surface },
  switchBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: colors.tint },
  deleteBehind: {
    position: 'absolute', top: 0, bottom: 0, right: 0, width: ACTION_W,
    alignItems: 'flex-end', justifyContent: 'center',
  },
  deleteBtn: {
    width: ACTION_W - 8, height: '100%', borderRadius: 12,
    backgroundColor: '#E5484D', alignItems: 'center', justifyContent: 'center',
  },
});