import { Ionicons } from '@expo/vector-icons';
import { useState, type ReactNode } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { PASSWORD_RULE } from '../../api/contracts';

export type RegisterRole = 'mother' | 'relative';

export type RegisterData = {
  role: RegisterRole;
  username: string;
  fullName: string;
  birthDate: string;
  gender?: string;
  bloodType?: string;
  phoneNumber: string;
  email: string;
  password: string;
};

type RegisterScreenProps = {
  onBack?: () => void;
  onSubmit?: (data: RegisterData) => void;
  onLoginPress?: () => void;
  loading?: boolean;
};

const ROLES: { key: RegisterRole; label: string }[] = [
  { key: 'mother', label: 'Mẹ' },
  { key: 'relative', label: 'Người thân' },
];

const GENDERS = [
  { value: 'female', label: 'Nữ' },
  { value: 'male', label: 'Nam' },
];

const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const toIsoDate = (s: string) => {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s.trim());
  if (!m) return null;
  const [, d, mo, y] = m;
  const date = new Date(`${y}-${mo}-${d}T00:00:00Z`);
  if (isNaN(date.getTime()) || date.getUTCDate() !== Number(d)) return null;
  return `${y}-${mo}-${d}`;
};

const formatBirthInput = (t: string) => {
  const digits = t.replace(/\D/g, '').slice(0, 8);
  if (digits.length > 4) return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
  if (digits.length > 2) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return digits;
};

export default function RegisterScreen({
  onBack,
  onSubmit,
  onLoginPress,
  loading,
}: RegisterScreenProps) {
  const [role, setRole] = useState<RegisterRole>('mother');
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [birth, setBirth] = useState('');
  const [gender, setGender] = useState('');
  const [bloodType, setBloodType] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [showMissing, setShowMissing] = useState(false);

  const passwordValid =
    password.length >= PASSWORD_RULE.min &&
    password.length <= PASSWORD_RULE.max &&
    /[a-zA-Z]/.test(password) &&
    /[0-9]/.test(password);
  const passwordMismatch = confirmPassword.length > 0 && confirmPassword !== password;
  const isoBirth = toIsoDate(birth);
  const emailValid = /^\S+@\S+\.\S+$/.test(email.trim());
  const phoneValid = /^\d{9,11}$/.test(phone.trim());

  const missing: string[] = [];
  if (!username.trim()) missing.push('username');
  else if (username.trim().length > 30) missing.push('username tối đa 30 ký tự');
  if (!fullName.trim()) missing.push('họ và tên');
  else if (fullName.trim().length > 30) missing.push('họ và tên tối đa 30 ký tự');
  if (!isoBirth) missing.push('ngày sinh (DD/MM/YYYY)');
  if (!phoneValid) missing.push('số điện thoại hợp lệ');
  if (!emailValid) missing.push('email hợp lệ');
  else if (email.trim().length > 50) missing.push('email tối đa 50 ký tự');
  if (!passwordValid) missing.push('mật khẩu (12 đến 128 ký tự, có chữ và số)');
  if (!confirmPassword || confirmPassword !== password) missing.push('nhập lại mật khẩu khớp');
  if (!agreed) missing.push('đồng ý điều khoản');

  const canSubmit = missing.length === 0 && !loading;

  const handleSubmit = () => {
    if (loading) return;
    if (missing.length > 0) {
      setShowMissing(true);
      return;
    }
    onSubmit?.({
      role,
      username: username.trim(),
      fullName: fullName.trim(),
      birthDate: isoBirth!,
      gender: gender || undefined,
      bloodType: bloodType || undefined,
      phoneNumber: phone.trim(),
      email: email.trim(),
      password,
    });
  };

  const field = (label: string, input: ReactNode, required = true) => (
    <View style={styles.inputGroup}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>{label}</Text>
        {required && <Text style={styles.requiredMark}>*</Text>}
      </View>
      {input}
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable style={styles.backButton} onPress={onBack}>
            <Ionicons name="chevron-back" size={20} color="#FFB5C3" />
          </Pressable>
          <Text style={styles.headerTitle}>Đăng ký</Text>
        </View>



        {/* Main Card */}
        <View style={styles.mainCard}>
          <View style={styles.form}>
            {field(
              'Bạn là',
              <View style={styles.radioRow}>
                {ROLES.map((item) => {
                  const selected = role === item.key;
                  return (
                    <Pressable
                      key={item.key}
                      style={styles.radioItem}
                      onPress={() => setRole(item.key)}
                    >
                      <View style={[styles.radioOuter, selected && styles.radioOuterActive]}>
                        {selected && <View style={styles.radioInner} />}
                      </View>
                      <Text style={styles.radioText}>{item.label}</Text>
                    </Pressable>
                  );
                })}
              </View>,
            )}

            {field(
              'Username',
              <View style={styles.plainInputWrap}>
                <TextInput
                  style={styles.textInput}
                  placeholder="Nhập username"
                  placeholderTextColor="rgba(132, 115, 112, 0.7)"
                  autoCapitalize="none"
                  autoCorrect={false}
                  value={username}
                  onChangeText={setUsername}
                />
              </View>,
            )}

            {field(
              'Họ và tên',
              <View style={styles.plainInputWrap}>
                <TextInput
                  style={styles.textInput}
                  placeholder="Nhập họ và tên"
                  placeholderTextColor="rgba(132, 115, 112, 0.7)"
                  autoCapitalize="words"
                  value={fullName}
                  onChangeText={setFullName}
                />
              </View>,
            )}

            {field(
              'Ngày sinh',
              <View style={styles.plainInputWrap}>
                <TextInput
                  style={styles.textInput}
                  placeholder="DD/MM/YYYY"
                  placeholderTextColor="rgba(132, 115, 112, 0.7)"
                  keyboardType="number-pad"
                  maxLength={10}
                  value={birth}
                  onChangeText={(t) => setBirth(formatBirthInput(t))}
                />
              </View>,
            )}

       
    
            {field(
              'Số điện thoại',
              <View style={styles.phoneInputRow}>
                <View style={styles.countryBadge}>
                  <Text style={styles.flagEmoji}>🇻🇳</Text>
                  <Text style={styles.countryCode}>+84</Text>
                </View>
                <View style={styles.phoneInputWrap}>
                  <TextInput
                    style={styles.textInput}
                    placeholder="0912345678"
                    placeholderTextColor="rgba(132, 115, 112, 0.7)"
                    keyboardType="phone-pad"
                    value={phone}
                    onChangeText={setPhone}
                  />
                </View>
              </View>,
            )}

            {field(
              'Email',
              <>
                <View style={styles.plainInputWrap}>
                  <TextInput
                    style={styles.textInput}
                    placeholder="Nhập email (nhận mã xác thực)"
                    placeholderTextColor="rgba(132, 115, 112, 0.7)"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    value={email}
                    onChangeText={setEmail}
                  />
                </View>
                <Text style={styles.hintText}>Mã xác thực sẽ được gửi về email này.</Text>
              </>,
            )}

            {field(
              'Mật khẩu',
              <>
                <View style={styles.passwordInputWrap}>
                  <TextInput
                    style={styles.passwordTextInput}
                    placeholder="Nhập mật khẩu"
                    placeholderTextColor="rgba(132, 115, 112, 0.7)"
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    value={password}
                    onChangeText={setPassword}
                  />
                  <Pressable style={styles.eyeButton} onPress={() => setShowPassword((p) => !p)}>
                    <Ionicons
                      name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                      size={20}
                      color="#524341"
                    />
                  </Pressable>
                </View>
                <Text style={styles.hintText}>Từ 12 đến 128 ký tự, gồm chữ và số.</Text>
              </>,
            )}

            {field(
              'Nhập lại mật khẩu',
              <>
                <View style={styles.passwordInputWrap}>
                  <TextInput
                    style={styles.passwordTextInput}
                    placeholder="Nhập lại mật khẩu"
                    placeholderTextColor="rgba(132, 115, 112, 0.7)"
                    secureTextEntry={!showConfirmPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                  />
                  <Pressable
                    style={styles.eyeButton}
                    onPress={() => setShowConfirmPassword((p) => !p)}
                  >
                    <Ionicons
                      name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'}
                      size={20}
                      color="#524341"
                    />
                  </Pressable>
                </View>
                {passwordMismatch && (
                  <Text style={styles.errorText}>Mật khẩu nhập lại chưa khớp.</Text>
                )}
              </>,
            )}

            {/* Terms */}
            <Pressable style={styles.termsRow} onPress={() => setAgreed((p) => !p)}>
              <View style={[styles.checkbox, agreed && styles.checkboxChecked]}>
                {agreed && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
              </View>
              <Text style={styles.termsText}>
                Tôi đồng ý với <Text style={styles.termsLink}>Điều khoản sử dụng</Text> và{' '}
                <Text style={styles.termsLink}>Chính sách bảo mật</Text> của Nhà Mẹ Bé.
              </Text>
            </Pressable>

            {/* Submit */}
            {showMissing && missing.length > 0 && (
              <Text style={styles.errorText}>Còn thiếu: {missing.join(', ')}.</Text>
            )}
            <Pressable
              style={[styles.primaryButton, !canSubmit && styles.primaryButtonDisabled]}
              onPress={handleSubmit}
            >
              <Text
                style={[styles.primaryButtonText, !canSubmit && styles.primaryButtonTextDisabled]}
              >
                {loading ? 'Đang xử lý...' : 'Tiếp tục'}
              </Text>
              <Ionicons
                name="arrow-forward"
                size={13.33}
                color={canSubmit ? '#FFFFFF' : '#B8A9AC'}
              />
            </Pressable>
          </View>
        </View>

        {/* Footer */}
        <Pressable style={styles.footerRow} onPress={onLoginPress}>
          <Text style={styles.footerText}>Đã có tài khoản?</Text>
          <Text style={styles.footerLink}>Đăng nhập</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFFFFF' },
  screen: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 32 },

  /* Header */
  header: { flexDirection: 'row', alignItems: 'center', height: 64 },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 9999,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -8,
  },
  headerTitle: {
    fontFamily: 'Epilogue',
    fontWeight: '600',
    fontSize: 18,
    lineHeight: 26,
    color: '#1B1C1A',
    marginLeft: 4,
    flex: 1,
  },

  /* Title */
  progressHeader: { paddingTop: 8, paddingBottom: 16, gap: 4 },
  progressTitle: {
    fontFamily: 'Epilogue',
    fontWeight: '700',
    fontSize: 22,
    lineHeight: 28,
    color: '#524341',
  },
  progressSubtitle: {
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 20,
    color: '#847370',
    marginTop: 6,
  },

  /* Main Card */
  mainCard: {
    padding: 16,
    gap: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 32,
    shadowColor: 'rgba(114, 89, 82, 1)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 6,
  },

  /* Form */
  form: { gap: 16 },
  inputGroup: { gap: 4 },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  label: {
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '600',
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.14,
    color: '#1B1C1A',
  },
  requiredMark: {
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '600',
    fontSize: 14,
    lineHeight: 20,
    color: '#BA1A1A',
  },
  hintText: {
    fontFamily: 'Plus Jakarta Sans',
    fontSize: 12,
    lineHeight: 16,
    color: '#847370',
    marginTop: 2,
    paddingHorizontal: 4,
  },
  errorText: {
    fontFamily: 'Plus Jakarta Sans',
    fontSize: 12,
    lineHeight: 16,
    color: '#BA1A1A',
    marginTop: 2,
    paddingHorizontal: 4,
  },

  radioRow: { flexDirection: 'row', gap: 80, paddingLeft: 12 },
  radioItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 52,
    paddingVertical: 6,
  },
  radioOuter: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterActive: { borderColor: '#FFB5C3' },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FFB5C3',
  },
  radioText: {
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '600',
    fontSize: 14,
    color: '#524341',
  },

  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 16,
    height: 40,
    justifyContent: 'center',
    borderRadius: 9999,
    backgroundColor: '#F5F3EF',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  chipActive: { backgroundColor: '#FCE7EB', borderColor: '#FFB5C3' },
  chipText: {
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '600',
    fontSize: 14,
    color: '#524341',
  },

  phoneInputRow: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 52 },
  countryBadge: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    height: 52,
    backgroundColor: '#F5F3EF',
    borderRadius: 9999,
  },
  flagEmoji: { fontSize: 17 },
  countryCode: {
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '600',
    fontSize: 14,
    lineHeight: 20,
    color: '#1B1C1A',
  },
  phoneInputWrap: {
    flex: 1,
    height: 52,
    justifyContent: 'center',
    paddingHorizontal: 16,
    backgroundColor: '#F5F3EF',
    borderRadius: 9999,
  },
  plainInputWrap: {
    height: 52,
    justifyContent: 'center',
    paddingHorizontal: 16,
    backgroundColor: '#F5F3EF',
    borderRadius: 9999,
  },
  textInput: {
    fontFamily: 'Plus Jakarta Sans',
    fontSize: 15,
    lineHeight: 19,
    color: '#1B1C1A',
    padding: 0,
  },
  passwordInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 52,
    paddingLeft: 16,
    paddingRight: 6,
    backgroundColor: '#F5F3EF',
    borderRadius: 9999,
  },
  passwordTextInput: {
    flex: 1,
    fontFamily: 'Plus Jakarta Sans',
    fontSize: 15,
    lineHeight: 19,
    color: '#1B1C1A',
    padding: 0,
  },
  eyeButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 9999,
  },

  termsRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 9999,
    backgroundColor: '#F5F3EF',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkboxChecked: { backgroundColor: '#FFB5C3' },
  termsText: {
    flex: 1,
    fontFamily: 'Plus Jakarta Sans',
    fontSize: 13,
    lineHeight: 18,
    color: '#524341',
  },
  termsLink: { fontWeight: '600', color: '#FFB5C3' },

  primaryButton: {
    height: 52,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#E85D75',
    borderRadius: 9999,
    marginTop: 8,
    shadowColor: '#E85D75',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 5,
  },
  primaryButtonDisabled: {
    backgroundColor: '#EDE6E7',
    shadowOpacity: 0,
    elevation: 0,
  },
  primaryButtonText: {
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '600',
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.14,
    color: '#FFFFFF',
  },
  primaryButtonTextDisabled: { color: '#B8A9AC' },

  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
    marginTop: 24,
  },
  footerText: {
    fontFamily: 'Plus Jakarta Sans',
    fontSize: 15,
    lineHeight: 22,
    color: '#524341',
  },
  footerLink: {
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: '700',
    fontSize: 15,
    lineHeight: 22,
    color: '#FFB5C3',
  },
});