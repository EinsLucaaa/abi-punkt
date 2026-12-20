import React, { useMemo, useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { Press as Pressable } from '../components/motion';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useStore } from '../store';
import { IconBtn, Page, T, tap } from '../components/ui';
import { C, colorFor } from '../theme';
import { Count, Pop, Stagger } from '../components/motion';
import { SubjectIcon } from '../components/SubjectSheets';
import { iconFor } from '../data/icons';
import { calculate, Exam, Subject } from '../logic/calc';

/** „Was wäre, wenn?“ – Probe-Rechner für Block I (Kurse) und Block II (Prüfungen). Ändert nichts an deinen echten Daten. */
export function Exams({ back }: { back?: boolean }) {
  const { subjects, exams, cfg } = useStore();
  const { height } = useWindowDimensions();
  const [dSubs, setDSubs] = useState<Subject[]>(subjects);
  const [dEx, setDEx] = useState<Exam[]>(exams);
  const [block, setBlock] = useState(1);
  const calc = useMemo(() => (cfg ? calculate(dSubs, dEx, cfg) : null), [dSubs, dEx, cfg]);
  if (!calc || !cfg) return null;
  const changed = JSON.stringify(dSubs) !== JSON.stringify(subjects) || JSON.stringify(dEx) !== JSON.stringify(exams);

  const stepExam = (i: number, d: number) => {
    const base = dEx[i].points ?? (d > 0 ? 9 : 10);
    setDEx(dEx.map((e, j) => (j === i ? { ...e, points: Math.max(0, Math.min(15, base + d)) } : e)));
  };
  const stepSubject = (id: string, d: number) => setDSubs(dSubs.map((s) => (s.id !== id ? s : {
    ...s, sem: s.sem.map((v, i) => (s.terms?.[i] === false ? v : Math.max(0, Math.min(15, (v ?? (d > 0 ? 8 : 10)) + d)))),
  })));
  const avgOf = (s: Subject) => { const v = s.sem.filter((x, i): x is number => x !== null && s.terms?.[i] !== false); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
  const fmt = (g: number) => g.toFixed(1).replace('.', ',');
  const ok = calc.status !== 'fail';
  const status = calc.status === 'ok' ? 'Bestanden' : calc.status === 'fail' ? 'Gefährdet' : 'Noch offen';

  const Stepper = ({ value, onMinus, onPlus, label }: { value: string; onMinus: () => void; onPlus: () => void; label: string }) => (
    <>
      <Pressable accessibilityLabel={`${label} weniger`} onPress={() => { tap(); onMinus(); }} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' }}><Feather name="minus" size={20} color={C.ink} /></Pressable>
      <Pop value={value} style={{ width: 40, alignItems: 'center' }}><T w={800} size={value.length > 2 ? 18 : 22}>{value}</T></Pop>
      <Pressable accessibilityLabel={`${label} mehr`} onPress={() => { tap(); onPlus(); }} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}><Feather name="plus" size={20} color="#fff" /></Pressable>
    </>
  );

  return (
    <Page bg={C.skyBg} bottomPad={0}>
      <Stagger>
      <View style={{ paddingHorizontal: 20, gap: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 46 }}>
          {back ? <IconBtn icon="arrow-left" label="Zurück" onPress={() => router.back()} /> : null}
          <T w={800} size={back ? 24 : 30} style={{ flex: 1, marginLeft: back ? 10 : 0, letterSpacing: -0.9 }}>Was wäre, wenn?</T>
          {changed ? <IconBtn icon="rotate-ccw" label="Zurücksetzen" onPress={() => { setDSubs(subjects); setDEx(exams); }} /> : null}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <View>
            <T w={700} size={15} color="#4E5268" style={{ marginBottom: 6 }}>{changed ? 'Dein Schnitt damit' : 'Dein Abi-Schnitt'}</T>
            <T w={800} size={110} style={{ letterSpacing: -6.5, lineHeight: 130, paddingRight: 8, marginVertical: -15 }}>{calc.grade === null ? '–,–' : <Count value={calc.grade * 10} ms={350}>{(n) => fmt(n / 10)}</Count>}</T>
          </View>
          <View style={{ alignItems: 'flex-end', gap: 8, paddingBottom: 8 }}>
            <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: ok ? C.ink : C.red, alignItems: 'center', justifyContent: 'center' }}>
              <Feather name={ok ? 'check' : 'alert-circle'} size={24} color="#fff" />
            </View>
            <T w={800} size={15}>{status}</T>
            <T w={700} size={14} color="#4E5268">{calc.hasData ? calc.projTotal : '–'} / 900 P</T>
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {[{ l: `Block I · ${calc.block1}`, i: 0 }, { l: `Block II · ${calc.block2}`, i: 1 }].map((b) => (
            <Pressable key={b.i} accessibilityState={{ selected: block === b.i }} onPress={() => { tap(); setBlock(b.i); }} style={{ flex: 1, height: 40, borderRadius: 20, backgroundColor: block === b.i ? C.accent : '#fff', alignItems: 'center', justifyContent: 'center' }}>
              <T w={700} size={14}>{b.l}</T>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={{ marginTop: 20, backgroundColor: '#fff', borderTopLeftRadius: 36, borderTopRightRadius: 36, paddingTop: 22, paddingHorizontal: 18, paddingBottom: 130, gap: 8, minHeight: Math.max(560, height - 330) }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 4, paddingBottom: 4 }}>
          <T w={800} size={22} style={{ letterSpacing: -0.4 }}>{block === 0 ? 'Kurse' : 'Prüfungen'}</T>
          <View style={{ height: 30, paddingHorizontal: 12, borderRadius: 15, backgroundColor: C.bg, justifyContent: 'center' }}><T w={700} size={13}>{block === 0 ? 'Ø aller Halbjahre' : `${String(cfg.examMult).replace('.', ',')}-fach gewertet`}</T></View>
        </View>

        {block === 1 ? dEx.map((e, i) => {
          const sub = dSubs.find((s) => s.id === e.subjectId);
          return (
            <View key={i} style={{ minHeight: 60, borderRadius: 20, borderWidth: 1.5, borderColor: C.line, flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 8, paddingRight: 7 }}>
              {sub ? <SubjectIcon name={sub.name} icon={iconFor(sub)} size={40} color={colorFor(sub)} /> : <View style={{ width: 40, height: 40, borderRadius: 14, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' }}><T w={800} size={13}>{`P${i + 1}`}</T></View>}
              <View style={{ flex: 1, minWidth: 0 }}>
                <T w={700} size={16} numberOfLines={1} color={sub ? C.ink : C.muted}>{sub ? sub.name : `P${i + 1} nicht gewählt`}</T>
                <T w={600} size={12} color={C.muted}>{`P${i + 1} · ${cfg.exams[i]}`}</T>
              </View>
              <Stepper label="Punkt" value={e.points === null ? '–' : String(e.points)} onMinus={() => stepExam(i, -1)} onPlus={() => stepExam(i, 1)} />
            </View>
          );
        }) : dSubs.map((s) => {
          const a = avgOf(s);
          return (
            <View key={s.id} style={{ minHeight: 60, borderRadius: 20, borderWidth: 1.5, borderColor: C.line, flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 8, paddingRight: 7 }}>
              <SubjectIcon name={s.name} icon={iconFor(s)} size={40} color={colorFor(s)} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <T w={700} size={16} numberOfLines={1}>{s.name}</T>
                <T w={600} size={12} color={C.muted}>{s.lk ? `${cfg.lkTerm} · 2×` : 'Grundkurs'}</T>
              </View>
              <Stepper label="Punkt" value={a === null ? '–' : fmt(a)} onMinus={() => stepSubject(s.id, -1)} onPlus={() => stepSubject(s.id, 1)} />
            </View>
          );
        })}
        <T w={600} size={12} color={C.muted} style={{ marginHorizontal: 4, marginTop: 4 }}>
          {block === 0 ? 'Ein Tipp verschiebt alle Halbjahre des Fachs um 1 Punkt – nur zum Ausprobieren, deine Noten bleiben unverändert.' : 'Nur zum Ausprobieren – deine echten Prüfungsnoten bleiben unverändert.'}
        </T>
      </View>
      </Stagger>
    </Page>
  );
}
