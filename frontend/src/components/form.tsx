import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { ComponentProps, ReactNode, useState } from 'react';
import {
    Platform, Pressable, SafeAreaView, ScrollView, StyleSheet, Switch, Text, TextInput, TextInputProps, View,
} from 'react-native';
import { colors, shadow, type } from '../constants/theme';
import { fmtDate, fmtTime } from '../utils/date';
import { Card, IconButton, layout } from './common';

type IonName = ComponentProps<typeof Ionicons>['name'];


export type FormProps = {
  onBack?: () => void;
  onSaved?: () => void;
  onNavigate?: (key: string) => void;
};
export type Opt = { key: string; label: string; sub?: string; icon?: IonName; emoji?: string };


export function FormScreen({
  title, onBack, showBack, save, footnote, overlay, children,
}: {
  title: string;
  onBack?: () => void;
  showBack?: boolean;
  save?: { label: string; onPress: () => void; icon?: IonName; disabled?: boolean };
  footnote?: string;
  overlay?: ReactNode;
  children: ReactNode;
}) {
  return (
    <SafeAreaView style={f.safe}>
      <View style={[layout.between, f.bar, { justifyContent: 'center' }]}>
        {showBack && !!onBack && (
          <Pressable onPress={onBack} hitSlop={8} style={f.backBtn} accessibilityRole="button" accessibilityLabel="Quay lại">
            <Ionicons name="chevron-back" size={24} color={colors.icon} />
          </Pressable>
        )}
        <Text style={f.barTitle}>{title}</Text>
      </View>
      <ScrollView contentContainerStyle={f.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {children}
        {save && (
          <View style={{ gap: 8 }}>
            <Pressable onPress={save.onPress} disabled={save.disabled} style={[f.save, save.disabled && { opacity: 0.5 }]}>
              <Ionicons name={save.icon ?? 'checkmark-circle-outline'} size={18} color={colors.onPrimary} />
              <Text style={type.button}>{save.label}</Text>
            </Pressable>
            {!!footnote && <Text style={[type.body, { textAlign: 'center' }]}>{footnote}</Text>}
          </View>
        )}
      </ScrollView>
      {overlay}
    </SafeAreaView>
  );
}



export const Section = ({ icon, title, hint, children }: { icon?: IonName; title?: string; hint?: string; children: ReactNode }) => (
  <Card style={f.section}>
    {!!title && (
      <View style={[layout.row, { gap: 8 }]}>
        {icon && <Ionicons name={icon} size={16} color={colors.icon} />}
        <Text style={f.sectionTitle}>{title}</Text>
      </View>
    )}
    {children}
    {!!hint && <Text style={type.body}>{hint}</Text>}
  </Card>
);

export const Labeled = ({ label, flex, children }: { label: string; flex?: boolean; children: ReactNode }) => (
  <View style={[{ gap: 6 }, flex && { flex: 1 }]}>
    <Text style={type.label}>{label}</Text>
    {children}
  </View>
);

export const Notice = ({ icon, tone = 'info', children }: { icon?: IonName; tone?: 'info' | 'warn'; children: ReactNode }) => {
  const warn = tone === 'warn';
  return (
    <View style={[f.notice, warn && f.noticeWarn]}>
      <Ionicons name={icon ?? 'information-circle-outline'} size={16} color={warn ? colors.danger : colors.icon} />
      <Text style={[type.body, { flex: 1 }, warn && { color: colors.danger }]}>{children}</Text>
    </View>
  );
};



const ChipList = ({ options, isOn, onPress }: { options: Opt[]; isOn: (k: string) => boolean; onPress: (k: string) => void }) => (
  <View style={f.chips}>
    {options.map((o) => {
      const on = isOn(o.key);
      return (
        <Pressable key={o.key} onPress={() => onPress(o.key)} style={[f.chip, on && f.chipOn]}>
          {o.icon && <Ionicons name={o.icon} size={13} color={on ? colors.onPrimary : colors.icon} />}
          <Text style={[f.chipText, on && { color: colors.onPrimary }]}>{o.label}</Text>
        </Pressable>
      );
    })}
  </View>
);

export const Chips = ({ options, value, onChange }: { options: Opt[]; value: string; onChange: (k: string) => void }) => (
  <ChipList options={options} isOn={(k) => k === value} onPress={onChange} />
);


export const MultiChips = ({ options, value, onChange }: { options: Opt[]; value: string[]; onChange: (v: string[]) => void }) => (
  <ChipList
    options={options}
    isOn={(k) => value.includes(k)}
    onPress={(k) => onChange(value.includes(k) ? value.filter((x) => x !== k) : [...value, k])}
  />
);

export const Tiles = ({ options, value, onChange, columns = 2 }: { options: Opt[]; value: string; onChange: (k: string) => void; columns?: number }) => {
  const small = columns >= 4;
  return (
    <View style={f.tiles}>
      {options.map((o) => {
        const on = o.key === value;
        const fg = on ? colors.onPrimary : colors.text;
        return (
          <Pressable
            key={o.key}
            onPress={() => onChange(o.key)}
            style={[f.tile, { flexBasis: `${100 / columns - 4}%` }, on && f.tileOn]}
          >
            {o.emoji ? (
              <Text style={{ fontSize: 24 }}>{o.emoji}</Text>
            ) : (
              !!o.icon && <Ionicons name={o.icon} size={22} color={on ? colors.onPrimary : colors.icon} />
            )}
            <Text style={[type.label, { color: fg, fontSize: small ? 11 : 13, textAlign: 'center' }]}>{o.label}</Text>
            {!!o.sub && <Text style={[type.body, { fontSize: 10, textAlign: 'center', color: on ? colors.onPrimary : colors.muted }]}>{o.sub}</Text>}
          </Pressable>
        );
      })}
    </View>
  );
};
export function PickerField({ mode, value, onChange }: { mode: 'date' | 'time'; value: Date; onChange: (d: Date) => void }) {
  const [open, setOpen] = useState(false);
  const ios = Platform.OS === 'ios';
  return (
    <View>
      <Pressable style={f.field} onPress={() => setOpen(true)}>
        <Ionicons name={mode === 'date' ? 'calendar-outline' : 'time-outline'} size={16} color={colors.icon} />
        <Text style={type.input}>{mode === 'date' ? fmtDate(value) : fmtTime(value)}</Text>
      </Pressable>
      {open && (
        <>
          {/* iOS: ép giao diện sáng + chữ đen, nếu không bánh xe chọn bị trắng xóa khi máy ở chế độ tối.
              Ngày dùng lịch (inline), giờ dùng bánh xe. */}
          <View style={ios ? { backgroundColor: '#FFFFFF', borderRadius: 16, overflow: 'hidden' } : undefined}>
            <DateTimePicker
              value={value}
              mode={mode}
              is24Hour
              display={ios ? (mode === 'date' ? 'inline' : 'spinner') : 'default'}
              themeVariant="light"
              textColor="#000000"
              accentColor={colors.primary}
              onChange={(e, d) => {
                if (!ios) setOpen(false);
                if (e.type === 'set' && d) onChange(d);
              }}
            />
          </View>
          {ios && (
            <Pressable onPress={() => setOpen(false)} style={{ alignSelf: 'flex-end', padding: 8 }}>
              <Text style={[type.label, { color: colors.accent }]}>Xong</Text>
            </Pressable>
          )}
        </>
      )}
    </View>
  );
}
export const Input = ({ icon, rows, style, ...props }: TextInputProps & { icon?: IonName; rows?: number }) => (
  <View style={[f.field, !!rows && { alignItems: 'flex-start', minHeight: rows * 20 + 24 }]}>
    {icon && <Ionicons name={icon} size={16} color={colors.icon} />}
    <TextInput
      {...props}
      multiline={!!rows}
      textAlignVertical={rows ? 'top' : 'center'}
      placeholderTextColor={colors.placeholder}
      style={[type.input, { flex: 1, padding: 0 }, style]}
    />
  </View>
);

export const Stepper = ({ value, onChange, step = 1, min = 0, max = 999, unit }: {
  value: number; onChange: (n: number) => void; step?: number; min?: number; max?: number; unit: string;
}) => {
  const set = (n: number) => onChange(Math.min(max, Math.max(min, n)));
  return (
    <View style={[layout.row, { justifyContent: 'center', gap: 20 }]}>
      <Pressable onPress={() => set(value - step)} style={f.round}>
        <Ionicons name="remove" size={18} color={colors.onPrimary} />
      </Pressable>
      <Text style={f.big}>
        {value}
        <Text style={f.unit}> {unit}</Text>
      </Text>
      <Pressable onPress={() => set(value + step)} style={f.round}>
        <Ionicons name="add" size={18} color={colors.onPrimary} />
      </Pressable>
    </View>
  );
};

export const SwitchRow = ({ title, sub, value, onChange }: { title: string; sub?: string; value: boolean; onChange: (v: boolean) => void }) => (
  <View style={[layout.between, { gap: 12 }]}>
    <View style={{ flex: 1, gap: 2 }}>
      <Text style={type.label}>{title}</Text>
      {!!sub && <Text style={type.body}>{sub}</Text>}
    </View>
    <Switch value={value} onValueChange={onChange} trackColor={{ false: colors.border, true: colors.primary }} thumbColor={colors.surface} />
  </View>
);

const f = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  bar: { paddingHorizontal: 16, paddingVertical: 10 },
  barTitle: { ...type.h2, fontSize: 17 },
  backBtn: { position: 'absolute', left: 12, top: 0, bottom: 0, justifyContent: 'center', paddingHorizontal: 4 },
  content: { padding: 16, paddingBottom: 96, gap: 14 },
  section: { padding: 14, gap: 10 },
  sectionTitle: { ...type.h2, fontSize: 14, lineHeight: 20 },

  field: {
    flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44, paddingHorizontal: 12, paddingVertical: 10,
    borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.field,
  },

  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 7,
    borderRadius: 999, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface,
  },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { ...type.label, fontSize: 12 },

  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tile: {
    flexGrow: 1, alignItems: 'center', gap: 4, paddingVertical: 14, paddingHorizontal: 6,
    borderRadius: 14, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface,
  },
  tileOn: { backgroundColor: colors.primary, borderColor: colors.primary, ...shadow.soft },

  round: { width: 36, height: 36, borderRadius: 999, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  big: { ...type.h1, fontSize: 30, lineHeight: 38 },
  unit: { ...type.body, fontSize: 14 },

  notice: {
    flexDirection: 'row', gap: 8, padding: 10, borderRadius: 12, borderWidth: 1,
    borderColor: colors.border, backgroundColor: colors.soft,
  },
  noticeWarn: { backgroundColor: colors.dangerBg, borderColor: colors.dangerBg },

  save: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14,
    borderRadius: 999, backgroundColor: colors.primary, ...shadow.button,
  },
});