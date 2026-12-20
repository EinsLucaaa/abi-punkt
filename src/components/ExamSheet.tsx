import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Count, Press, Pop } from './motion';
import { Chip, Segmented, Sheet, SheetHeader, T, tap, useLast } from './ui';
import { SubjectIcon } from './SubjectSheets';
import { iconFor } from '../data/icons';
import { useStore } from '../store';
import { C, colorFor } from '../theme';

/** Prüfung eintragen – alle Änderungen gelten sofort */
export function ExamSheet({ visible, onClose, index }: { visible: boolean; onClose: () => void; index: number | null }) {
  const { subjects, exams, cfg, calc, dispatch } = useStore();
  const idx = useLast(index);
  const ex = idx !== null ? exams[idx] : null;
  const [pick, setPick] = useState(false);
  useEffect(() => { if (visible) setPick(!(index !== null && exams[index]?.subjectId)); }, [visible, index]);
  if (!cfg || !calc || idx === null || !ex) return null;
  const sub = subjects.find((s) => s.id === ex.subjectId);
  const pts = ex.points;
  const set = (p: Partial<typeof ex>) => dispatch({ t: 'exam', i: idx, p });
  const step = (d: number) => { tap(); set({ points: Math.max(0, Math.min(15, (pts ?? (d > 0 ? 9 : 10)) + d)) }); };

  return (
    <Sheet visible={visible} onClose={onClose}>
      <SheetHeader title={sub ? sub.name : 'Fach wählen'} subtitle={`${idx + 1}. Prüfungsfach${sub ? ` · ${sub.lk ? cfg.lkTerm : 'Grundkurs'}` : ''} · ${cfg.exams[idx]}`} onClose={onClose}
        left={sub ? <SubjectIcon name={sub.name} icon={iconFor(sub)} size={48} color={colorFor(sub)} /> : <View style={{ width: 48, height: 48, borderRadius: 16, backgroundColor: C.yellow, alignItems: 'center', justifyContent: 'center' }}><T w={800} size={15}>{`P${idx + 1}`}</T></View>} />
      <View style={{ gap: 8 }}>
        <Press onPress={() => { tap(); setPick(!pick); }} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start' }}>
          <T w={800} size={15}>Fach</T><Feather name={pick ? 'chevron-up' : 'chevron-down'} size={16} color={C.muted} />
        </Press>
        {pick ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {subjects.map((s) => {
              const taken = exams.some((e, j) => j !== idx && e.subjectId === s.id);
              return (
                <View key={s.id} pointerEvents={taken ? 'none' : 'auto'}>
                  <Chip label={s.name} icon={iconFor(s)} surface={C.bg} dim={taken} on={ex.subjectId === s.id} color={colorFor(s)} onPress={() => { set({ subjectId: s.id }); setPick(false); }} />
                </View>
              );
            })}
          </View>
        ) : null}
      </View>
      <Segmented small options={['Schriftlich', 'Mündlich', 'Präsentation']} value={ex.kind ?? 0} onChange={(k) => set({ kind: k })} />
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Press accessibilityLabel="Einen Punkt weniger" onPress={() => step(-1)} style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' }}><Feather name="minus" size={26} color={C.ink} /></Press>
        <View style={{ alignItems: 'center' }}>
          <Pop value={pts}><T w={800} size={84} style={{ letterSpacing: -4, lineHeight: 100, paddingRight: 8, marginVertical: -6 }}>{pts ?? '–'}</T></Pop>
          <T w={700} size={14} color={C.muted}>{pts === null ? 'noch offen' : `× ${String(cfg.examMult).replace('.', ',')} = ${Math.round(pts * cfg.examMult * 10) / 10} P`}</T>
        </View>
        <Press accessibilityLabel="Einen Punkt mehr" onPress={() => step(1)} style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}><Feather name="plus" size={26} color="#fff" /></Press>
      </View>
      <View style={{ borderRadius: 24, backgroundColor: C.accent, paddingVertical: 14, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View><T w={700} size={14}>Dein Abi-Schnitt damit</T><T w={600} size={14}>{calc.projTotal} / 900 Punkte</T></View>
        <T w={800} size={44} style={{ letterSpacing: -2, lineHeight: 54, paddingRight: 4, marginVertical: -3 }}>{calc.grade === null ? '–,–' : <Count value={calc.grade * 10} ms={250}>{(n) => (n / 10).toFixed(1).replace('.', ',')}</Count>}</T>
      </View>
    </Sheet>
  );
}
