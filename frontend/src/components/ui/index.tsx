import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { ComponentProps, ReactNode, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  ActivityIndicator,
  Animated,
  DimensionValue,
  Easing,
  Modal,
  Pressable,
  PressableProps,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { AccentName, Theme } from '../../constants/theme';
import { useStyles, useTheme } from '../../context/ThemeContext';
import { haptics } from '../../utils/haptics';

export type IonName = ComponentProps<typeof Ionicons>['name'];
export type McIconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

const APressable = Animated.createAnimatedComponent(Pressable);
export const PressableScale = ({
  children, style, onPress, disabled, haptic = true, scaleTo = 0.97, ...rest
}: Omit<PressableProps, 'style' | 'children'> & {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  haptic?: boolean;
  scaleTo?: number;
}) => {
  const scale = useRef(new Animated.Value(1)).current;
  const to = (v: number) =>
    Animated.spring(scale, { toValue: v, useNativeDriver: true, speed: 45, bounciness: 0 }).start();

  return (
    <APressable
      {...rest}
      disabled={disabled}
      onPressIn={(e) => {
        to(scaleTo);
        rest.onPressIn?.(e);
      }}
      onPressOut={(e) => {
        to(1);
        rest.onPressOut?.(e);
      }}
      onPress={(e) => {
        if (haptic) haptics.tap();
        onPress?.(e);
      }}
      style={[style, { transform: [{ scale }] }]}
    >
      {children}
    </APressable>
  );
};


export const Skeleton = ({
  width = '100%', height = 14, radius = 8, style,
}: { width?: DimensionValue; height?: number; radius?: number; style?: StyleProp<ViewStyle> }) => {
  const { colors } = useTheme();
  const opacity = useRef(new Animated.Value(0.55)).current;

  useEffect(() => {
    let loop: Animated.CompositeAnimation | null = null;
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled().then((reduced) => {
      if (!alive || reduced) return;
      loop = Animated.loop(
        Animated.sequence([
          Animated.timing(opacity, { toValue: 1, duration: 800, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 0.55, duration: 800, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        ]),
      );
      loop.start();
    });
    return () => {
      alive = false;
      loop?.stop();
    };
  }, [opacity]);

  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[{ width, height, borderRadius: radius, backgroundColor: colors.tint, opacity }, style]}
    />
  );
};

export const EmptyState = ({
  emoji = '🌱', icon, tone = 'pink', title, message, actionLabel, onAction, style,
}: {
  emoji?: string;
  icon?: McIconName;
  tone?: AccentName;
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
}) => {
  const s = useStyles(makeStyles);
  const { colors } = useTheme();
  return (
    <View style={[s.empty, style]}>
      {icon ? (
        <IconChip icon={icon} tone={tone} size={64} />
      ) : (
        <IconBubble emoji={emoji} size={64} bg={colors.tint} />
      )}
      <Text style={s.emptyTitle}>{title}</Text>
      {!!message && <Text style={s.emptyMsg}>{message}</Text>}
      {!!actionLabel && onAction && (
        <View style={{ alignSelf: 'stretch', marginTop: 4 }}>
          <Button label={actionLabel} icon="add" onPress={onAction} />
        </View>
      )}
    </View>
  );
};


export const Card = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => {
  const s = useStyles(makeStyles);
  return <View style={[s.card, style]}>{children}</View>;
};

export const Circle = ({
  size = 36, bg, children,
}: { size?: number; bg?: string; children: ReactNode }) => {
  const { colors, shadow } = useTheme();
  const s = useStyles(makeStyles);
  const fill = bg ?? colors.surface;
  return (
    <View
      style={[
        s.circle,
        { width: size, height: size, backgroundColor: fill },
        fill === colors.surface && shadow.soft,
      ]}
    >
      {children}
    </View>
  );
};

export const IconChip = ({
  icon, tone = 'pink', size = 40, style,
}: { icon: McIconName; tone?: AccentName; size?: number; style?: StyleProp<ViewStyle> }) => {
  const { accents, accentStrong } = useTheme();
  return (
    <View
      style={[
        {
          width: size,
          height: size,
          borderRadius: size * 0.32,
          backgroundColor: accents[tone].bg,
          alignItems: 'center',
          justifyContent: 'center',
        },
        style,
      ]}
    >
      <MaterialCommunityIcons name={icon} size={Math.round(size * 0.55)} color={accentStrong[tone]} />
    </View>
  );
};

export const IconBubble = ({
  emoji, size = 44, bg, square, style,
}: {
  emoji: string;
  size?: number;
  bg?: string;
  square?: boolean;
  style?: StyleProp<ViewStyle>;
}) => {
  const { colors, shadow } = useTheme();
  return (
    <View
      style={[
        {
          width: size,
          height: size,
          borderRadius: square ? size * 0.34 : size / 2,
          backgroundColor: bg ?? colors.surface,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 2,
          borderColor: colors.surface,
        },
        shadow.soft,
        style,
      ]}
    >
      <Text style={{ fontSize: size * 0.5, lineHeight: size * 0.62, includeFontPadding: false }}>{emoji}</Text>
    </View>
  );
};

export const Pill = ({
  label, solid, tone = 'pink',
}: { label: string; solid?: boolean; tone?: 'pink' | 'yellow' }) => {
  const { colors } = useTheme();
  const s = useStyles(makeStyles);
  const yellow = tone === 'yellow';
  const bg = solid ? colors.primary : yellow ? colors.secondarySoft : colors.tint;
  const fg = solid ? colors.onPrimary : yellow ? colors.onSecondary : colors.accent;
  return (
    <View style={[s.pill, { backgroundColor: bg }]}>
      <Text style={[s.pillText, { color: fg }]}>{label}</Text>
    </View>
  );
};

export const SectionHeader = ({
  title, right, emoji,
}: { title: string; right?: ReactNode; emoji?: string }) => {
  const s = useStyles(makeStyles);
  return (
    <View style={[s.between, { paddingHorizontal: 4 }]}>
      <View style={s.row}>
        {emoji && <Text style={s.titleEmoji}>{emoji}</Text>}
        <Text style={s.title}>{title}</Text>
      </View>
      {right}
    </View>
  );
};

export const Button = ({
  label, icon, emoji, outline, disabled, loading, onPress,
}: {
  label: string;
  icon?: IonName;
  emoji?: string;
  outline?: boolean;
  disabled?: boolean;
  loading?: boolean;
  onPress?: () => void;
}) => {
  const { colors, shadow, type } = useTheme();
  const s = useStyles(makeStyles);
  const off = disabled || loading;
  const fg = outline ? colors.accent : colors.onPrimary;
  return (
    <PressableScale
      onPress={off ? undefined : onPress}
      disabled={off}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      style={[
        s.btn,
        outline ? s.btnOutline : [{ backgroundColor: colors.primary }, shadow.button],
        off && { opacity: 0.55 },
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={fg} />
      ) : emoji ? (
        <Text style={{ fontSize: 16 }}>{emoji}</Text>
      ) : (
        icon && <Ionicons name={icon} size={16} color={fg} />
      )}
      <Text style={[type.button, outline && { color: colors.accent }]}>{label}</Text>
    </PressableScale>
  );
};

export const ScreenHeader = ({
  title, onBack, rightLabel, onRight,
}: { title: string; onBack?: () => void; rightLabel?: string; onRight?: () => void }) => {
  const { colors, type } = useTheme();
  const s = useStyles(makeStyles);
  return (
    <View style={[s.between, s.header]}>
      <Pressable
        onPress={onBack}
        style={s.iconBtn}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel="Quay lại"
      >
        <Ionicons name="chevron-back" size={18} color={colors.accent} />
      </Pressable>
      <Text style={[type.h2, { fontSize: 18 }]}>{title}</Text>
      {rightLabel ? (
        <Pressable onPress={onRight} hitSlop={8} style={{ minWidth: 36, alignItems: 'flex-end' }}>
          <Text style={[type.label, { color: colors.accent, fontSize: 14 }]}>{rightLabel}</Text>
        </Pressable>
      ) : (
        <View style={{ width: 36 }} />
      )}
    </View>
  );
};

export const Notice = ({ text, emoji = '💗' }: { text: string; emoji?: string }) => {
  const { colors, type } = useTheme();
  const s = useStyles(makeStyles);
  return (
    <View style={s.notice}>
      <IconBubble emoji={emoji} size={30} />
      <Text style={[type.body, { flex: 1, color: colors.text }]}>{text}</Text>
    </View>
  );
};

type FieldProps = TextInputProps & {
  label: string;
  icon?: IonName;
  hint?: string;
  error?: string;
  actionLabel?: string;
  onAction?: () => void;
};

export const Field = ({
  label, icon, hint, error, actionLabel, onAction, editable = true, style, onFocus, onBlur, ...rest
}: FieldProps) => {
  const { colors, type } = useTheme();
  const s = useStyles(makeStyles);
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: 4 }}>
      <Text style={type.label}>{label}</Text>
      <View
        style={[
          s.field,
          focused && { borderColor: colors.borderFocused },
          !!error && { borderColor: colors.danger },
          !editable && { backgroundColor: colors.soft },
        ]}
      >
        {icon && <Ionicons name={icon} size={16} color={error ? colors.danger : focused ? colors.icon : colors.muted} />}
        <TextInput
          {...rest}
          editable={editable}
          placeholderTextColor={colors.placeholder}
          onFocus={(e) => { setFocused(true); onFocus?.(e); }}
          onBlur={(e) => { setFocused(false); onBlur?.(e); }}
          style={[type.input, { flex: 1, padding: 0 }, style]}
        />
        {actionLabel && (
          <Pressable onPress={onAction} hitSlop={8}>
            <Text style={[type.label, { color: colors.accent, fontSize: 12 }]}>{actionLabel}</Text>
          </Pressable>
        )}
      </View>
      {!!error ? (
        <Text style={[type.body, { fontSize: 12, color: colors.danger }]}>{error}</Text>
      ) : (
        !!hint && <Text style={[type.body, { fontSize: 12 }]}>{hint}</Text>
      )}
    </View>
  );
};

export const ConfirmDialog = ({
  visible, danger, icon, emoji, title, message, note, confirmLabel, cancelLabel, onCancel, onConfirm, children,
}: {
  visible: boolean; danger?: boolean; icon?: IonName; emoji?: string; title: string; message: string;
  note?: string; confirmLabel: string; cancelLabel: string; onCancel: () => void; onConfirm: () => void;
  children?: ReactNode;
}) => {
  const { colors, type } = useTheme();
  const s = useStyles(makeStyles);

  useEffect(() => {
    if (visible && danger) haptics.warning();
  }, [visible, danger]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={s.overlay}>
        <View style={s.dialog}>
          {emoji ? (
            <IconBubble emoji={emoji} size={56} bg={danger ? colors.dangerBg : colors.tint} />
          ) : (
            icon && (
              <Circle size={48} bg={danger ? colors.dangerBg : colors.tint}>
                <Ionicons name={icon} size={24} color={danger ? colors.danger : colors.icon} />
              </Circle>
            )
          )}
          <Text style={[type.h2, { fontSize: 17 }]}>{title}</Text>
          <Text style={[type.body, { textAlign: 'center' }]}>{message}</Text>
          {children}
          {!!note && (
            <View style={s.dialogNote}>
              <Ionicons name="alert-circle-outline" size={16} color={colors.danger} />
              <Text style={[type.body, { flex: 1, fontSize: 12 }]}>{note}</Text>
            </View>
          )}
          <View style={{ alignSelf: 'stretch', gap: 8 }}>
            <PressableScale
              onPress={onConfirm}
              accessibilityRole="button"
              style={[s.btn, { backgroundColor: danger ? colors.danger : colors.primary }]}
            >
              <Text style={[type.button, danger && { color: '#FFFFFF' }]}>{confirmLabel}</Text>
            </PressableScale>
            <Button label={cancelLabel} outline onPress={onCancel} />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const makeStyles = ({ colors, radius, shadow, type, isDark }: Theme) =>
  StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center' },
    between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    card: {
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.border,
      ...(isDark ? null : shadow.card),
    },
    circle: { borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },

    pill: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: radius.pill },
    pillText: { fontFamily: type.caption.fontFamily, fontWeight: '700', fontSize: 11, lineHeight: 15 },

    title: { ...type.h2, fontSize: 16, lineHeight: 22, letterSpacing: -0.3 },
    titleEmoji: { fontSize: 16, marginRight: 6 },

    btn: {
      flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
      minHeight: 48, borderRadius: radius.pill,
    },
    btnOutline: { backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.border },

    header: { paddingHorizontal: 16, paddingVertical: 12 },
    iconBtn: {
      width: 40, height: 40, borderRadius: radius.pill, backgroundColor: colors.surface,
      borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border,
      alignItems: 'center', justifyContent: 'center', ...shadow.soft,
    },

    notice: {
      flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12,
      borderRadius: radius.md, backgroundColor: colors.soft,
    },

    field: {
      flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 50, paddingHorizontal: 14,
      borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.surface,
    },

    overlay: { flex: 1, backgroundColor: colors.overlay, alignItems: 'center', justifyContent: 'center', padding: 24 },
    dialog: {
      alignSelf: 'stretch', alignItems: 'center', gap: 10, padding: 22,
      borderRadius: radius.lg, backgroundColor: colors.surface, ...shadow.card,
    },
    dialogNote: {
      flexDirection: 'row', gap: 8, padding: 10, borderRadius: radius.sm,
      backgroundColor: colors.dangerBg, alignSelf: 'stretch',
    },

    empty: { alignItems: 'center', gap: 8, paddingVertical: 24, paddingHorizontal: 16 },
    emptyTitle: { ...type.h2, fontSize: 16, textAlign: 'center' },
    emptyMsg: { ...type.body, textAlign: 'center', maxWidth: 280 },
  });
