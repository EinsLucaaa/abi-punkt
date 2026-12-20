import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, View, Easing, Pressable, PressableProps, StyleProp, ViewStyle } from 'react-native';

/** cubic-bezier(0.23, 1, 0.32, 1) – starkes ease-out für UI */
export const EASE = Easing.bezier(0.23, 1, 0.32, 1);

let reduce = false;
AccessibilityInfo.isReduceMotionEnabled().then((v) => { reduce = v; }).catch(() => {});
AccessibilityInfo.addEventListener('reduceMotionChanged', (v) => { reduce = v; });
let calm = false;
export const setCalm = (v: boolean) => { calm = v; };
export const reduced = () => reduce || calm;

const AP = Animated.createAnimatedComponent(Pressable);

type PStyle = StyleProp<ViewStyle> | ((s: { pressed: boolean }) => StyleProp<ViewStyle>);

/** Drop-in für Pressable: skaliert beim Drücken auf 0.97 (120ms rein, 180ms raus) */
export function Press({ style, scaleTo = 0.97, onPressIn, onPressOut, ...rest }: Omit<PressableProps, 'style'> & { style?: PStyle; scaleTo?: number }) {
  const s = useRef(new Animated.Value(1)).current;
  const to = (v: number, ms: number) => Animated.timing(s, { toValue: v, duration: reduce ? 0 : ms, easing: EASE, useNativeDriver: true }).start();
  const resolved = typeof style === 'function' ? style({ pressed: false }) : style;
  return (
    <AP {...rest} onPressIn={(e) => { to(scaleTo, 120); onPressIn?.(e); }} onPressOut={(e) => { to(1, 180); onPressOut?.(e); }}
      style={[resolved, { transform: [{ scale: s }] }]} />
  );
}

/** Eingang: Fade + 8px nach oben, 260ms, gestaffelt */
export function Enter({ index = 0, style, children, slide = 8, delay = 45 }: { index?: number; style?: StyleProp<ViewStyle>; children?: React.ReactNode; slide?: number; delay?: number }) {
  const v = useRef(new Animated.Value(reduce ? 1 : 0)).current;
  useEffect(() => {
    if (reduce) return;
    Animated.timing(v, { toValue: 1, duration: 260, delay: Math.min(index, 8) * delay, easing: EASE, useNativeDriver: true }).start();
  }, []);
  return (
    <Animated.View style={[style, { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [reduce ? 0 : slide, 0] }) }] }]}>
      {children}
    </Animated.View>
  );
}

/** Kinder einzeln gestaffelt einblenden */
export function Stagger({ children, start = 0, style }: { children: React.ReactNode; start?: number; style?: StyleProp<ViewStyle> }) {
  return <View style={style}>{React.Children.toArray(children).map((c, i) => <Enter key={i} index={i + start}>{c}</Enter>)}</View>;
}

export function useTween(target: number, ms = 520, from = 0) {
  const v = useRef(new Animated.Value(from)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: target, duration: reduce ? 0 : ms, easing: EASE, useNativeDriver: false }).start();
  }, [target]);
  return v;
}

/** Zahl zählt weich zum Zielwert */
export function useCountUp(target: number, ms = 650, from = 0) {
  const [n, setN] = useState(reduce ? target : from);
  const v = useRef(new Animated.Value(reduce ? target : from)).current;
  useEffect(() => {
    const id = v.addListener(({ value }) => setN((p) => (Math.abs(p - value) < 0.5 ? p : Math.round(value))));
    Animated.timing(v, { toValue: target, duration: reduce ? 0 : ms, easing: EASE, useNativeDriver: false }).start();
    return () => v.removeListener(id);
  }, [target]);
  return n;
}

/** Zählt weich zum Wert – der Re-Render bleibt auf diese kleine Komponente begrenzt */
export function Count({ value, from = 0, ms = 650, children }: { value: number; from?: number; ms?: number; children: (n: number) => React.ReactNode }) {
  const n = useCountUp(value, ms, from);
  return <>{children(n)}</>;
}

/** Breite wächst weich auf pct (0–1) – per scaleX auf dem UI-Thread */
export function Bar({ pct, style, color }: { pct: number; style?: StyleProp<ViewStyle>; color: string }) {
  const v = useRef(new Animated.Value(Math.max(0, Math.min(1, pct)))).current;
  const first = useRef(true);
  useEffect(() => {
    if (first.current && !reduce) { first.current = false; v.setValue(0); }
    Animated.timing(v, { toValue: Math.max(0, Math.min(1, pct)), duration: reduce ? 0 : 520, easing: EASE, useNativeDriver: true }).start();
  }, [pct]);
  return <Animated.View style={[style, { width: '100%', backgroundColor: color, transformOrigin: 'left center', transform: [{ scaleX: v }] }]} />;
}

/** Höhe wächst weich (scaleY vom Boden, UI-Thread) */
export function Grow({ h, style, children }: { h: number; style?: StyleProp<ViewStyle>; children?: React.ReactNode }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: reduce ? 0 : 520, easing: EASE, useNativeDriver: true }).start(); }, []);
  return <Animated.View style={[style, { height: h, transformOrigin: 'center bottom', transform: [{ scaleY: v }] }]}>{children}</Animated.View>;
}

/** Kurzer Puls, wenn sich value ändert (nicht beim ersten Render) */
export function Pop({ value, children, style }: { value: unknown; children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const s = useRef(new Animated.Value(1)).current;
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (reduce) return;
    s.setValue(0.88);
    Animated.spring(s, { toValue: 1, stiffness: 420, damping: 18, mass: 0.7, useNativeDriver: true }).start();
  }, [value]);
  return <Animated.View style={[style, { transform: [{ scale: s }] }]}>{children}</Animated.View>;
}

/** Fliegt per Spring aus (fx, fy, fr°) an die Zielposition (rot°) und schwebt danach leicht */
export function Fly({ fx = 0, fy = 0, fr = 0, rot = 0, delay = 0, bob = 5, bobMs = 1500, style, children }: {
  fx?: number; fy?: number; fr?: number; rot?: number; delay?: number; bob?: number; bobMs?: number; style?: StyleProp<ViewStyle>; children?: React.ReactNode;
}) {
  const v = useRef(new Animated.Value(reduce ? 1 : 0)).current;
  const b = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduce) return;
    Animated.spring(v, { toValue: 1, delay, stiffness: 110, damping: 13, mass: 0.9, useNativeDriver: true }).start();
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(b, { toValue: 1, duration: bobMs, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(b, { toValue: 0, duration: bobMs, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    const t = setTimeout(() => loop.start(), delay + 700);
    return () => { clearTimeout(t); loop.stop(); };
  }, []);
  const lerp = (a: number, z: number) => v.interpolate({ inputRange: [0, 1], outputRange: [a, z] });
  return (
    <Animated.View style={[style, {
      opacity: v.interpolate({ inputRange: [0, 0.35, 1], outputRange: [0, 1, 1], extrapolate: 'clamp' }),
      transform: [
        { translateX: lerp(fx, 0) },
        { translateY: Animated.add(lerp(fy, 0), b.interpolate({ inputRange: [0, 1], outputRange: [0, -bob] })) },
        { rotate: v.interpolate({ inputRange: [0, 1], outputRange: [`${fr}deg`, `${rot}deg`] }) },
      ],
    }]}>
      {children}
    </Animated.View>
  );
}
