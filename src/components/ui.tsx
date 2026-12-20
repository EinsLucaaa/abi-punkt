import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, KeyboardAvoidingView, Modal, PanResponder, Platform, ScrollView, StyleProp, Text, TextProps, TextStyle, useWindowDimensions, View, ViewStyle } from 'react-native';
import { EASE, Press as Pressable, reduced, setCalm } from './motion';
import * as Haptics from 'expo-haptics';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C } from '../theme';

const FONT = { 500: 'Urbanist_500Medium', 600: 'Urbanist_600SemiBold', 700: 'Urbanist_700Bold', 800: 'Urbanist_800ExtraBold' } as const;

export function T({ w = 600, size = 15, color = C.ink, style, ...p }: TextProps & { w?: keyof typeof FONT; size?: number; color?: string }) {
  return <Text {...p} style={[{ fontFamily: FONT[w], fontSize: size, color }, style as StyleProp<TextStyle>]} />;
}

let hapticsOn = true;
export const setPrefs = (h: boolean, calm: boolean) => { hapticsOn = h; setCalm(calm); };
export const tap = () => { if (hapticsOn && Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {}); };
export const thud = () => { if (hapticsOn && Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); };

/** Überschrift mit Marker-Highlight hinter dem letzten Wort */
export function Heading({ top, prefix, mark, size = 36, hl = C.accent }: { top?: string; prefix?: string; mark: string; size?: number; hl?: string }) {
  const ts = { letterSpacing: -size * 0.035, lineHeight: size * 1.06 };
  return (
    <View accessibilityRole="header">
      {top ? <T w={800} size={size} style={ts}>{top}</T> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start' }}>
        {prefix ? <T w={800} size={size} style={ts}>{prefix}</T> : null}
        <View>
          <View style={{ position: 'absolute', left: -3, right: -3, bottom: size * 0.1, height: size * 0.38, borderRadius: 4, backgroundColor: hl }} />
          <T w={800} size={size} style={ts}>{mark}</T>
        </View>
      </View>
    </View>
  );
}

export function BigButton({ label, onPress, style, color = C.ink, textColor = C.white }: { label: string; onPress: () => void; style?: StyleProp<ViewStyle>; color?: string; textColor?: string }) {
  return (
    <Pressable onPress={() => { thud(); onPress(); }} style={({ pressed }) => [{ height: 58, borderRadius: 29, backgroundColor: color, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.985 : 1 }] }, style]}>
      <T w={700} size={18} color={textColor}>{label}</T>
    </Pressable>
  );
}

export function IconBtn({ icon, onPress, label, dark, size = 46, badge, bg }: { icon: keyof typeof Feather.glyphMap; onPress: () => void; label: string; dark?: boolean; size?: number; badge?: boolean; bg?: string }) {
  return (
    <Pressable accessibilityLabel={label} onPress={() => { tap(); onPress(); }} style={({ pressed }) => [{ width: size, height: size, borderRadius: size / 2, backgroundColor: dark ? C.ink : bg ?? C.white, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.8 : 1 }]}>
      <Feather name={icon} size={20} color={dark ? C.white : C.ink} />
      {badge ? <View style={{ position: 'absolute', top: 10, right: 11, width: 8, height: 8, borderRadius: 4, backgroundColor: C.red }} /> : null}
    </Pressable>
  );
}

export function Chip({ label, on, onPress, color = C.white, icon, surface = C.white, dim }: { label: string; on?: boolean; onPress: () => void; color?: string; icon?: string; surface?: string; dim?: boolean }) {
  return (
    <Pressable onPress={() => { tap(); onPress(); }} style={({ pressed }) => [{ height: 40, paddingHorizontal: 16, borderRadius: 20, justifyContent: 'center', flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: on ? color : surface, borderWidth: 2, borderColor: on ? C.ink : surface, opacity: dim ? 0.4 : 1 }]}>
      {icon ? <MaterialCommunityIcons name={icon as any} size={17} color={C.ink} /> : null}
      <T w={700} size={15}>{label}</T>
    </Pressable>
  );
}

/** Scroll-Seite mit Hintergrund */
export function Page({ children, bg = C.bg, bottomPad = 100, top }: { children: React.ReactNode; bg?: string; bottomPad?: number; top?: React.ReactNode }) {
  const ins = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: bg }}>
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingTop: Math.max(ins.top, 20) + 12, paddingBottom: bottomPad, maxWidth: 480, width: '100%', alignSelf: 'center' }}>
        {children}
      </ScrollView>
      {top}
    </View>
  );
}


/** Bottom-Sheet: federt hoch, per Wischen nach unten schließbar */
export function Sheet({ visible, onClose, children }: { visible: boolean; onClose: () => void; children: React.ReactNode }) {
  const ins = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [mounted, setMounted] = useState(visible);
  const y = useRef(new Animated.Value(height)).current;
  const fade = useRef(new Animated.Value(0)).current;
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    if (visible) {
      setMounted(true);
      y.setValue(reduced() ? 0 : height);
      Animated.parallel([
        Animated.timing(fade, { toValue: 1, duration: 220, useNativeDriver: true }),
        Animated.spring(y, { toValue: 0, stiffness: 300, damping: 30, mass: 1, useNativeDriver: true }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(fade, { toValue: 0, duration: 140, useNativeDriver: true }),
        Animated.timing(y, { toValue: height, duration: reduced() ? 0 : 180, easing: EASE, useNativeDriver: true }),
      ]).start(({ finished }) => { if (finished) setMounted(false); });
    }
  }, [visible]);
  const pan = useRef(PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => g.dy > 6 && Math.abs(g.dy) > Math.abs(g.dx),
    onPanResponderMove: (_, g) => { if (g.dy > 0) y.setValue(g.dy); },
    onPanResponderRelease: (_, g) => {
      if (g.dy > 110 || g.vy > 0.6) closeRef.current();
      else Animated.spring(y, { toValue: 0, stiffness: 300, damping: 28, useNativeDriver: true }).start();
    },
  })).current;
  return (
    <Modal visible={mounted} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Animated.View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(17,17,20,0.45)', opacity: fade }}>
          <Pressable accessibilityLabel="Schließen" onPress={onClose} scaleTo={1} style={{ flex: 1 }} />
        </Animated.View>
        <Animated.View style={{ transform: [{ translateY: y }], backgroundColor: C.white, borderTopLeftRadius: 36, borderTopRightRadius: 36, maxWidth: 520, width: '100%', alignSelf: 'center', maxHeight: height * 0.92 }}>
          <View {...pan.panHandlers} style={{ paddingTop: 10, paddingBottom: 6, alignItems: 'center' }}>
            <View style={{ width: 40, height: 5, borderRadius: 3, backgroundColor: '#D5D8E4' }} />
          </View>
          <ScrollView bounces={false} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 6, paddingBottom: Math.max(ins.bottom, 12) + 22, gap: 16 }}>
            {children}
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export function SheetHeader({ title, subtitle, left, onClose }: { title: string; subtitle?: string; left?: React.ReactNode; onClose: () => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      {left}
      <View style={{ flex: 1 }}>
        <T w={800} size={left ? 22 : 26} style={{ letterSpacing: -0.6 }} numberOfLines={1}>{title}</T>
        {subtitle ? <T w={600} size={14} color={C.muted}>{subtitle}</T> : null}
      </View>
      <IconBtn icon="x" label="Schließen" size={44} onPress={onClose} bg={C.bg} />
    </View>
  );
}

/** Zentrierter Dialog (scale .94 → 1) */
export function Dialog({ visible, onClose, children }: { visible: boolean; onClose: () => void; children: React.ReactNode }) {
  const [mounted, setMounted] = useState(visible);
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (visible) { setMounted(true); Animated.spring(v, { toValue: 1, stiffness: 320, damping: 26, useNativeDriver: true }).start(); }
    else Animated.timing(v, { toValue: 0, duration: 140, useNativeDriver: true }).start(({ finished }) => { if (finished) setMounted(false); });
  }, [visible]);
  return (
    <Modal visible={mounted} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <Animated.View style={{ flex: 1, backgroundColor: 'rgba(17,17,20,0.45)', opacity: v, justifyContent: 'center', padding: 20 }}>
        <Pressable accessibilityLabel="Schließen" onPress={onClose} scaleTo={1} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
        <Animated.View style={{ transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1] }) }], backgroundColor: C.white, borderRadius: 34, paddingTop: 26, paddingHorizontal: 22, paddingBottom: 22, alignItems: 'center', gap: 14, maxWidth: 420, width: '100%', alignSelf: 'center' }}>
          {children}
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

/** Segment-Control mit gleitender Auswahl */
export function Segmented({ options, value, onChange, small, bg = C.bg }: { options: string[]; value: number; onChange: (i: number) => void; small?: boolean; bg?: string }) {
  const [w, setW] = useState(0);
  const x = useRef(new Animated.Value(value)).current;
  useEffect(() => { Animated.timing(x, { toValue: value, duration: reduced() ? 0 : 240, easing: EASE, useNativeDriver: true }).start(); }, [value]);
  const itemW = w ? (w - 8) / options.length : 0;
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ flexDirection: 'row', padding: 4, borderRadius: 24, backgroundColor: bg }}>
      {w ? <Animated.View style={{ position: 'absolute', top: 4, left: 4, width: itemW, height: 40, borderRadius: 20, backgroundColor: C.ink, transform: [{ translateX: x.interpolate({ inputRange: [0, Math.max(1, options.length - 1)], outputRange: [0, itemW * Math.max(1, options.length - 1)] }) }] }} /> : null}
      {options.map((o, i) => (
        <Pressable key={o} accessibilityState={{ selected: i === value }} onPress={() => { tap(); onChange(i); }} style={{ flex: 1, height: 40, alignItems: 'center', justifyContent: 'center' }}>
          <T w={700} size={small ? 14 : 15} color={i === value ? C.white : C.ink}>{o}</T>
        </Pressable>
      ))}
    </View>
  );
}

/** Schalter wie im Design: schwarzer Track, blauer Knopf */
export function Toggle({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label: string }) {
  const k = useRef(new Animated.Value(value ? 1 : 0)).current;
  useEffect(() => { Animated.timing(k, { toValue: value ? 1 : 0, duration: reduced() ? 0 : 200, easing: EASE, useNativeDriver: false }).start(); }, [value]);
  return (
    <Pressable accessibilityRole="switch" accessibilityLabel={label} accessibilityState={{ checked: value }} onPress={() => { tap(); onChange(!value); }} scaleTo={0.94}>
      <Animated.View style={{ width: 51, height: 31, borderRadius: 16, backgroundColor: k.interpolate({ inputRange: [0, 1], outputRange: ['#D5D8E4', C.ink] }) }}>
        <Animated.View style={{ position: 'absolute', top: 2, width: 27, height: 27, borderRadius: 14, left: k.interpolate({ inputRange: [0, 1], outputRange: [2, 22] }), backgroundColor: k.interpolate({ inputRange: [0, 1], outputRange: ['#FFFFFF', C.accent] }) }} />
      </Animated.View>
    </Pressable>
  );
}

/** Merkt sich den letzten Nicht-null-Wert – damit Sheet-Inhalt beim Schließen nicht verschwindet */
export function useLast<T>(v: T | null | undefined): T | null {
  const r = useRef<T | null>(null);
  if (v !== null && v !== undefined) r.current = v;
  return r.current;
}
