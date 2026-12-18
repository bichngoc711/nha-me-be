import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Image, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, Card, Circle, Field, Notice, ScreenHeader } from '../../components/ui';
import { colors, type } from '../../constants/theme';
import { getErrorMessage } from '../../api/client';
import { useUserProfile } from '../../hooks/useUserProfile'; 
import { useMother } from './MotherContext';

type Props = {
  onBack?: () => void;
  onNavigate?: (key: string) => void;
  onSave?: (data: { name: string; birth: string; phone: string; email: string }) => void;
};

const GENDERS = [
  { value: 'female', label: 'Nữ' },
  { value: 'male', label: 'Nam' },
];
const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const toDisplay = (v?: string) => {
  if (!v) return '';
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(v);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : v;
};


const toISO = (v: string) => {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(v.trim());
  if (!m) return null;
  const [d, mo, y] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const dt = new Date(y, mo - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return null;
  if (dt.getTime() > Date.now()) return null;
  return `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
};

const Chips = ({
  options,
  value,
  onChange,
}: {
  options: { value: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
}) => (
  <View style={s.chipWrap}>
    {options.map((o) => {
      const on = o.value === value;
      return (
        <Pressable key={o.value} onPress={() => onChange(o.value)} style={[s.chip, on && s.chipOn]}>
          <Text style={[type.label, { fontSize: 12, color: on ? colors.surface : colors.text }]}>{o.label}</Text>
        </Pressable>
      );
    })}
  </View>
);

export default function EditProfileScreen({ onBack, onNavigate, onSave }: Props) {
  const { mother } = useMother();
  const { save, loading } = useUserProfile(); 

  const [name, setName] = useState('');
  const [birth, setBirth] = useState(''); 
  const [gender, setGender] = useState('');
  const [bloodType, setBloodType] = useState('');
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const phone = mother?.phone ?? '';
  const email = mother?.email ?? '';
  const avatarUri = mother?.avatarUri;

  useEffect(() => {
    if (dirty || !mother) return;
    setName(mother.fullName ?? '');
    setBirth(toDisplay(mother.birth));
    setGender(mother.gender ?? '');
    setBloodType(mother.bloodType ?? '');
  }, [mother, dirty]);

  const edit = <T,>(setter: (v: T) => void) => (v: T) => {
    setDirty(true);
    setSaved(false);
    setErr(null);
    setter(v);
  };

  const submit = async () => {
    if (saving) return;
    const privateName = name.trim();
    const birthISO = toISO(birth);
    if (!privateName) return setErr('Vui lòng nhập họ và tên.');
    if (privateName.length > 30) return setErr('Họ và tên tối đa 30 ký tự.');
    if (!birthISO) return setErr('Ngày sinh không hợp lệ. Nhập theo dạng dd/mm/yyyy, ví dụ 15/06/1994.');
    if (!gender) return setErr('Vui lòng chọn giới tính.');
    if (!BLOOD_TYPES.includes(bloodType)) return setErr('Vui lòng chọn nhóm máu.');

    setSaving(true);
    setErr(null);
    try {
      await save({ privateName, birthDate: birthISO, gender, bloodType });
      setDirty(false);
      setSaved(true);
      onSave?.({ name: privateName, birth: birthISO, phone, email });
    } catch (e) {
      setErr(getErrorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={s.safe}>
      <ScreenHeader title="Thông tin cá nhân" onBack={onBack} rightLabel="Lưu" onRight={submit} />

      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {saved && <Notice text="Đã cập nhật thông tin cá nhân thành công." />}
        {!!err && <Notice text={err} />}

        {/* Ảnh đại diện */}
        <View style={s.avatarWrap}>
          <View style={s.avatarRing}>
            {avatarUri ? (
              <Image source={{ uri: avatarUri }} style={s.avatar} />
            ) : (
              <Circle size={84} bg={colors.tint}>
                <Ionicons name="person" size={40} color={colors.icon} />
              </Circle>
            )}
            <Pressable onPress={() => onNavigate?.('avatar')} style={s.camera}>
              <Ionicons name="camera" size={14} color={colors.surface} />
            </Pressable>
          </View>
          <Pressable onPress={() => onNavigate?.('avatar')} style={s.changeBtn}>
            <Ionicons name="camera-outline" size={14} color={colors.accent} />
            <Text style={[type.label, { color: colors.accent }]}>Đổi ảnh đại diện</Text>
          </Pressable>
          <Text style={[type.body, { fontSize: 11 }]}>Hỗ trợ định dạng JPG, PNG. Tối đa 5MB.</Text>
        </View>

        {/* Form */}
        <Card style={{ padding: 16, gap: 14 }}>
          <Field
            label="Họ và tên"
            icon="person-outline"
            value={name}
            onChangeText={edit(setName)}
            placeholder={loading ? 'Đang tải...' : 'Nhập họ và tên'}
          />
          <Field
            label="Ngày sinh"
            icon="calendar-outline"
            value={birth}
            onChangeText={edit(setBirth)}
            placeholder="VD: 15/06/1994"
            keyboardType="numbers-and-punctuation"
            hint="Nhập theo dạng ngày/tháng/năm."
          />

          <View style={{ gap: 6 }}>
            <Text style={[type.label, { fontSize: 12 }]}>Giới tính</Text>
            <Chips options={GENDERS} value={gender} onChange={edit(setGender)} />
          </View>

          <View style={{ gap: 6 }}>
            <Text style={[type.label, { fontSize: 12 }]}>Nhóm máu</Text>
            <Chips
              options={BLOOD_TYPES.map((b) => ({ value: b, label: b }))}
              value={bloodType}
              onChange={edit(setBloodType)}
            />
          </View>

          {/* Backend không cho sửa các field này sau khi đăng ký */}
          <Field
            label="Số điện thoại"
            icon="call-outline"
            value={phone}
            placeholder="Chưa có số điện thoại"
            editable={false}
          />
          <Field
            label="Email"
            icon="mail-outline"
            value={email}
            placeholder="Chưa có email"
            editable={false}
          />
          <Text style={[type.body, { fontSize: 11 }]}>
            Email và số điện thoại dùng để đăng nhập nên chưa thể thay đổi tại đây.
          </Text>
        </Card>

        {/* Kết nối mẹ và bé */}
        <Card style={{ padding: 14, gap: 10, backgroundColor: colors.soft }}>
          <View style={[s.row, { gap: 10 }]}>
            <Circle size={36} bg={colors.tint}>
              <Ionicons name="link-outline" size={18} color={colors.icon} />
            </Circle>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[type.label, { color: colors.text, fontSize: 13 }]}>Kết nối mẹ và bé</Text>
              <Text style={type.body}>Thêm liên kết tài khoản để người thân dễ dàng kết nối với mẹ.</Text>
            </View>
          </View>
          <Button label="Thêm liên kết" icon="add" outline onPress={() => onNavigate?.('linkAccount')} />
        </Card>

        <View style={{ gap: 8 }}>
          <Button label={saving ? 'Đang lưu...' : 'Lưu thông tin'} onPress={submit} />
          <Pressable onPress={onBack} style={s.cancel}>
            <Text style={[type.label, { color: colors.muted, fontSize: 13 }]}>Hủy bỏ</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 32, gap: 16 },
  row: { flexDirection: 'row', alignItems: 'center' },
  avatarWrap: { alignItems: 'center', gap: 8 },
  avatarRing: { padding: 3, borderRadius: 999, borderWidth: 2, borderColor: colors.primary },
  avatar: { width: 84, height: 84, borderRadius: 999 },
  camera: { position: 'absolute', right: 0, bottom: 0, width: 28, height: 28, borderRadius: 999, backgroundColor: colors.icon, borderWidth: 2, borderColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  changeBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 999, backgroundColor: colors.tint },
  cancel: { height: 40, alignItems: 'center', justifyContent: 'center' },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  chipOn: { backgroundColor: colors.accent, borderColor: colors.accent },
});