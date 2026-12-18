import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing } from 'react-native';
export function useReduceMotion(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    let on = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((v) => on && setReduce(v))
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => {
      on = false;
      sub.remove();
    };
  }, []);
  return reduce;
}

/** Giá trị chạy qua lại 0 → 1 → 0 liên tục (nhún nhảy, thở). Dùng với `.interpolate(...)`. */
export function useLoop(duration: number, delay = 0, disabled = false): Animated.Value {
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (disabled) {
      v.setValue(0);
      return;
    }
    const step = (to: number) =>
      Animated.timing(v, { toValue: to, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: true });
    const loop = Animated.loop(Animated.sequence([Animated.delay(delay), step(1), step(0)]));
    loop.start();
    return () => loop.stop();
  }, [v, duration, delay, disabled]);
  return v;
}
