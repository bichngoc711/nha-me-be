import { StyleSheet, TextStyle, ViewStyle } from 'react-native';

export type ThemeMode = 'light' | 'dark';

const palette = {
  white: '#FFFFFF',
  canvas: '#FBF9F9',

  pink: '#F58BA8',
  pinkDark: '#E26A8D',
  pinkText: '#C2416C', 
  pinkSoft: '#FDE3EA',
  pinkMist: '#FFF0F4',

  yellow: '#FFD36B',
  yellowDark: '#F5B700',
  yellowSoft: '#FFF1BF',
  yellowCream: '#FFF8E1',
  yellowText: '#5A4310',

  ink: '#2F2328',
  inkMuted: '#7E6B73', 
  inkFaint: '#B7A3AB',

  line: '#EFE7EA',
  disabled: '#F3E6EA',

  red: '#EF6F6C',
  green: '#3CC48A',
  greenSoft: '#D9F6E8',
};

const lightColors = {
  bg: palette.canvas,
  surface: palette.white,
  card: palette.white,
  field: palette.white,
  inputBackground: palette.white,

  soft: palette.pinkMist,
  tint: palette.pinkSoft,
  primaryLight: palette.pinkSoft,

  primary: palette.pink,
  primaryDark: palette.pinkDark,
  onPrimary: palette.white,

  secondary: palette.yellow,
  secondaryDark: palette.yellowDark,
  secondarySoft: palette.yellowSoft,
  secondaryCream: palette.yellowCream,
  onSecondary: palette.yellowText,

  icon: palette.pink,
  accent: palette.pinkText,

  text: palette.ink,
  label: palette.ink,
  muted: palette.inkMuted,
  placeholder: palette.inkFaint,

  border: palette.line,
  borderFocused: palette.pink,

  danger: palette.red,
  dangerBg: 'rgba(239, 111, 108, 0.12)',
  success: palette.green,
  successBg: palette.greenSoft,
  warning: palette.yellowDark,
  warningBg: palette.yellowSoft,

  overlay: 'rgba(61, 43, 51, 0.35)',

  disabled: palette.disabled,
  disabledText: palette.inkFaint,
};

export type Colors = typeof lightColors;
const darkColors: Colors = {
  bg: '#000000',
  surface: '#121212',
  card: '#121212',
  field: '#121212',
  inputBackground: '#121212',

  soft: '#1C1C1C',
  tint: '#262626',
  primaryLight: '#262626',

  primary: '#F58BA8',
  primaryDark: '#E26A8D',
  onPrimary: '#FFFFFF',

  secondary: '#FFD36B',
  secondaryDark: '#F5B700',
  secondarySoft: '#2A2410',
  secondaryCream: '#1F1B0D',
  onSecondary: '#5A4310', 

  icon: '#F58BA8',
  accent: '#FF9DB8',

  text: '#F5F5F5',
  label: '#F5F5F5',
  muted: '#A8A8A8',
  placeholder: '#6B6B6B',

  border: '#2A2A2A',
  borderFocused: '#F58BA8',

  danger: '#FF7B78',
  dangerBg: 'rgba(255, 123, 120, 0.16)',
  success: '#4CD6A0',
  successBg: 'rgba(76, 214, 160, 0.16)',
  warning: '#FFC83D',
  warningBg: 'rgba(255, 200, 61, 0.16)',

  overlay: 'rgba(0, 0, 0, 0.7)',

  disabled: '#1E1E1E',
  disabledText: '#6B6B6B',
};

const lightAccents = {
  pink: { bg: '#FFEDF2', fg: '#F58BA8' },
  yellow: { bg: '#FFF7DB', fg: '#E8B100' },
  blue: { bg: '#E9F5FF', fg: '#6BBCF0' },
  mint: { bg: '#E6F8EF', fg: '#5CCB9A' },
  lavender: { bg: '#F2ECFF', fg: '#A992EE' },
  peach: { bg: '#FFEEE2', fg: '#F7A57A' },
};

export type AccentName = keyof typeof lightAccents;
type Accents = typeof lightAccents;

const darkAccents: Accents = {
  pink: { bg: '#2A1D22', fg: '#F58BA8' },
  yellow: { bg: '#2A2512', fg: '#E8B100' },
  blue: { bg: '#1A242C', fg: '#6BBCF0' },
  mint: { bg: '#18281F', fg: '#5CCB9A' },
  lavender: { bg: '#211D2B', fg: '#A992EE' },
  peach: { bg: '#2B2019', fg: '#F7A57A' },
};

const lightAccentStrong: Record<AccentName, string> = {
  pink: '#E0577F',
  yellow: '#C99700',
  blue: '#3F9BD6',
  mint: '#2FA876',
  lavender: '#8B6FE0',
  peach: '#E0804F',
};

const accentOrder: AccentName[] = ['pink', 'yellow', 'blue', 'mint', 'lavender', 'peach'];

export const fonts = {
  heading: 'Epilogue',
  body: 'Be Vietnam Pro',
} as const;

export const radius = { sm: 10, md: 16, lg: 24, xl: 32, pill: 999 } as const;

export const Spacing = {
  half: 2, one: 4, two: 8, three: 16, four: 24, five: 32, six: 64,
} as const;

export const motion = { fast: 120, base: 220, slow: 420 } as const;

const makeShadows = (color: string, k: number) => {
  const make = (offsetY: number, opacity: number, blur: number, elevation: number): ViewStyle => ({
    shadowColor: color,
    shadowOffset: { width: 0, height: offsetY },
    shadowOpacity: Math.min(opacity * k, 1),
    shadowRadius: blur,
    elevation,
  });
  return {
    card: make(3, 0.09, 14, 2),
    soft: make(1, 0.06, 4, 1),
    button: make(4, 0.18, 8, 3),
  };
};

const makeType = (c: Colors) => {
  const heading = { fontFamily: fonts.heading, fontWeight: '600', color: c.text } as const;
  const body = { fontFamily: fonts.body } as const;

  return {
    h1: { ...heading, fontSize: 24, lineHeight: 32, letterSpacing: -0.6 },
    h2: { ...heading, fontSize: 18, lineHeight: 26 },
    label: { ...body, fontWeight: '600', fontSize: 13, lineHeight: 18, letterSpacing: 0.2, color: c.label },
    body: { ...body, fontSize: 13, lineHeight: 19, color: c.muted },
    bodyDark: { ...body, fontSize: 13, lineHeight: 19, color: c.label },
    input: { ...body, fontSize: 14, lineHeight: 20, color: c.text },
    button: { ...body, fontWeight: '600', fontSize: 14, lineHeight: 20, letterSpacing: 0.14, color: c.onPrimary },
    caption: { ...body, fontWeight: '600', fontSize: 11, lineHeight: 14, letterSpacing: 0.33, color: c.accent },
    display: { ...heading, fontSize: 28, lineHeight: 36, letterSpacing: -0.8 },
    title: { ...heading, fontSize: 20, lineHeight: 28, letterSpacing: -0.4 },
    bodyLg: { ...body, fontSize: 14, lineHeight: 21, color: c.text },
    metric: {
      ...heading,
      fontWeight: '700',
      fontSize: 22,
      lineHeight: 28,
      letterSpacing: -0.4,
      fontVariant: ['tabular-nums'],
    },
  } satisfies Record<string, TextStyle>;
};

export const buildTheme = (mode: ThemeMode) => {
  const isDark = mode === 'dark';
  const colors = isDark ? darkColors : lightColors;
  const accents = isDark ? darkAccents : lightAccents;

  return {
    mode,
    isDark,
    colors,
    accents,
    accentStrong: isDark
      ? (Object.fromEntries(Object.entries(darkAccents).map(([k, v]) => [k, v.fg])) as Record<AccentName, string>)
      : lightAccentStrong,
    accentAt: (index: number) => accents[accentOrder[index % accentOrder.length]],
    shadow: isDark ? makeShadows('#000000', 4) : makeShadows(palette.ink, 1),
    type: makeType(colors),
    fonts,
    radius,
    Spacing,
    motion,
  };
};

export type Theme = ReturnType<typeof buildTheme>;

const light = buildTheme('light');
export const colors: Colors = { ...lightColors };
export const accents: Accents = JSON.parse(JSON.stringify(lightAccents));
export const accentAt = (index: number) => accents[accentOrder[index % accentOrder.length]];
export const shadow = light.shadow;
export const type = makeType(lightColors) as ReturnType<typeof makeType>;
export const theme = light;

let currentMode: ThemeMode = 'light';

export function applyThemeMode(mode: ThemeMode) {
  currentMode = mode;
  const c = mode === 'dark' ? darkColors : lightColors;
  const a = mode === 'dark' ? darkAccents : lightAccents;
  Object.assign(colors, c);
  (Object.keys(a) as AccentName[]).forEach((k) => Object.assign(accents[k], a[k]));
  Object.assign(type, makeType(c));
}

const BG_TOKENS: (keyof Colors)[] = [
  'bg', 'surface', 'card', 'field', 'inputBackground', 'soft', 'tint', 'primaryLight',
  'secondarySoft', 'secondaryCream', 'border', 'disabled', 'dangerBg', 'successBg', 'warningBg',
];
const TEXT_TOKENS: (keyof Colors)[] = ['text', 'label', 'muted', 'placeholder', 'accent', 'disabledText'];

const bgMap = new Map<string, string>();
const textMap = new Map<string, string>();
BG_TOKENS.forEach((k) => { const key = lightColors[k].toLowerCase(); if (!bgMap.has(key)) bgMap.set(key, darkColors[k]); });
TEXT_TOKENS.forEach((k) => { const key = lightColors[k].toLowerCase(); if (!textMap.has(key)) textMap.set(key, darkColors[k]); });
(Object.keys(lightAccents) as AccentName[]).forEach((k) => {
  const key = lightAccents[k].bg.toLowerCase();
  if (!bgMap.has(key)) bgMap.set(key, darkAccents[k].bg);
});

const parseHex = (v: string): [number, number, number] | null => {
  let h = v.trim().toLowerCase();
  if (!/^#([0-9a-f]{3}|[0-9a-f]{6})$/.test(h)) return null;
  h = h.slice(1);
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
};
const toHex = (r: number, g: number, b: number) =>
  '#' + [r, g, b].map((n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0')).join('');

const darkBg = (v: string) => {
  const hit = bgMap.get(v.toLowerCase());
  if (hit) return hit;
  const rgb = parseHex(v);
  if (!rgb) return v;
  const L = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
  if (L < 0.88) return v;
  const f = 0.07 + (1 - L) * 0.5;
  return toHex(rgb[0] * f, rgb[1] * f, rgb[2] * f);
};
const darkText = (v: string) => {
  const hit = textMap.get(v.toLowerCase());
  if (hit) return hit;
  const rgb = parseHex(v);
  if (!rgb) return v;
  const mx = Math.max(...rgb);
  const mn = Math.min(...rgb);
  const L = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
  const sat = mx === 0 ? 0 : (mx - mn) / mx;
  if (L > 0.45 || sat > 0.35) return v;
  const g = 255 * (0.97 - L * 0.45);
  return toHex(g, g, g);
};

const TEXT_KEYS = new Set(['color', 'tintColor', 'textDecorationColor']);
const darkify = (style: any) => {
  if (!style || typeof style !== 'object') return style;
  const out: any = Array.isArray(style) ? [...style] : { ...style };
  for (const k of Object.keys(out)) {
    const v = out[k];
    if (typeof v !== 'string' || !/color$/i.test(k) || k === 'shadowColor') continue;
    out[k] = TEXT_KEYS.has(k) ? darkText(v) : darkBg(v);
  }
  return out;
};

const rnCreate = StyleSheet.create.bind(StyleSheet);
(StyleSheet as any).create = (styles: any) => {
  const base: any = rnCreate(styles);
  const out: any = {};
  const dark: Record<string, any> = {};
  for (const k of Object.keys(base)) {
    Object.defineProperty(out, k, {
      enumerable: true,
      get: () => (currentMode === 'dark' ? (dark[k] ??= darkify(base[k])) : base[k]),
    });
  }
  return out;
};
