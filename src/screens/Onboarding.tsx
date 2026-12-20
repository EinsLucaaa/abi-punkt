import React, { useState } from 'react';
import {ScrollView, View} from 'react-native';
import { Press as Pressable } from '../components/motion';
import Svg, { Circle, Path } from 'react-native-svg';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../store';
import { STATES } from '../data/states';
import { BigButton, Chip, Heading, IconBtn, Sheet, SheetHeader, T, tap } from '../components/ui';
import { C, colorFor } from '../theme';
import { CourseSheet, SubjectIcon } from '../components/SubjectSheets';
import { iconFor } from '../data/icons';
import { Goal } from './Goal';
import { Enter, Fly } from '../components/motion';

const sticky = { position: 'absolute', shadowColor: '#283270', shadowOpacity: 0.18, shadowRadius: 16, shadowOffset: { width: 0, height: 10 } } as const;

function TopBar({ step, onBack }: { step: number; onBack: () => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 46 }}>
      <IconBtn icon="arrow-left" label="Zurück" onPress={onBack} />
      <T w={700} size={17}>{step} <T w={700} size={17} color={C.muted}>/ 4</T></T>
    </View>
  );
}

function Shell({ bg = C.bg, children, footer }: { bg?: string; children: React.ReactNode; footer: React.ReactNode }) {
  const ins = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: bg }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: Math.max(ins.top, 20) + 12, paddingHorizontal: 24, paddingBottom: 16, maxWidth: 480, width: '100%', alignSelf: 'center' }}>{children}</ScrollView>
      <View style={{ paddingHorizontal: 24, paddingBottom: Math.max(ins.bottom, 16) + 8, paddingTop: 8, maxWidth: 480, width: '100%', alignSelf: 'center' }}>{footer}</View>
    </View>
  );
}

/* ---------- 1 · Willkommen ---------- */
export function Welcome({ onStart, onSkip, onDemo }: { onStart: () => void; onSkip: () => void; onDemo: () => void }) {
  const ins = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: C.accent }}>
      <View style={{ position: 'absolute', top: 150, left: -60, width: 260, height: 200, borderRadius: 130, backgroundColor: '#B4C6FA' }} />
      <View style={{ position: 'absolute', top: 60, right: -50, width: 200, height: 180, borderRadius: 100, backgroundColor: '#B4C6FA' }} />
      <View style={{ flex: 1, maxWidth: 480, width: '100%', alignSelf: 'center' }}>
        <View style={{ paddingTop: Math.max(ins.top, 20) + 12, paddingHorizontal: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}>
              <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><Path d="M2 9l10-5 10 5-10 5z" /><Path d="M6 11v5c3 2 9 2 12 0v-5" /><Path d="M22 9v5" /></Svg>
            </View>
            <T w={800} size={20} style={{ lineHeight: 20, letterSpacing: -0.4 }}>{'Abi\nPunkt'}</T>
          </View>
          <Pressable onPress={onSkip} style={{ height: 44, paddingHorizontal: 16, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.55)', justifyContent: 'center' }}>
            <T w={700}>Überspringen</T>
          </Pressable>
        </View>
        <View style={{ height: 340, marginTop: 6 }}>
          <Fly fy={30} bob={4} bobMs={2200} delay={0} style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 340 }}>
          <Svg width="100%" height={340} viewBox="0 0 390 340" preserveAspectRatio="xMidYMid meet" fill="none" stroke={C.ink} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
            <Path d="M195 300 C160 280 116 278 72 287 L72 205 C116 196 160 200 195 222 Z" fill="#fff" />
            <Path d="M195 300 C230 280 274 278 318 287 L318 205 C274 196 230 200 195 222 Z" fill="#fff" />
            <Path d="M92 226 C122 220 150 222 176 233 M92 246 C122 240 150 242 176 253 M92 266 C118 261 142 262 160 268" />
            <Path d="M214 233 C240 222 268 220 298 226 M214 253 C240 242 268 240 298 246" />
            <Path d="M195 70 L280 104 L195 138 L110 104 Z" fill={C.ink} />
            <Path d="M150 122 L150 152 C170 168 220 168 240 152 L240 122" fill="#fff" />
            <Path d="M195 104 L262 118 L262 156" />
            <Circle cx={262} cy={162} r={6} fill={C.yellow} />
            <Path d="M56 92 l5 11 12 2 -9 8 2 12 -10 -6 -10 6 2 -12 -9 -8 12 -2 z" fill={C.yellow} />
            <Path d="M300 52 q8 -12 16 0 t16 0 t16 0" />
            <Path d="M30 178 l9 -9 9 9 9 -9 9 9" />
            <Circle cx={330} cy={170} r={16} fill="#fff" />
            <Path d="M325 162 l12 8 -12 8 z" fill={C.ink} />
            <Path d="M195 40 v-14 M168 48 l-8 -10 M222 48 l8 -10" />
          </Svg>
          </Fly>
          <Fly fx={-220} fy={40} fr={-40} rot={-6} delay={250} bob={6} bobMs={1700} style={[sticky, { left: 22, top: 196, backgroundColor: '#fff', borderRadius: 22, paddingVertical: 12, paddingHorizontal: 16 }]}>
            <T w={700} size={12} color={C.muted}>Dein Schnitt</T><T w={800} size={38} style={{ letterSpacing: -1.5, lineHeight: 46, paddingRight: 4, marginVertical: -3 }}>1,4</T>
          </Fly>
          <Fly fx={220} fy={-30} fr={40} rot={5} delay={420} bob={5} bobMs={1400} style={[sticky, { right: 20, top: 214, backgroundColor: C.yellow, borderRadius: 16, paddingVertical: 10, paddingHorizontal: 14 }]}>
            <T w={700} size={14}>Mathe LK · 14 P</T>
          </Fly>
          <Fly fx={40} fy={160} fr={25} rot={-3} delay={600} bob={4} bobMs={1900} style={[sticky, { right: 52, top: 272, backgroundColor: C.ink, borderRadius: 16, paddingVertical: 9, paddingHorizontal: 13 }]}>
            <T w={700} size={13} color="#fff">+18 P bis 1,3</T>
          </Fly>
        </View>
        <Enter slide={90} style={{ flex: 1, marginTop: -6 }}>
        <View style={{ flex: 1, backgroundColor: '#fff', borderTopLeftRadius: 40, borderTopRightRadius: 40, paddingTop: 30, paddingHorizontal: 24, paddingBottom: Math.max(ins.bottom, 16) + 14 }}>
          <Enter index={3}><Heading size={42} top="Dein Abi." mark="Auf den Punkt." /></Enter>
          <Enter index={4}><T w={500} size={17} color={C.muted} style={{ marginTop: 12, lineHeight: 24 }}>Noten eintragen, Schnitt sehen – nach den Regeln deines Bundeslands.</T></Enter>
          <View style={{ flex: 1, minHeight: 12 }} />
          <View style={{ flexDirection: 'row', gap: 6, justifyContent: 'center', marginBottom: 18 }}>
            <View style={{ width: 24, height: 6, borderRadius: 3, backgroundColor: C.ink }} />
            {[0, 1, 2].map((i) => <View key={i} style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: '#D5D8E4' }} />)}
          </View>
          <Enter index={6}><BigButton label="Los geht's" onPress={onStart} /></Enter>
          <Enter index={7}><Pressable onPress={onDemo} style={{ marginTop: 12, alignItems: 'center', padding: 4 }}>
            <T w={600} size={15} color={C.muted}>Erst mal umschauen? <T w={800} size={15}>Beispieldaten</T></T>
          </Pressable></Enter>
        </View>
        </Enter>
      </View>
    </View>
  );
}

/* ---------- 2 · Bundesland ---------- */
export function StateList({ selected, onPick }: { selected: string | null; onPick: (id: string) => void }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {STATES.map((s) => {
        const on = s.id === selected;
        return (
          <Pressable key={s.id} accessibilityState={{ selected: on }} onPress={() => { tap(); onPick(s.id); }}
            style={({ pressed }) => ({ width: '48.6%', flexGrow: 1, minHeight: 52, borderRadius: 18, paddingLeft: 16, paddingRight: 12, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: on ? C.accent : '#fff', opacity: pressed ? 0.8 : 1 })}>
            <T w={700} size={15} style={{ flex: 1, lineHeight: 17 }}>{s.name}</T>
            {on ? <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}><Feather name="check" size={13} color="#fff" /></View> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

export function PickState({ onBack, onNext }: { onBack: () => void; onNext: () => void }) {
  const { stateId, cfg, dispatch } = useStore();
  const sel = stateId ?? 'by';
  const name = STATES.find((s) => s.id === sel)!.name;
  return (
    <Shell footer={<BigButton label={`Weiter mit ${name}`} onPress={() => { if (!stateId) dispatch({ t: 'state', id: sel }); onNext(); }} />}>
      <TopBar step={2} onBack={onBack} />
      <View style={{ marginTop: 16 }}><Heading top="Wo machst du" prefix="dein " mark="Abi?" /></View>
      <T w={500} size={16} color={C.muted} style={{ marginTop: 8, marginBottom: 18 }}>Wir laden die Regeln deines Landes.</T>
      <StateList selected={sel} onPick={(id) => dispatch({ t: 'state', id })} />
      {cfg ? null : null}
    </Shell>
  );
}

/* ---------- 3 · Kurse ---------- */
export function PickCourses({ onBack, onNext }: { onBack: () => void; onNext: () => void }) {
  const { subjects, exams, cfg, dispatch } = useStore();
  const [slot, setSlot] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);
  if (!cfg) return null;
  const lk = subjects.filter((s) => s.lk);
  const toggle = (id: string, on: boolean) => {
    dispatch({ t: 'patch', sid: id, p: { lk: !on }, lkCount: cfg.lkCount });
    if (!on && !exams.some((e) => e.subjectId === id)) {
      const i = exams.findIndex((e) => !e.subjectId);
      if (i >= 0) dispatch({ t: 'exam', i, p: { subjectId: id } });
    }
  };
  return (
    <Shell footer={<BigButton label="Weiter" onPress={onNext} />}>
      <TopBar step={3} onBack={onBack} />
      <View style={{ marginTop: 16 }}><Heading prefix="Deine " mark="Kurse" /></View>
      <T w={500} size={16} color={C.muted} style={{ marginTop: 8 }}>{cfg.lkTerm}-Fächer zählen doppelt.</T>
      <View style={{ marginTop: 16, borderRadius: 24, backgroundColor: C.accent, padding: 14, paddingHorizontal: 16, gap: 4 }}>
        <T w={800} size={16}>{cfg.name}</T>
        <T w={600} size={14}>{cfg.lkCount} {cfg.lkTerm}-Fächer · {cfg.exams.length} Prüfungen ×{String(cfg.examMult).replace('.', ',')} · {cfg.slots} Kurse zählen</T>
      </View>
      <View style={{ marginTop: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <T w={800} size={18}>{cfg.lkTerm}</T>
        <View style={{ height: 28, paddingHorizontal: 12, borderRadius: 14, backgroundColor: C.ink, justifyContent: 'center' }}><T w={700} size={13} color="#fff">{lk.length} / {cfg.lkCount}</T></View>
      </View>
      <View style={{ marginTop: 10, flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {subjects.map((s) => <Chip key={s.id} label={s.name} icon={iconFor(s)} on={s.lk} color={colorFor(s)} onPress={() => toggle(s.id, s.lk)} />)}
        <Chip label="Eigenes Fach" icon="plus" on={false} onPress={() => setAdding(true)} />
      </View>
      <T w={800} size={18} style={{ marginTop: 22 }}>{`Prüfungsfächer (${cfg.exams.length})`}</T>
      <View style={{ marginTop: 10, backgroundColor: '#fff', borderRadius: 24, paddingHorizontal: 14, paddingVertical: 4 }}>
        {exams.map((e, i) => {
          const sub = subjects.find((s) => s.id === e.subjectId);
          return (
            <Pressable key={i} onPress={() => { tap(); setSlot(i); }} style={{ height: 52, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: i < exams.length - 1 ? 1 : 0, borderBottomColor: C.line }}>
              {sub ? <SubjectIcon name={sub.name} icon={iconFor(sub)} color={colorFor(sub)} /> : <View style={{ width: 34, height: 34, borderRadius: 11, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' }}><T w={800} size={13}>{`P${i + 1}`}</T></View>}
              <T w={700} size={16} color={sub ? C.ink : C.muted} style={{ flex: 1 }}>{sub ? sub.name : 'Fach wählen'}</T>
              <T w={600} size={12} color={C.muted} style={{ maxWidth: 120, textAlign: 'right' }}>{cfg.exams[i]}</T>
            </Pressable>
          );
        })}
      </View>
      <SubjectPicker slot={slot} onClose={() => setSlot(null)} />
      <CourseSheet visible={adding} onClose={() => setAdding(false)} />
    </Shell>
  );
}

export function SubjectPicker({ slot, onClose }: { slot: number | null; onClose: () => void }) {
  const { subjects, exams, dispatch } = useStore();
  return (
    <Sheet visible={slot !== null} onClose={onClose}>
      <SheetHeader title={slot !== null ? `Prüfung ${slot + 1}` : ''} subtitle="Welches Fach wird geprüft?" onClose={onClose} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {subjects.map((s) => {
          const taken = exams.some((e, j) => j !== slot && e.subjectId === s.id);
          const on = slot !== null && exams[slot].subjectId === s.id;
          return (
            <View key={s.id} pointerEvents={taken ? 'none' : 'auto'}>
              <Chip label={s.name} icon={iconFor(s)} surface={C.bg} dim={taken} on={on} color={colorFor(s)} onPress={() => { if (slot !== null) dispatch({ t: 'exam', i: slot, p: { subjectId: on ? null : s.id } }); onClose(); }} />
            </View>
          );
        })}
      </View>
    </Sheet>
  );
}

/* ---------- 4 · Ziel ---------- */
export function PickGoal({ onBack, onDone }: { onBack: () => void; onDone: () => void }) {
  return <Goal onboarding={{ onBack, onDone }} />;
}
