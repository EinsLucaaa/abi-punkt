import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Press, Pop } from './motion';
import { BigButton, Dialog, Segmented, Sheet, SheetHeader, T, tap, Toggle, useLast } from './ui';
import { SubjectIcon } from './SubjectSheets';
import { iconFor } from '../data/icons';
import { useStore } from '../store';
import { pointLabel, SEM_LABELS } from '../logic/calc';
import { C, colorFor } from '../theme';

export const tint = (v: number) => (v >= 13 ? '#DCE5FD' : v >= 10 ? '#E6F1EC' : v >= 5 ? '#F2F3F7' : '#FBE4EC');
export const badge = (v: number) => (v >= 13 ? C.accent : v >= 10 ? C.mint : v >= 5 ? C.yellow : C.pink);

/** Schnelleingabe der Halbjahresnote – Änderungen gelten sofort, kein Speichern nötig */
export function NoteSheet({ visible, onClose, subjectId, term: startTerm }: { visible: boolean; onClose: () => void; subjectId: string | null; term: number }) {
  const { subjects, calc, cfg, dispatch } = useStore();
  const sid = useLast(subjectId);
  const sub = subjects.find((s) => s.id === sid);
  const [term, setTerm] = useState(0);
  const [ask, setAsk] = useState(false);
  useEffect(() => { if (visible) { setTerm(startTerm); setAsk(false); } }, [visible, subjectId]);
  if (!sub || !cfg || !calc) return null;
  const open = sub.terms?.[term] !== false;
  const v = sub.sem[term];
  const skipped = !!sub.skip?.[term];
  const key = `${sub.id}:${term}`;
  const w = sub.lk ? 2 : 1;
  const before = calc.filledCourses;
  const after = Math.max(0, before - (calc.counted.has(key) && !skipped ? w : 0));
  const four = (a: boolean[] | undefined) => Array.from({ length: 4 }, (_, i) => a?.[i] ?? false);
  const setPts = (p: number) => dispatch({
    t: 'setTerms', sid: sub.id, sem: sub.sem.map((x, i) => (i === term ? (x === p ? null : p) : x)), skip: four(sub.skip),
    fixed: four(sub.fixed).map((f, i) => (i === term ? (sub.marks?.[term]?.s.length || sub.marks?.[term]?.m.length ? true : f) : f)),
  });

  return (
    <>
      <Sheet visible={visible} onClose={onClose}>
        <SheetHeader title={sub.name} subtitle={sub.lk ? cfg.lkTerm : 'Grundkurs'} onClose={onClose}
          left={<SubjectIcon name={sub.name} icon={iconFor(sub)} size={48} color={colorFor(sub)} />} />
        <Segmented options={SEM_LABELS} value={term} onChange={setTerm} />
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
            <Pop value={v}><T w={800} size={72} style={{ letterSpacing: -3.5, lineHeight: 86, paddingRight: 8, marginVertical: -8 }}>{v === null || !open ? '–' : v}</T></Pop>
            <T w={700} size={18} color={C.muted}>Punkte</T>
          </View>
          {v !== null && open ? (
            <View style={{ height: 40, paddingHorizontal: 16, borderRadius: 20, backgroundColor: badge(v), justifyContent: 'center', marginBottom: 6 }}>
              <T w={800} size={17}>Note {pointLabel(v)}</T>
            </View>
          ) : null}
        </View>
        {open ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {Array.from({ length: 16 }, (_, i) => 15 - i).map((p) => {
              const on = v === p;
              return (
                <Press key={p} accessibilityLabel={`${p} Punkte`} accessibilityState={{ selected: on }} onPress={() => { tap(); setPts(p); }}
                  style={{ width: '23.3%', flexGrow: 1, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? C.ink : tint(p) }}>
                  <T w={800} size={18} color={on ? '#fff' : C.ink}>{p}</T>
                </Press>
              );
            })}
          </View>
        ) : (
          <View style={{ padding: 18, borderRadius: 22, backgroundColor: C.bg, flexDirection: 'row', gap: 12, alignItems: 'center' }}>
            <Feather name="slash" size={20} color={C.muted} />
            <T w={600} size={14} color={C.muted} style={{ flex: 1 }}>{sub.name} wurde in diesem Halbjahr nicht belegt. Das änderst du unter „Fach öffnen → Bearbeiten“.</T>
          </View>
        )}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, paddingHorizontal: 14, borderRadius: 22, backgroundColor: C.bg }}>
          <View style={{ flex: 1 }}>
            <T w={700} size={16}>Ins Abi einbringen</T>
            <T w={600} size={13} color={C.muted}>{skipped ? 'Wird gestrichen' : 'Zählt für Block I'}</T>
          </View>
          <Toggle value={!skipped} label="Ins Abi einbringen" onChange={(on) => { if (on) dispatch({ t: 'skip', sid: sub.id, term, on: false }); else setAsk(true); }} />
        </View>
        <Press onPress={() => { tap(); onClose(); router.push({ pathname: '/fach', params: { sid: sub.id, term: String(term) } }); }} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, paddingHorizontal: 14, borderRadius: 22, backgroundColor: C.skyBg }}>
          <View style={{ flex: 1 }}><T w={700} size={16}>Einzelnoten &amp; Gewichtung</T><T w={600} size={13} color={C.muted}>Schriftlich, mündlich, Fach bearbeiten</T></View>
          <Feather name="chevron-right" size={20} color={C.ink} />
        </Press>
      </Sheet>

      <Dialog visible={ask} onClose={() => setAsk(false)}>
        <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: C.pink, alignItems: 'center', justifyContent: 'center' }}><Feather name="trash-2" size={28} color={C.ink} /></View>
        <T w={800} size={26} style={{ letterSpacing: -0.8, lineHeight: 29, textAlign: 'center' }}>{`${sub.name} ${SEM_LABELS[term]}\nstreichen?`}</T>
        <T w={500} size={16} color={C.muted} style={{ textAlign: 'center', lineHeight: 22 }}>
          {v === null ? 'Dieses Halbjahr zählt dann nicht mehr für Block I.' : `Die ${v} Punkte zählen dann nicht mehr für Block I.`} Du kannst das jederzeit rückgängig machen.
        </T>
        <View style={{ width: '100%', flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 }}>
          <View style={{ flex: 1, borderRadius: 20, backgroundColor: C.bg, paddingVertical: 10, alignItems: 'center' }}><T w={700} size={12} color={C.muted}>Eingebracht</T><T w={800} size={22}>{before} / {cfg.slots}</T></View>
          <Feather name="arrow-right" size={20} color={C.ink} />
          <View style={{ flex: 1, borderRadius: 20, backgroundColor: C.skyBg, paddingVertical: 10, alignItems: 'center' }}><T w={700} size={12} color="#4E5268">Danach</T><T w={800} size={22}>{after} / {cfg.slots}</T></View>
        </View>
        <View style={{ width: '100%', gap: 8, marginTop: 6 }}>
          <BigButton label="Streichen" style={{ height: 56 }} onPress={() => { dispatch({ t: 'skip', sid: sub.id, term, on: true }); setAsk(false); }} />
          <BigButton label="Abbrechen" color={C.bg} textColor={C.ink} style={{ height: 56 }} onPress={() => setAsk(false)} />
        </View>
      </Dialog>
    </>
  );
}
