import React, { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';
import { useStore } from '../store';
import { IconBtn, Page, Segmented, T, tap } from '../components/ui';
import { Count, Press, Stagger } from '../components/motion';
import { CourseSheet, SubjectIcon } from '../components/SubjectSheets';
import { SEM_LABELS, sortSubjects } from '../logic/calc';
import { iconFor } from '../data/icons';
import { C, colorFor } from '../theme';

export function Halbjahr({ term: t0 }: { term: number }) {
  const { subjects, exams, cfg, calc, sort } = useStore();
  const [t, setT] = useState(t0);
  const [add, setAdd] = useState(false);
  if (!cfg || !calc) return null;
  const rows = sortSubjects(subjects, sort).filter((s) => s.terms?.[t] !== false);
  const withPts = rows.filter((s) => s.sem[t] !== null);
  const wsum = withPts.reduce((a, s) => a + (s.lk ? 2 : 1), 0);
  const avg = wsum ? withPts.reduce((a, s) => a + (s.sem[t] as number) * (s.lk ? 2 : 1), 0) / wsum : null;
  const inCount = rows.filter((s) => calc.counted.has(`${s.id}:${t}`)).length;
  const fmt = (n: number) => n.toFixed(1).replace('.', ',');

  const chip = (v: number, written: boolean, k: string) => (
    <View key={k} style={{ minWidth: 26, height: 24, paddingHorizontal: 5, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: written ? C.skyBg : undefined, borderWidth: written ? 0 : 1.5, borderColor: '#C9CCD8' }}>
      <T w={800} size={13}>{v}</T>
    </View>
  );

  return (
    <Page bottomPad={40}>
      <Stagger style={{ paddingHorizontal: 20, gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, height: 46 }}>
          <IconBtn icon="arrow-left" label="Zurück" onPress={() => router.back()} />
          <T w={800} size={26} style={{ flex: 1, letterSpacing: -0.8 }}>{t + 1}. Halbjahr</T>
          <Press accessibilityLabel="Fach hinzufügen" onPress={() => { tap(); setAdd(true); }} style={{ height: 46, paddingLeft: 14, paddingRight: 18, borderRadius: 23, backgroundColor: C.ink, flexDirection: 'row', alignItems: 'center', gap: 8 }}><Feather name="plus" size={18} color="#fff" /><T w={700} size={15} color="#fff">Fach</T></Press>
        </View>
        <Segmented bg="#fff" options={SEM_LABELS} value={t} onChange={setT} />

        <View style={{ overflow: 'hidden', backgroundColor: C.accent, borderRadius: 28, paddingVertical: 16, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Svg width={200} height={120} viewBox="0 0 200 120" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" style={{ position: 'absolute', right: 70, top: -10, opacity: 0.35 }}><Path d="M10 100 C60 20 100 120 190 30" /></Svg>
          <View>
            <T w={700} size={14}>Ø Halbjahr</T>
            <T w={800} size={64} style={{ letterSpacing: -3.2, lineHeight: 78, paddingRight: 8, marginVertical: -6 }}>{avg === null ? '–' : <Count value={avg * 10} ms={400}>{(n) => fmt(n / 10)}</Count>}</T>
            <T w={700} size={13}>Punkte · {rows.length} Fächer</T>
          </View>
          <View style={{ alignItems: 'flex-end', gap: 6 }}>
            <View style={{ height: 32, paddingHorizontal: 12, borderRadius: 16, backgroundColor: '#fff', justifyContent: 'center' }}><T w={800} size={14}>Note ≈ {avg === null ? '–' : fmt(Math.max(1, (17 - avg) / 3))}</T></View>
            <View style={{ height: 32, paddingHorizontal: 12, borderRadius: 16, backgroundColor: C.ink, justifyContent: 'center' }}><T w={700} size={13} color="#fff">{inCount} eingebracht</T></View>
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: 14, paddingHorizontal: 4 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><View style={{ width: 14, height: 12, borderRadius: 4, backgroundColor: C.skyBg }} /><T w={700} size={12} color={C.muted}>schriftlich</T></View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><View style={{ width: 12, height: 10, borderRadius: 4, borderWidth: 1, borderColor: '#9A9DAE' }} /><T w={700} size={12} color={C.muted}>mündlich</T></View>
        </View>

        <View style={{ backgroundColor: '#fff', borderRadius: 28, paddingVertical: 4, paddingHorizontal: 12 }}>
          {rows.map((s, i) => {
            const v = s.sem[t];
            const m = s.marks?.[t];
            const ex = exams.findIndex((e) => e.subjectId === s.id);
            return (
              <Press key={s.id} accessibilityLabel={`${s.name} öffnen`} onPress={() => { tap(); router.push({ pathname: '/fach', params: { sid: s.id, term: String(t) } }); }}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9, paddingHorizontal: 2, borderBottomWidth: i < rows.length - 1 ? 1 : 0, borderBottomColor: C.line }}>
                <SubjectIcon name={s.name} icon={iconFor(s)} size={42} color={colorFor(s)} />
                <View style={{ flex: 1, minWidth: 0, gap: 5 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                    <T w={800} size={16} numberOfLines={1} style={{ flexShrink: 1 }}>{s.name}</T>
                    {ex >= 0 ? <View style={{ paddingHorizontal: 5, paddingVertical: 2, borderRadius: 6, backgroundColor: C.ink }}><T w={800} size={10} color="#fff">{`P${ex + 1}`}</T></View> : null}
                    {s.lk ? <View style={{ paddingHorizontal: 5, paddingVertical: 2, borderRadius: 6, backgroundColor: C.lav }}><T w={800} size={10}>2×</T></View> : null}
                  </View>
                  {m && (m.s.length || m.m.length) ? <View style={{ flexDirection: 'row', gap: 4, flexWrap: 'wrap' }}>{m.s.map((x, k) => chip(x, true, `s${k}`))}{m.m.map((x, k) => chip(x, false, `m${k}`))}</View> : null}
                </View>
                <View style={{ width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', backgroundColor: v === null ? '#F6F7FA' : v >= 13 ? C.ink : v >= 10 ? C.mint : '#fff', borderWidth: v !== null && v < 10 ? 1.5 : 0, borderColor: '#9A9DAE', opacity: s.skip?.[t] ? 0.4 : 1 }}>
                  <T w={800} size={18} color={v !== null && v >= 13 ? '#fff' : C.ink}>{v === null ? '–' : v}</T>
                </View>
              </Press>
            );
          })}
        </View>
      </Stagger>
      <CourseSheet visible={add} onClose={() => setAdd(false)} subjectId={null} />
    </Page>
  );
}
