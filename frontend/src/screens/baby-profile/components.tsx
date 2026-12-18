import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as ImagePicker from 'expo-image-picker';
import { ReactNode, useState } from 'react';
import {
  Image,
  Modal,
  Platform,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { ENUMS } from '../../api/contracts';
import { Gender, formatDate } from './BabyProfileContext';

export type IconName = keyof typeof Ionicons.glyphMap;

const C = {
  white: '#FFFFFF',
  pink: '#FFB5C3',
  pinkSoft: '#FFF0F3',
  pinkBorder: '#F3D3DA',
  pinkSelected: '#FCE7EB',
  title: '#524341',
  body: '#847370',
  placeholder: '#9C8288',
  field: '#F5F3EF',
  disabled: '#EDE6E7',
  disabledText: '#B8A9AC',
  overlay: 'rgba(65, 42, 47, 0.3)',
} as const;

const localType = {
  title: {
    color: C.title,
  },
  label: {
    color: C.title,
    fontSize: 12,
    fontWeight: '600' as const,
  },
  body: {
    color: C.body,
    fontSize: 12,
    lineHeight: 18,
  },
  input: {
    color: C.title,
    fontSize: 14,
  },
  button: {
    color: C.title,
    fontSize: 14,
    fontWeight: '600' as const,
  },
};

export function ScreenHeader({
  title,
  onBack,
  rightIcon = 'person-outline',
  onRightPress,
}: {
  title: string;
  onBack?: () => void;
  rightIcon?: IconName;
  onRightPress?: () => void;
}) {
  return (
    <View style={s.header}>
      <Pressable style={s.iconBtn} onPress={onBack} hitSlop={8}>
        <Ionicons name="chevron-back" size={20} color={C.title} />
      </Pressable>

      <Text style={[localType.title, s.headerTitle, { fontSize: 18, fontWeight: '600' }]}>
        {title}
      </Text>

      <Pressable style={s.headerBadge} onPress={onRightPress}>
        <Ionicons name={rightIcon} size={16} color={C.title} />
      </Pressable>
    </View>
  );
}

/* ---------- Form ---------- */
export function Field({
  label,
  required,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <View style={s.field}>
      <View style={s.labelRow}>
        <Text style={localType.label}>
          {label}
          {required && <Text style={s.required}> *</Text>}
        </Text>

        {hint && <Text style={s.hint}>{hint}</Text>}
      </View>

      {children}
    </View>
  );
}

export function IconInput({
  icon,
  style,
  ...props
}: TextInputProps & { icon: IconName; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[s.inputRow, props.multiline && s.inputRowTop, style]}>
      <Ionicons name={icon} size={16} color={C.pink} />

      <TextInput
        style={[s.inputText, props.multiline && s.multiline]}
        placeholderTextColor={C.placeholder}
        selectionColor={C.pink}
        {...props}
      />
    </View>
  );
}

const GENDERS: { value: Gender; label: string; icon: IconName }[] = [
  { value: 'male', label: 'Bé trai', icon: 'male-outline' },
  { value: 'female', label: 'Bé gái', icon: 'female-outline' },
];

export function GenderSelector({
  value,
  onChange,
}: {
  value: Gender | null;
  onChange: (g: Gender) => void;
}) {
  return (
    <View style={s.genderRow}>
      {GENDERS.map((g) => {
        const active = value === g.value;

        return (
          <Pressable
            key={g.value}
            style={[s.genderBtn, active && s.genderBtnActive]}
            onPress={() => onChange(g.value)}
          >
            <Ionicons
              name={g.icon}
              size={18}
              color={active ? C.title : C.body}
            />

            <Text
              style={[
                localType.label,
                { color: active ? C.title : C.body },
              ]}
            >
              {g.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function BloodTypeSelector({ value, onChange }: { value?: string; onChange: (v: string) => void }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {ENUMS.childBloodType.map((t) => {
        const active = value === t;
        return (
          <Pressable
            key={t}
            style={[s.genderBtn, active && s.genderBtnActive, { flexGrow: 1, flexBasis: '20%', flex: undefined }]}
            onPress={() => onChange(t)}
          >
            <Text style={[localType.label, { color: active ? C.title : C.body }]}>{t}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function DateField({
  value,
  placeholder,
  onChange,
  disabled,
  maximumDate,
  minimumDate,
}: {
  value: Date | null;
  placeholder?: string;
  onChange?: (d: Date) => void;
  disabled?: boolean;
  maximumDate?: Date;
  minimumDate?: Date;
}) {
  const [open, setOpen] = useState(false);
  const [temp, setTemp] = useState<Date>(value ?? new Date());
  const isIOS = Platform.OS === 'ios';

  const openPicker = () => {
    setTemp(value ?? new Date());
    setOpen(true);
  };

  const commit = () => {
    onChange?.(temp);
    setOpen(false);
  };

  const picker = (
    <DateTimePicker
      value={temp}
      mode="date"
      display={isIOS ? 'spinner' : 'default'}
      themeVariant="light"
      textColor={C.title}
      accentColor={C.pink}
      locale="vi-VN"
      maximumDate={maximumDate}
      minimumDate={minimumDate}
      onChange={(e, d) => {
        if (isIOS) {
          if (d) setTemp(d);
        } else {
          setOpen(false);
          if (e.type === 'set' && d) onChange?.(d);
        }
      }}
    />
  );

  return (
    <>
      <Pressable
        style={[s.inputRow, disabled && s.inputDisabled]}
        onPress={openPicker}
        disabled={disabled}
      >
        <Ionicons
          name="calendar-outline"
          size={16}
          color={disabled ? C.placeholder : C.pink}
        />

        <Text
          style={[
            s.dateText,
            { color: value ? C.title : C.placeholder },
          ]}
        >
          {value ? formatDate(value) : placeholder}
        </Text>

        <Ionicons
          name={disabled ? 'lock-closed-outline' : 'chevron-down'}
          size={15}
          color={C.body}
        />
      </Pressable>

      {open && !isIOS && picker}

      {isIOS && (
        <Modal
          visible={open}
          transparent
          animationType="slide"
          onRequestClose={() => setOpen(false)}
        >
          <Pressable
            style={s.sheetOverlay}
            onPress={() => setOpen(false)}
          />

          <View style={s.sheet}>
            <View style={s.sheetHead}>
              <Pressable onPress={() => setOpen(false)} hitSlop={8}>
                <Text style={s.sheetAction}>Hủy</Text>
              </Pressable>

              <Pressable onPress={commit} hitSlop={8}>
                <Text style={[s.sheetAction, { color: '#C45D75' }]}>
                  Xong
                </Text>
              </Pressable>
            </View>

            {picker}
          </View>
        </Modal>
      )}
    </>
  );
}


export function AvatarPicker({
  uri,
  onChange,
  size = 96,
}: {
  uri?: string;
  onChange: (uri: string) => void;
  size?: number;
}) {
  const pick = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!res.canceled) {
      onChange(res.assets[0].uri);
    }
  };

  return (
    <Pressable onPress={pick} style={{ width: size, height: size }}>
      <View style={[s.avatar, { borderRadius: size / 2 }]}>
        {uri ? (
          <Image
            source={{ uri }}
            style={{
              width: size - 8,
              height: size - 8,
              borderRadius: size / 2,
            }}
          />
        ) : (
          <Ionicons
            name="happy-outline"
            size={size * 0.4}
            color={C.pink}
          />
        )}
      </View>

      <View style={s.cameraBadge}>
        <Ionicons name="camera" size={15} color={C.title} />
      </View>
    </Pressable>
  );
}

/* ---------- Buttons ---------- */
export function PrimaryButton({
  label,
  icon,
  onPress,
  disabled,
}: {
  label: string;
  icon?: IconName;
  onPress?: () => void;
  disabled?: boolean;
}) {
  const color = disabled ? C.disabledText : '#FFFFFF';

  return (
    <Pressable
      style={[s.primaryBtn, disabled && s.primaryBtnDisabled]}
      onPress={onPress}
      disabled={disabled}
    >
      <Text style={[localType.button, { color }]}>{label}</Text>

      {icon && <Ionicons name={icon} size={14} color={color} />}
    </Pressable>
  );
}

export function SoftButton({
  label,
  icon,
  onPress,
  disabled,
  danger,
}: {
  label: string;
  icon?: IconName;
  onPress?: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  const textColor = danger ? '#BA1A1A' : C.body;

  return (
    <Pressable
      style={[
        s.softBtn,
        danger && s.softBtnDanger,
        disabled && s.softBtnDisabled,
      ]}
      onPress={onPress}
      disabled={disabled}
    >
      {icon && (
        <Ionicons
          name={icon}
          size={14}
          color={disabled ? C.disabledText : textColor}
        />
      )}

      <Text
        style={[
          localType.button,
          { color: disabled ? C.disabledText : textColor },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

/* ---------- Info ---------- */
export function InfoBox({
  icon,
  children,
  style,
}: {
  icon: IconName;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[s.infoBox, style]}>
      <View style={s.infoIcon}>
        <Ionicons name={icon} size={14} color="#E88FA2" />
      </View>

      <Text style={[localType.body, s.flex]}>{children}</Text>
    </View>
  );
}

export const ui = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: C.white,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 32,
    gap: 16,
    backgroundColor: C.white,
  },
  card: {
    backgroundColor: C.white,
    borderRadius: 24,
    padding: 20,
  },
  center: {
    alignItems: 'center',
  },
  pill: {
    alignSelf: 'center',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 9999,
    backgroundColor: C.pinkSelected,
  },
});

const s = StyleSheet.create({
  flex: {
    flex: 1,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 64,
  },
  iconBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -8,
  },
  headerTitle: {
    flex: 1,
    marginLeft: 4,
  },
  headerBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: C.pinkSelected,
    alignItems: 'center',
    justifyContent: 'center',
  },

  field: {
    gap: 6,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  required: {
    color: '#E88FA2',
    fontWeight: '700',
  },
  hint: {
    color: '#C45D75',
    fontSize: 11,
  },

  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 48,
    paddingHorizontal: 14,
    backgroundColor: C.field,
    borderRadius: 9999,
  },
  inputRowTop: {
    alignItems: 'flex-start',
    paddingVertical: 14,
    borderRadius: 20,
  },
  inputDisabled: {
    opacity: 0.65,
  },
  inputText: {
    flex: 1,
    padding: 0,
    color: C.title,
    fontSize: 14,
  },
  dateText: {
    flex: 1,
    fontSize: 12,
  },
  multiline: {
    minHeight: 44,
    textAlignVertical: 'top',
  },

  genderRow: {
    flexDirection: 'row',
    gap: 8,
  },
  genderBtn: {
    flex: 1,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderRadius: 14,
    backgroundColor: C.field,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  genderBtnActive: {
    backgroundColor: C.pinkSelected,
    borderColor: C.pink,
  },

  sheetOverlay: {
    flex: 1,
    backgroundColor: C.overlay,
  },
  sheet: {
    backgroundColor: C.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 24,
  },
  sheetHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: C.pinkBorder,
  },
  sheetAction: {
    color: C.title,
    fontSize: 14,
    fontWeight: '600',
  },

  avatar: {
    flex: 1,
    padding: 4,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.pinkSelected,
    borderWidth: 4,
    borderColor: C.white,
  },
  cameraBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: C.pink,
    alignItems: 'center',
    justifyContent: 'center',
  },

  primaryBtn: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 9999,
    backgroundColor: C.pink,
    shadowColor: '#E85D75',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 5,
  },
  primaryBtnDisabled: {
    backgroundColor: C.disabled,
    shadowOpacity: 0,
    elevation: 0,
  },

  softBtn: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 9999,
    backgroundColor: C.field,
  },
  softBtnDisabled: {
    backgroundColor: C.disabled,
  },
  softBtnDanger: {
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.pinkBorder,
  },

  infoBox: {
    flexDirection: 'row',
    gap: 12,
    padding: 12,
    borderRadius: 16,
    backgroundColor: C.pinkSoft,
  },
  infoIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: C.pinkSelected,
    alignItems: 'center',
    justifyContent: 'center',
  },
});