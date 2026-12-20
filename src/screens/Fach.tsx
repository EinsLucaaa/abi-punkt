import React, { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';
import { useStore } from '../store';
import { Dialog, IconBtn, Page, Segmented, T, tap, Toggle, BigButton, useLast } from '../components/ui';
import { Count, Pop, Press, Stagger } from '../components/motion';
import { CourseSheet, SubjectIcon } from '../components/SubjectSheets';
import { MarkSheet } from '../components/MarkSheet';
import { derive, SEM_LABELS, WEIGHTS } from '../logic/calc';
import { iconFor } from '../data/icons';
import { C, colorFor } from '../theme';

const GROUPS = [
  { key: 's' as const, name: 'Schriftlich', icon: 'file-text' as const, bg: C.skyBg },
  { key: 'm' as const, name: 'Mündlich', icon: 'message-circle' as const, bg: C.bg },
];

export function Fach({ sid, term: t0 }: { sid: string; term: number }) {
  const { subjects, exams, calc, cfg, dispatch } = useStore();
  const [term, setTerm] = useState(t0);
  const [edit, setEdit] = useState(false);
  const [strike, setStrike] = useState(false);
  const [markNow, setMark] = useState<{ g: 's' | 'm'; i: number | null } | null>(null);
  const mark = useLast(markNow);
  const sub = subjects.find((s) => s.id === sid);
  if (!sub || !cfg || !calc) return <Page><View style={{ paddingHorizontal: 20 }}><IconBtn icon="arrow-left" label="Zurück" onPress={() => router.back()} /></View></Page>;

  const open = sub.terms?.[term] !== false;
  const marks = sub.marks?.[term] ?? { s: [], m: [] };
  const w = sub.wt?.[term] ?? 0;
  const d = derive(sub.marks?.[term], w);
  const fixed = !!sub.fixed?.[term];
  const skipped = !!sub.skip?.[term];
  const final = sub.sem[term];
  const examIdx = exams.findIndex((e) => e.subjectId === sub.id);
  const next = () => { for (let k = 1; k <= 4; k++) { const n = (term + k) % 4; if (sub.terms?.[n] !== false) { setTerm(n); return; } } };
  const key = `${sub.id}:${term}`;
  const before = calc.filledCourses;
  const after = Math.max(0, before - (calc.counted.has(key) && !skipped ? (sub.lk ? 2 : 1) : 0));

  const hint = fixed ? 'Überschreibt den berechneten Wert' : d ? `Berechnet: ${d.pts} Punkte` : 'Noch keine Noten';
  const cur = mark ? (mark.i === null ? null : marks[mark.g][mark.i]) : null;
  const setList = (g: 's' | 'm', list: number[]) => dispatch({ t: 'marks', sid: sub.id, term, group: g, list });

  return (
    <Page bottomPad={40}>
      <Stagger style={{ paddingHorizontal: 20, gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 46 }}>
          <IconBtn icon="arrow-left" label="Zurück" onPress={() => router.back()} />
          <Press accessibilityLabel="Halbjahr wechseln" onPress={() => { tap(); next(); }} style={{ height: 36, paddingHorizontal: 14, borderRadius: 18, backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <T w={700} size={15}>{term + 1}. Halbjahr · {SEM_LABELS[term]}</T>
            <Feather name="chevron-down" size={15} color={C.muted} />
          </Press>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <SubjectIcon name={sub.name} icon={iconFor(sub)} size={58} color={colorFor(sub)} />
          <View style={{ flex: 1, gap: 4 }}>
            <T w={800} size={30} numberOfLines={1} style={{ letterSpacing: -0.9, lineHeight: 37 }}>{sub.name}</T>
            <View style={{ flexDirection: 'row', gap: 5 }}>
              {examIdx >= 0 ? <View style={{ paddingHorizontal: 7, paddingVertical: 3, borderRadius: 7, backgroundColor: C.ink }}><T w={800} size={11} color="#fff">{`P${examIdx + 1}`}</T></View> : null}
              {sub.lk ? <View style={{ paddingHorizontal: 7, paddingVertical: 3, borderRadius: 7, backgroundColor: C.lav }}><T w={800} size={11}>LK · 2×</T></View> : null}
              {skipped ? <View style={{ paddingHorizontal: 7, paddingVertical: 3, borderRadius: 7, backgroundColor: C.pink }}><T w={800} size={11}>gestrichen</T></View> : null}
            </View>
          </View>
          <View style={{ width: 68, height: 68, borderRadius: 34, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}>
            <Pop value={final}><T w={800} size={26} color="#fff" style={{ lineHeight: 28 }}>{final === null || !open ? '–' : final}</T></Pop>
            <T w={700} size={11} color="#C9CCD8">({d && !fixed ? d.exact.toFixed(2).replace('.', ',') : final ?? '–'})</T>
          </View>
        </View>

        {!open ? (
          <View style={{ padding: 18, borderRadius: 24, backgroundColor: '#fff', flexDirection: 'row', gap: 12, alignItems: 'center' }}>
            <Feather name="slash" size={20} color={C.muted} />
            <T w={600} size={14} color={C.muted} style={{ flex: 1 }}>{sub.name} wurde in diesem Halbjahr nicht belegt. Das änderst du unter „Bearbeiten“.</T>
          </View>
        ) : (
          <View style={{ gap: 12 }}>
            <View style={{ backgroundColor: '#fff', borderRadius: 24, padding: 12, paddingHorizontal: 14, gap: 10 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <T w={800} size={15}>Gewichtung</T>
                <T w={700} size={13} color={C.muted}>schriftlich : mündlich</T>
              </View>
              <Segmented small options={WEIGHTS.map((x) => `${x[0]} : ${x[1]}`)} value={w} onChange={(i) => dispatch({ t: 'weight', sid: sub.id, term, w: i })} />
            </View>

            {GROUPS.map((g) => (
              <View key={g.key} style={{ backgroundColor: '#fff', borderRadius: 24, padding: 14, gap: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <View style={{ width: 34, height: 34, borderRadius: 12, backgroundColor: g.bg, alignItems: 'center', justifyContent: 'center' }}><Feather name={g.icon} size={17} color={C.ink} /></View>
                  <T w={800} size={17} style={{ flex: 1 }}>{g.name}</T>
                  <T w={800} size={15} color={C.muted}>{WEIGHTS[w][g.key === 's' ? 0 : 1]} %</T>
                </View>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                  {marks[g.key].map((v, i) => (
                    <Press key={i} accessibilityLabel={`${g.name}e Note ${v}`} onPress={() => { tap(); setMark({ g: g.key, i }); }}
                      style={{ minWidth: 52, height: 44, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: g.key === 's' ? C.skyBg : '#fff', borderWidth: g.key === 's' ? 0 : 1.5, borderColor: '#C9CCD8' }}>
                      <T w={800} size={18}>{v}</T>
                    </Press>
                  ))}
                  <Press accessibilityLabel={`${g.name}e Note hinzufügen`} onPress={() => { tap(); setMark({ g: g.key, i: null }); }}
                    style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#9A9DAE', alignItems: 'center', justifyContent: 'center' }}>
                    <Feather name="plus" size={18} color={C.ink} />
                  </Press>
                </View>
              </View>
            ))}

            <View style={{ backgroundColor: '#fff', borderRadius: 24, padding: 14, gap: 12 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={{ width: 34, height: 34, borderRadius: 12, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center' }}><Feather name="check" size={18} color={C.ink} /></View>
                <View style={{ flex: 1 }}><T w={800} size={17}>Note festlegen</T><T w={600} size={13} color={C.muted}>{hint}</T></View>
                <Toggle value={fixed} label="Note festlegen" onChange={(on) => dispatch({ t: 'fix', sid: sub.id, term, on, v: final ?? 10 })} />
              </View>
              {fixed ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 4 }}>
                  <Press accessibilityLabel="Einen Punkt weniger" onPress={() => { tap(); dispatch({ t: 'fix', sid: sub.id, term, on: true, v: Math.max(0, (final ?? 10) - 1) }); }} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' }}><Feather name="minus" size={20} color={C.ink} /></Press>
                  <Pop value={final}><T w={800} size={40} style={{ letterSpacing: -1.2, lineHeight: 48, paddingRight: 4 }}>{final ?? '–'} P</T></Pop>
                  <Press accessibilityLabel="Einen Punkt mehr" onPress={() => { tap(); dispatch({ t: 'fix', sid: sub.id, term, on: true, v: Math.min(15, (final ?? 10) + 1) }); }} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}><Feather name="plus" size={20} color="#fff" /></Press>
                </View>
              ) : null}
            </View>
          </View>
        )}

        <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
          {[
            { l: 'Bearbeiten', i: 'edit-2' as const, f: () => setEdit(true), bg: '#fff', c: C.ink },
            { l: skipped ? 'Zurückholen' : 'Streichen', i: 'minus' as const, f: () => (skipped ? dispatch({ t: 'skip', sid: sub.id, term, on: false }) : setStrike(true)), bg: '#fff', c: C.ink },
            { l: 'Löschen', i: 'trash-2' as const, f: () => { dispatch({ t: 'remove', sid: sub.id }); router.back(); }, bg: '#FBE4EC', c: '#8A1C33' },
          ].map((b) => (
            <Press key={b.l} onPress={() => { tap(); b.f(); }} style={{ flex: 1, height: 76, borderRadius: 22, backgroundColor: b.bg, alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              <Feather name={b.i} size={20} color={b.c} />
              <T w={700} size={14} color={b.c}>{b.l}</T>
            </Press>
          ))}
        </View>
      </Stagger>

      <MarkSheet visible={!!markNow} onClose={() => setMark(null)} title={mark?.g === 'm' ? 'Mündliche Note' : 'Schriftliche Note'} subtitle={`${sub.name} · ${SEM_LABELS[term]}`}
        initial={cur} onDelete={mark && mark.i !== null ? () => setList(mark.g, marks[mark.g].filter((_, j) => j !== mark.i)) : undefined}
        onSave={(v) => { if (!mark) return; setList(mark.g, mark.i === null ? [...marks[mark.g], v] : marks[mark.g].map((x, j) => (j === mark.i ? v : x))); }} />
      <CourseSheet visible={edit} onClose={() => setEdit(false)} subjectId={sub.id} />

      <Dialog visible={strike} onClose={() => setStrike(false)}>
        <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: C.pink, alignItems: 'center', justifyContent: 'center' }}><Feather name="trash-2" size={28} color={C.ink} /></View>
        <T w={800} size={26} style={{ letterSpacing: -0.8, lineHeight: 29, textAlign: 'center' }}>{`${sub.name} ${SEM_LABELS[term]}\nstreichen?`}</T>
        <T w={500} size={16} color={C.muted} style={{ textAlign: 'center', lineHeight: 22 }}>{final === null ? 'Dieses Halbjahr' : `Die ${final} Punkte`} zählen dann nicht mehr für Block I. Du kannst das jederzeit rückgängig machen.</T>
        <View style={{ width: '100%', flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 }}>
          <View style={{ flex: 1, borderRadius: 20, backgroundColor: C.bg, paddingVertical: 10, alignItems: 'center' }}><T w={700} size={12} color={C.muted}>Eingebracht</T><T w={800} size={22}>{before} / {cfg.slots}</T></View>
          <Feather name="arrow-right" size={20} color={C.ink} />
          <View style={{ flex: 1, borderRadius: 20, backgroundColor: C.skyBg, paddingVertical: 10, alignItems: 'center' }}><T w={700} size={12} color="#4E5268">Danach</T><T w={800} size={22}>{after} / {cfg.slots}</T></View>
        </View>
        <View style={{ width: '100%', gap: 8, marginTop: 6 }}>
          <BigButton label="Streichen" style={{ height: 56 }} onPress={() => { dispatch({ t: 'skip', sid: sub.id, term, on: true }); setStrike(false); }} />
          <BigButton label="Abbrechen" color={C.bg} textColor={C.ink} style={{ height: 56 }} onPress={() => setStrike(false)} />
        </View>
      </Dialog>
    </Page>
  );
}
