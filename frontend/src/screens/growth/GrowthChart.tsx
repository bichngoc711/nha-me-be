import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, LayoutChangeEvent, PanResponder, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, G, Line, LinearGradient, Path, Stop, Text as SText } from 'react-native-svg';
import { Theme } from '../../constants/theme';
import { useStyles, useTheme } from '../../context/ThemeContext';
import { haptics } from '../../utils/haptics';
import { Measurement, useGrowth } from './GrowthContext';
import { assess, fmtDate, fmtNum, fromISO, META, Metric, monthsBetween } from './growthData';
import { fmtPercentile, fmtZ, Tone, toneColors } from './whoZScore';

const H = 230;
const P = { l: 38, r: 30, t: 14, b: 28 };

type Props = {
  metric: Metric;
  birth: Date | null;
  records: Measurement[];
};

type Pt = { x: number; y: number; date: string; id: string };
type CurvePt = { x: number; v: Record<number, number> };
const LINES = [3, 15, 50, 85, 97];

const fmtAge = (months: number) => {
  if (months < 1) return `${Math.max(0, Math.round(months * 30.4))} ngày tuổi`;
  const m = Math.floor(months);
  if (m < 24) return `${m} tháng tuổi`;
  const y = Math.floor(m / 12);
  const r = m % 12;
  return r ? `${y} tuổi ${r} tháng` : `${y} tuổi`;
};

export default function GrowthChart({ metric, birth, records }: Props) {
  const { refAt, bandAt, assessAt, curvesAt } = useGrowth();
  const { colors, isDark } = useTheme();
  const s = useStyles(makeStyles);
  const meta = META[metric];
  const key = meta.key;

  const [W, setW] = useState(320);
  const [sel, setSel] = useState<number | null>(null);

  const data = useMemo(() => {
    const pts = records
      .filter((r) => typeof r[key] === 'number')
      .sort((a, b) => (a.date < b.date ? -1 : 1));
    if (pts.length === 0) return null;

    const base = birth ?? fromISO(pts[0].date);
    const mine: Pt[] = pts.map((r) => ({
      x: Math.max(0, monthsBetween(base, fromISO(r.date))),
      y: r[key] as number,
      date: r.date,
      id: r.id,
    }));

    const xMin = Math.max(0, Math.floor(mine[0].x) - 1);
    const xMax = Math.max(Math.ceil(mine[mine.length - 1].x) + 1, xMin + 3);

    const curves: CurvePt[] = [];
    if (birth) {
      for (let m = xMin; m <= xMax; m++) {
        const c = curvesAt(metric, m);
        if (c && c.length) curves.push({ x: m, v: Object.fromEntries(c.map((r) => [r.p, r.v])) });
      }
    }

    const ys: number[] = mine.map((p) => p.y);
    curves.forEach((c) => {
      const lo = c.v[3];
      const hi = c.v[97];
      if (lo !== undefined) ys.push(lo);
      if (hi !== undefined) ys.push(hi);
    });
    const span = Math.max(...ys) - Math.min(...ys) || 1;
    const yMin = Math.floor((Math.min(...ys) - span * 0.06) * 2) / 2;
    const yMax = Math.ceil((Math.max(...ys) + span * 0.06) * 2) / 2;
    return { mine, curves, xMin, xMax, yMin, yMax };
  }, [records, key, birth, metric, curvesAt]);

  useEffect(() => {
    setSel(null);
  }, [data]);

  const fade = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    fade.setValue(0);
    Animated.timing(fade, { toValue: 1, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [metric, fade]);

  const geo = useRef({ W, data, sel });
  geo.current = { W, data, sel };

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > Math.abs(g.dy),
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => pick(e.nativeEvent.locationX),
      onPanResponderMove: (e) => pick(e.nativeEvent.locationX),
    }),
  ).current;

  function pick(touchX: number) {
    const { W: w, data: d, sel: cur } = geo.current;
    if (!d) return;
    const inner = w - P.l - P.r;
    const months = d.xMin + ((touchX - P.l) / inner) * (d.xMax - d.xMin);
    let best = 0;
    d.mine.forEach((p, i) => {
      if (Math.abs(p.x - months) < Math.abs(d.mine[best].x - months)) best = i;
    });
    const curIdx = cur !== null && cur < d.mine.length ? cur : d.mine.length - 1;
    if (best !== curIdx) {
      haptics.select();
      setSel(best);
    }
  }

  if (!data) return null;
  const { mine, curves, xMin, xMax, yMin, yMax } = data;

  const inner = W - P.l - P.r;
  const px = (x: number) => P.l + ((x - xMin) / (xMax - xMin)) * inner;
  const py = (y: number) => H - P.b - ((y - yMin) / (yMax - yMin || 1)) * (H - P.t - P.b);

  const linePath = mine.map((p, i) => `${i === 0 ? 'M' : 'L'}${px(p.x)},${py(p.y)}`).join(' ');
  const baseY = H - P.b;
  const areaPath =
    mine.length > 1
      ? `${linePath} L${px(mine[mine.length - 1].x)},${baseY} L${px(mine[0].x)},${baseY} Z`
      : '';

  const curveOf = (p: number) => curves.filter((c) => c.v[p] !== undefined);
  const pathOf = (p: number) =>
    curveOf(p)
      .map((c, i) => `${i === 0 ? 'M' : 'L'}${px(c.x)},${py(c.v[p])}`)
      .join(' ');
  const lo = curveOf(3);
  const hi = curveOf(97);
  const bandPath =
    lo.length > 1 && hi.length > 1
      ? [
          ...hi.map((c, i) => `${i === 0 ? 'M' : 'L'}${px(c.x)},${py(c.v[97])}`),
          ...[...lo].reverse().map((c) => `L${px(c.x)},${py(c.v[3])}`),
          'Z',
        ].join(' ')
      : '';
  const hasCurves = !!bandPath;
  const last = curves[curves.length - 1];

  const yTicks = [0, 1, 2, 3].map((i) => yMin + ((yMax - yMin) * i) / 3);
  const xCount = Math.min(xMax - xMin, 6);
  const xTicks = Array.from({ length: xCount + 1 }, (_, i) => Math.round(xMin + ((xMax - xMin) * i) / xCount));

  const selIdx = sel !== null && sel < mine.length ? sel : mine.length - 1;
  const cur = mine[selIdx];
  const prev = selIdx > 0 ? mine[selIdx - 1] : null;
  const delta = cur && prev ? cur.y - prev.y : null;
  const curBand = cur && birth ? bandAt(metric, cur.x) : undefined;
  const curRef = cur && birth ? refAt(metric, cur.x) : undefined;
  const za = cur && birth ? assessAt(metric, cur.y, cur.x) : undefined;
  const fallback = cur && birth && !za ? assess(metric, cur.y, curRef, curBand) : null;
  const verdict = za
    ? { label: za.cls.label, tone: za.cls.tone as Tone }
    : fallback
      ? { label: fallback.label, tone: (fallback.ok ? 'ok' : 'warn') as Tone }
      : null;
  const vc = verdict ? toneColors(colors, verdict.tone) : null;

  const onLayout = (e: LayoutChangeEvent) => {
    const w = Math.round(e.nativeEvent.layout.width);
    if (w > 0 && w !== W) setW(w);
  };

  const lineColor = colors.accent;
  const bandColor = colors.success;

  return (
    <View style={{ gap: 12 }}>
      {/* Giá trị của lần đo đang chọn */}
      {cur && (
        <View style={s.readout} accessible accessibilityLiveRegion="polite">
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={s.bigNum}>
              {fmtNum(cur.y)} <Text style={s.unit}>{meta.unit}</Text>
            </Text>
            <Text style={s.sub}>
              {fmtDate(cur.date)}
              {birth ? `  •  ${fmtAge(cur.x)}` : ''}
            </Text>
          </View>
          <View style={{ alignItems: 'flex-end', gap: 6 }}>
            {verdict && vc && (
              <View style={[s.pill, { backgroundColor: vc.bg }]}>
                <Text style={[s.pillText, { color: vc.fg }]}>{verdict.label}</Text>
              </View>
            )}
            {za && (
              <Text style={s.zText}>
                Z {fmtZ(za.z)}  •  {fmtPercentile(za.percentile)}
              </Text>
            )}
            {delta !== null && (
              <Text style={[s.delta, { color: delta >= 0 ? colors.success : colors.danger }]}>
                {delta > 0 ? '+' : ''}
                {fmtNum(delta)} {meta.unit} so với lần trước
              </Text>
            )}
          </View>
        </View>
      )}

      {/* Biểu đồ: chạm hoặc kéo ngang để chọn lần đo */}
      <View onLayout={onLayout} {...pan.panHandlers}>
        <Animated.View style={{ opacity: fade }} pointerEvents="none">
          <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
            <Defs>
              <LinearGradient id="area" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={lineColor} stopOpacity={isDark ? 0.32 : 0.22} />
                <Stop offset="1" stopColor={lineColor} stopOpacity={0} />
              </LinearGradient>
            </Defs>

            {/* lưới ngang */}
            {yTicks.map((t, i) => (
              <G key={`y${i}`}>
                <Line x1={P.l} x2={W - P.r} y1={py(t)} y2={py(t)} stroke={colors.border} strokeWidth={1} />
                <SText x={P.l - 8} y={py(t) + 3} fontSize={10} fill={colors.muted} textAnchor="end">
                  {fmtNum(t)}
                </SText>
              </G>
            ))}

            {xTicks.map((t, i) => (
              <SText key={`x${i}`} x={px(t)} y={H - 8} fontSize={10} fill={colors.muted} textAnchor="middle">
                {t}
              </SText>
            ))}

            {/* vùng chuẩn WHO: P3 … P97 và các đường percentile */}
            {hasCurves && <Path d={bandPath} fill={bandColor} fillOpacity={isDark ? 0.16 : 0.12} />}
            {hasCurves &&
              LINES.map((p) => {
                const d = pathOf(p);
                if (!d) return null;
                const major = p === 3 || p === 97;
                return (
                  <Path
                    key={`p${p}`}
                    d={d}
                    fill="none"
                    stroke={bandColor}
                    strokeOpacity={p === 50 ? 0.85 : major ? 0.6 : 0.4}
                    strokeWidth={p === 50 ? 1.5 : 1}
                    strokeDasharray={p === 50 ? '5,4' : major ? undefined : '2,3'}
                  />
                );
              })}
            {hasCurves &&
              last &&
              LINES.map((p) =>
                last.v[p] === undefined ? null : (
                  <SText
                    key={`pl${p}`}
                    x={W - P.r + 4}
                    y={py(last.v[p]) + 3}
                    fontSize={9}
                    fill={colors.muted}
                  >
                    {`P${p}`}
                  </SText>
                ),
              )}

            {/* số đo của bé */}
            {!!areaPath && <Path d={areaPath} fill="url(#area)" />}
            {mine.length > 1 && (
              <Path d={linePath} fill="none" stroke={lineColor} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
            )}

            {/* đường dóng + điểm đang chọn */}
            {cur && (
              <Line
                x1={px(cur.x)}
                x2={px(cur.x)}
                y1={P.t}
                y2={baseY}
                stroke={lineColor}
                strokeOpacity={0.35}
                strokeWidth={1}
                strokeDasharray="3,3"
              />
            )}
            {mine.map((p, i) => {
              const on = i === selIdx;
              return (
                <G key={p.id || i}>
                  {on && <Circle cx={px(p.x)} cy={py(p.y)} r={11} fill={lineColor} fillOpacity={0.18} />}
                  <Circle
                    cx={px(p.x)}
                    cy={py(p.y)}
                    r={on ? 5.5 : 3.5}
                    fill={on ? lineColor : colors.surface}
                    stroke={lineColor}
                    strokeWidth={2.5}
                  />
                </G>
              );
            })}
          </Svg>
        </Animated.View>
      </View>

      {/* chú giải */}
      <View style={s.legend}>
        <View style={s.legendItem}>
          <View style={[s.swatchLine, { backgroundColor: lineColor }]} />
          <Text style={s.legendText}>Số đo của bé</Text>
        </View>
        {hasCurves && (
          <View style={s.legendItem}>
            <View style={[s.swatchBox, { backgroundColor: bandColor, opacity: isDark ? 0.45 : 0.35 }]} />
            <Text style={s.legendText}>Vùng P3–P97 (WHO)</Text>
          </View>
        )}
        <Text style={s.legendText}>Trục ngang: tháng tuổi</Text>
      </View>
    </View>
  );
}

const makeStyles = ({ colors, type, radius }: Theme) =>
  StyleSheet.create({
    readout: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      gap: 12,
      padding: 14,
      borderRadius: radius.md,
      backgroundColor: colors.soft,
    },
    bigNum: { ...type.display, fontSize: 32, lineHeight: 38, fontVariant: ['tabular-nums'] },
    unit: { ...type.h2, color: colors.muted },
    sub: { ...type.body },
    delta: { ...type.body, fontWeight: '600' },
    zText: { ...type.body, fontSize: 12, fontVariant: ['tabular-nums'] },
    pill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill },
    pillText: { fontFamily: type.caption.fontFamily, fontWeight: '700', fontSize: 11, lineHeight: 15 },
    legend: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 16, rowGap: 6, justifyContent: 'center' },
    legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    legendText: { ...type.body, fontSize: 12 },
    swatchLine: { width: 14, height: 3, borderRadius: 2 },
    swatchBox: { width: 14, height: 10, borderRadius: 3 },
  });
