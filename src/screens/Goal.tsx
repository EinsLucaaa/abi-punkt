import { router } from 'expo-router';
import React from 'react';
import {View} from 'react-native';
import { Press as Pressable } from '../components/motion';
import { Feather } from '@expo/vector-icons';
import Svg, { Circle, Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScrollView } from 'react-native';
import { useStore } from '../store';
import { BigButton, Heading, IconBtn, T, tap } from '../components/ui';
import { pointLabel, pointsForGrade } from '../logic/calc';
import { C } from '../theme';
import { Animated } from 'react-native';
import { Pop, Stagger, useTween } from '../components/motion';

const PRESETS = [10, 15, 20, 25];
const fmt = (k: number) => (k / 10).toFixed(1).replace('.', ',');
const TRACK = 300;

export function Goal({ onboarding, back }: { back?: boolean; onboarding?: { onBack: () => void; onDone: () => void } }) {
  const { target, calc, cfg, dispatch } = useStore();
  const ins = useSafeAreaInsets();
  const pos = useTween((Math.round(target * 10) - 10) / 30, 260, (Math.round(target * 10) - 10) / 30);
  if (!calc || !cfg) return null;
  const k = Math.round(target * 10);
  const set = (v: number) => { tap(); dispatch({ t: 'target', g: Math.min(40, Math.max(10, v)) / 10 }); };
  const need = pointsForGrade(target);
  const hasB1 = calc.filledCourses > 0;
  const needB2 = need - calc.block1;
  const avg = needB2 / (cfg.exams.length * cfg.examMult);
  const feasible = needB2 <= calc.block2Max;
  const pct = (k - 10) / 30;

  return (
    <View style={{ flex: 1, backgroundColor: C.skyBg }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: Math.max(ins.top, 20) + 12, paddingHorizontal: 24, paddingBottom: onboarding ? 16 : 100, maxWidth: 480, width: '100%', alignSelf: 'center' }}>
        {onboarding ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 46 }}>
            <IconBtn icon="arrow-left" label="Zurück" onPress={onboarding.onBack} />
            <T w={700} size={17}>4 <T w={700} size={17} color={C.muted}>/ 4</T></T>
          </View>
        ) : back ? (
          <View style={{ height: 46, justifyContent: 'center' }}><IconBtn icon="arrow-left" label="Zurück" onPress={() => router.back()} /></View>
        ) : null}
        <Svg width={342} height={90} viewBox="0 0 342 90" fill="none" stroke={C.ink} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" style={{ marginTop: 6, alignSelf: 'center' }}>
          <Circle cx={250} cy={48} r={34} fill="#fff" /><Circle cx={250} cy={48} r={22} /><Circle cx={250} cy={48} r={9} fill={C.accent} />
          <Path d="M250 48 L292 10 M284 8 l8 2 -2 8" />
          <Path d="M40 40 l4 9 10 2 -7 7 2 10 -9 -5 -9 5 2 -10 -7 -7 10 -2 z" fill={C.yellow} />
          <Path d="M110 70 q8 -12 16 0 t16 0" /><Path d="M170 20 l7 -7 7 7 7 -7" />
        </Svg>
        <View style={{ marginTop: 14 }}><Heading top="Was ist dein" mark="Wunschschnitt?" /></View>
        <T w={500} size={16} color="#4E5268" style={{ marginTop: 8 }}>Wir zeigen dir, wie viele Punkte dir noch fehlen.</T>

        <View style={{ marginTop: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Pressable accessibilityLabel="Schnitt verbessern" onPress={() => set(k - 1)} style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}><Feather name="minus" size={24} color={C.ink} /></Pressable>
          <Pop value={k}><T w={800} size={96} style={{ letterSpacing: -5, lineHeight: 114, paddingRight: 8, marginVertical: -7 }}>{fmt(k)}</T></Pop>
          <Pressable accessibilityLabel="Schnitt erhöhen" onPress={() => set(k + 1)} style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}><Feather name="plus" size={24} color="#fff" /></Pressable>
        </View>

        <View style={{ height: 50, marginTop: 18, width: TRACK, alignSelf: 'center' }}>
          <View style={{ position: 'absolute', left: 0, right: 0, top: 24, height: 2, backgroundColor: C.accentDeep }} />
          <View style={{ position: 'absolute', left: 0, right: 0, top: 18, flexDirection: 'row', justifyContent: 'space-between' }}>
            {[0, 1, 2, 3, 4, 5, 6].map((i) => <View key={i} style={{ width: 2, height: 14, borderRadius: 1, backgroundColor: C.accentDeep }} />)}
          </View>
          <Animated.View style={{ position: 'absolute', top: 4, left: pos.interpolate({ inputRange: [0, 1], outputRange: [0, TRACK - 42] }), width: 42, height: 42, alignItems: 'center', justifyContent: 'center' }}>
            <View style={{ width: 34, height: 34, transform: [{ rotate: '45deg' }], backgroundColor: '#fff', borderWidth: 2, borderColor: C.ink, borderRadius: 8 }} />
          </Animated.View>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: TRACK, alignSelf: 'center' }}>
          <T w={700} size={13} color="#4E5268">1,0</T><T w={700} size={13} color="#4E5268">4,0</T>
        </View>
        <T w={600} size={16} color="#4E5268" style={{ marginTop: 10, textAlign: 'center' }}>mind. <T w={800} size={16}>{need}</T> von 900 Punkten</T>

        <View style={{ marginTop: 14, flexDirection: 'row', gap: 8 }}>
          {PRESETS.map((v) => (
            <Pressable key={v} accessibilityState={{ selected: v === k }} onPress={() => set(v)} style={{ flex: 1, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: v === k ? C.ink : '#fff' }}>
              <T w={800} size={16} color={v === k ? '#fff' : C.ink}>{fmt(v)}</T>
            </Pressable>
          ))}
        </View>

        <View style={{ marginTop: 14, borderRadius: 24, backgroundColor: '#fff', padding: 12, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: feasible ? C.yellow : C.pink, alignItems: 'center', justifyContent: 'center' }}>
            <Feather name={feasible ? 'zap' : 'alert-circle'} size={20} color={C.ink} />
          </View>
          <View style={{ flex: 1 }}>
            {!hasB1 ? (
              <><T w={700} size={16}>Noch keine Kurse</T><T w={500} size={13} color={C.muted}>Trag Halbjahresnoten ein, dann rechnen wir für dich.</T></>
            ) : feasible ? (
              <><T w={700} size={16}>Ø {Math.max(0, avg).toFixed(1).replace('.', ',')} Punkte pro Prüfung</T>
                <T w={500} size={13} color={C.muted}>{needB2 <= 100 ? 'Praktisch sicher – nur noch bestehen.' : `Etwa eine ${pointLabel(Math.min(15, Math.ceil(avg)))} in jeder Abiturprüfung.`}</T></>
            ) : (
              <><T w={700} size={16}>Mit Block I nicht mehr drin</T><T w={500} size={13} color={C.muted}>Selbst mit 15 Punkten überall reicht es nicht.</T></>
            )}
          </View>
        </View>
      </ScrollView>
      {onboarding ? (
        <View style={{ paddingHorizontal: 24, paddingBottom: Math.max(ins.bottom, 16) + 8, paddingTop: 8, maxWidth: 480, width: '100%', alignSelf: 'center', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Pressable onPress={onboarding.onDone} style={{ padding: 12 }}><T w={700} size={16} color="#4E5268">Überspringen</T></Pressable>
          <Pressable onPress={onboarding.onDone} style={{ height: 62, paddingLeft: 24, paddingRight: 8, borderRadius: 31, backgroundColor: C.ink, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <T w={700} size={17} color="#fff">Fertig</T>
            <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}><Feather name="arrow-right" size={20} color={C.ink} /></View>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}
