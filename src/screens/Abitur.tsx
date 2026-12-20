import React, { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';
import { useStore } from '../store';
import { Heading, Page, T, tap } from '../components/ui';
import { Count, Press, Stagger } from '../components/motion';
import { ExamSheet } from '../components/ExamSheet';
import { C, colorFor } from '../theme';

const fmt = (n: number) => n.toFixed(1).replace('.', ',');

function Cell({ v }: { v: number | null }) {
  const base = { width: 52, height: 38, borderRadius: 14, alignItems: 'center', justifyContent: 'center' } as const;
  if (v === null) return <View style={[base, { backgroundColor: '#F6F7FA', borderWidth: 1, borderStyle: 'dashed', borderColor: '#D5D8E4' }]}><T w={800} size={16} color="#9A9DAE">–</T></View>;
  const st = v >= 13 ? { backgroundColor: C.ink } : v >= 10 ? { backgroundColor: C.mint } : { borderWidth: 1.5, borderColor: '#9A9DAE' };
  return <View style={[base, st]}><T w={800} size={16} color={v >= 13 ? '#fff' : C.ink}>{v}</T></View>;
}

export function Abitur() {
  const { subjects, exams, calc, cfg } = useStore();
  const [slot, setSlot] = useState<number | null>(null);
  if (!calc || !cfg) return null;
  const n = cfg.exams.length;
  const b1avg = calc.block1Max ? calc.block1 / (calc.block1Max / 15) : 0;
  const filled = exams.filter((e) => e.points !== null);
  const b2avg = filled.length ? filled.reduce((a, e) => a + (e.points as number), 0) / filled.length : 0;
  const totAvg = calc.projTotal / 60;

  return (
    <Page>
      <Stagger style={{ paddingHorizontal: 20, gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 46 }}>
          <Heading mark="Abitur" />
          <Press accessibilityLabel="Was wäre, wenn?" onPress={() => { tap(); router.push('/whatif'); }} style={{ height: 46, paddingLeft: 12, paddingRight: 16, borderRadius: 23, backgroundColor: C.ink, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Feather name="sliders" size={18} color="#fff" /><T w={700} size={15} color="#fff">Was wäre, wenn?</T>
          </Press>
        </View>

        <View style={{ overflow: 'hidden', backgroundColor: C.accent, borderRadius: 30, paddingVertical: 18, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <Svg width={220} height={140} viewBox="0 0 220 140" fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" style={{ position: 'absolute', right: -20, top: -20, opacity: 0.35 }}><Path d="M10 120 C70 30 110 140 210 40" /></Svg>
          <View>
            <T w={700} size={15}>Abi-Schnitt · {calc.block1Complete && calc.block2Complete ? 'Ergebnis' : 'Prognose'}</T>
            <T w={800} size={96} style={{ letterSpacing: -5.8, lineHeight: 114, paddingRight: 8, marginTop: -12, marginBottom: -10 }}>{calc.grade === null ? '–,–' : <Count value={calc.grade * 10} ms={450}>{(v) => fmt(v / 10)}</Count>}</T>
          </View>
          <View style={{ alignItems: 'flex-end', gap: 6, paddingBottom: 6 }}>
            <View style={{ height: 32, paddingHorizontal: 12, borderRadius: 16, backgroundColor: '#fff', justifyContent: 'center' }}><T w={800} size={14}>{calc.hasData ? calc.projTotal : '–'} / 900 P</T></View>
            <View style={{ height: 32, paddingHorizontal: 12, borderRadius: 16, backgroundColor: C.ink, justifyContent: 'center' }}><T w={700} size={13} color="#fff">{cfg.name}</T></View>
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: 8 }}>
          {[
            { l: 'Block I', v: b1avg, s: `${calc.block1} / ${calc.block1Max}`, bg: C.yellow, c: '#4A4330', ink: C.ink },
            { l: 'Block II', v: b2avg, s: `${calc.block2} / ${calc.block2Max}`, bg: C.mint, c: '#2F4A40', ink: C.ink },
            { l: 'Gesamt', v: totAvg, s: `${calc.hasData ? calc.projTotal : 0} / 900`, bg: C.ink, c: '#C9CCD8', ink: '#fff' },
          ].map((x) => (
            <View key={x.l} style={{ flex: 1, backgroundColor: x.bg, borderRadius: 22, padding: 12, gap: 2 }}>
              <T w={800} size={13} color={x.ink}>{x.l}</T>
              <T w={800} size={26} color={x.ink} style={{ letterSpacing: -0.5 }}>{x.v > 0 ? fmt(x.v) : '–'}</T>
              <T w={700} size={13} color={x.c}>{x.s}</T>
            </View>
          ))}
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingTop: 6, paddingHorizontal: 4 }}>
          <T w={800} size={22} style={{ flex: 1, letterSpacing: -0.4 }}>Block II</T>
          <View style={{ height: 30, paddingHorizontal: 12, borderRadius: 15, backgroundColor: '#fff', justifyContent: 'center' }}><T w={800} size={13}>{calc.block2} / {calc.block2Max}</T></View>
          <View style={{ height: 30, paddingHorizontal: 12, borderRadius: 15, backgroundColor: '#fff', justifyContent: 'center' }}><T w={800} size={13}>Ø {b2avg ? b2avg.toFixed(2).replace('.', ',') : '–'}</T></View>
        </View>

        <View style={{ backgroundColor: '#fff', borderRadius: 28, paddingVertical: 10, paddingHorizontal: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 2, paddingBottom: 6 }}>
            <T w={800} size={12} color={C.muted} style={{ width: 30 }}> </T>
            <T w={800} size={12} color={C.muted} style={{ flex: 1 }}>Fach</T>
            <T w={800} size={12} color={C.muted} style={{ width: 52, textAlign: 'center' }}>Schriftl.</T>
            <T w={800} size={12} color={C.muted} style={{ width: 52, textAlign: 'center' }}>Mündl.</T>
          </View>
          {exams.map((e, i) => {
            const sub = subjects.find((s) => s.id === e.subjectId);
            const written = (e.kind ?? 0) === 0;
            return (
              <Press key={i} accessibilityLabel={`Prüfung ${i + 1} bearbeiten`} onPress={() => { tap(); setSlot(i); }} style={{ height: 50, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 2 }}>
                <T w={800} size={13} color={C.muted} style={{ width: 30 }}>{`P${i + 1}`}</T>
                <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: sub ? colorFor(sub) : '#E3E5EE' }} />
                  <T w={700} size={16} numberOfLines={1} color={sub ? C.ink : C.muted} style={{ flexShrink: 1 }}>{sub ? sub.name : 'Fach wählen'}</T>
                </View>
                <Cell v={written ? e.points : null} />
                <Cell v={written ? null : e.points} />
              </Press>
            );
          })}
        </View>
        <T w={500} size={12} color={C.muted} style={{ paddingHorizontal: 6 }}>{n} Prüfungen, je ×{String(cfg.examMult).replace('.', ',')}. Tippe auf eine Prüfung, um Fach, Art und Punkte einzutragen.</T>
      </Stagger>
      <ExamSheet visible={slot !== null} index={slot} onClose={() => setSlot(null)} />
    </Page>
  );
}
