import React, { useState } from 'react';
import { View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useStore } from '../store';
import { Heading, IconBtn, Page, T, tap } from '../components/ui';
import { Bar, Press, Stagger } from '../components/motion';
import { CourseSheet, SubjectIcon } from '../components/SubjectSheets';
import { NoteSheet } from '../components/NoteSheet';
import { iconFor } from '../data/icons';
import { SEM_LABELS, sortSubjects } from '../logic/calc';
import { router } from 'expo-router';
import { C, colorFor } from '../theme';

export function Courses() {
  const { subjects, exams, cfg, calc, sort } = useStore();
  const [note, setNote] = useState<{ sid: string; term: number } | null>(null);
  const [course, setCourse] = useState<{ id: string | null } | null>(null);
  if (!cfg || !calc) return null;
  const counted = calc.filledCourses;

  const cell = (sid: string, i: number, v: number | null, belegt: boolean, skipped: boolean) => {
    const cnt = v === null || (calc.counted.has(`${sid}:${i}`) && !skipped);
    const base = { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' } as const;
    let style: object, tc: string = C.ink;
    if (!belegt) style = { ...base, backgroundColor: '#fff', borderWidth: 1, borderColor: '#E3E5EE', borderStyle: 'dashed', opacity: 0.55 };
    else if (v === null) style = { ...base, backgroundColor: '#F6F7FA', borderWidth: 1, borderColor: '#E3E5EE', borderStyle: 'dashed' };
    else if (v >= 13) { style = { ...base, backgroundColor: C.ink }; tc = '#fff'; }
    else if (v >= 10) style = { ...base, backgroundColor: C.mint };
    else style = { ...base, backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#9A9DAE' };
    return (
      <Press key={i} accessibilityLabel={`${SEM_LABELS[i]}: ${!belegt ? 'nicht belegt' : v ?? 'offen'}`} onPress={() => { tap(); setNote({ sid, term: i }); }} style={[style, { opacity: belegt ? (cnt ? 1 : 0.38) : 0.55 }]}>
        {!belegt ? <Feather name="minus" size={14} color="#B9BCCB" /> : <T w={800} size={15} color={tc} style={skipped ? { textDecorationLine: 'line-through' } : undefined}>{v === null ? '' : String(v)}</T>}
      </Press>
    );
  };

  return (
    <Page>
      <Stagger style={{ paddingHorizontal: 20, gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 46 }}>
          <Heading mark="Halbjahre" />
          <Press accessibilityLabel="Eigenes Fach hinzufügen" onPress={() => { tap(); setCourse({ id: null }); }} style={{ height: 46, paddingLeft: 14, paddingRight: 18, borderRadius: 23, backgroundColor: C.ink, flexDirection: 'row', alignItems: 'center', gap: 8 }}><Feather name="plus" size={18} color="#fff" /><T w={700} size={15} color="#fff">Fach</T></Press>
        </View>

        <View style={{ backgroundColor: C.accent, borderRadius: 26, paddingVertical: 14, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <View>
            <T w={800} size={34} style={{ letterSpacing: -1, lineHeight: 42, paddingRight: 4, marginVertical: -3 }}>{counted}<T w={700} size={17}> /{cfg.slots}</T></T>
            <T w={700} size={13}>eingebracht</T>
          </View>
          <View style={{ flex: 1, gap: 8 }}>
            <View style={{ height: 10, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.6)' }}><Bar pct={Math.min(1, counted / cfg.slots)} color={C.ink} style={{ height: 10, borderRadius: 5 }} /></View>
            <T w={700} size={13} style={{ textAlign: 'right' }}>Block I · {calc.block1} / {calc.block1Max}</T>
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: 14, paddingHorizontal: 4, flexWrap: 'wrap' }}>
          {[['13–15', C.ink, 0], ['10–12', C.mint, 0], ['unter 10', '#fff', 1], ['gestrichen', '#fff', 2]].map(([l, bg, b]) => (
            <View key={String(l)} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: String(bg), borderWidth: b ? 1 : 0, borderColor: '#9A9DAE', opacity: b === 2 ? 0.4 : 1 }} />
              <T w={700} size={12} color={C.muted}>{String(l)}</T>
            </View>
          ))}
        </View>

        <View style={{ backgroundColor: '#fff', borderRadius: 28, padding: 12, paddingHorizontal: 14 }}>
          <View style={{ flexDirection: 'row', paddingBottom: 6, gap: 6 }}>
            <T w={700} size={12} color={C.muted} style={{ flex: 1 }}>Fach</T>
            {SEM_LABELS.map((s, i) => <Press key={s} accessibilityLabel={`${s} öffnen`} onPress={() => { tap(); router.push({ pathname: '/halbjahr', params: { term: String(i) } }); }} style={{ width: 42, height: 26, borderRadius: 13, backgroundColor: C.skyBg, alignItems: 'center', justifyContent: 'center' }}><T w={700} size={12}>{s}</T></Press>)}
          </View>
          {sortSubjects(subjects, sort).map((s) => (
            <View key={s.id} style={{ minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Press accessibilityLabel={`${s.name} bearbeiten`} onPress={() => { tap(); router.push({ pathname: '/fach', params: { sid: s.id, term: '0' } }); }} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, minWidth: 0 }}>
                <SubjectIcon name={s.name} icon={iconFor(s)} size={30} color={colorFor(s)} />
                <View style={{ flexShrink: 1, gap: 3 }}>
                  <T w={700} size={16} numberOfLines={2}>{s.name}</T>
                  {(() => { const pi = exams.findIndex((e) => e.subjectId === s.id); return s.lk || pi >= 0 ? (
                    <View style={{ flexDirection: 'row', gap: 4 }}>
                      {s.lk ? <View style={{ paddingHorizontal: 6, paddingVertical: 2, borderRadius: 7, backgroundColor: C.lav }}><T w={800} size={10}>LK</T></View> : null}
                      {pi >= 0 ? <View style={{ paddingHorizontal: 6, paddingVertical: 2, borderRadius: 7, backgroundColor: C.ink }}><T w={800} size={10} color="#fff">{`P${pi + 1}`}</T></View> : null}
                    </View>) : null; })()}
                </View>
              </Press>
              {s.sem.map((v, i) => <View key={i} style={{ width: 42, alignItems: 'center' }}>{cell(s.id, i, v, s.terms?.[i] !== false, !!s.skip?.[i])}</View>)}
            </View>
          ))}
        </View>

        <T w={500} size={12} color={C.muted} style={{ paddingHorizontal: 6 }}>Tippe auf eine Note für die Schnelleingabe, auf den Fachnamen für Einzelnoten und Gewichtung, auf Q1.1 … für die Halbjahres-Übersicht.</T>
      </Stagger>

      <NoteSheet visible={!!note} onClose={() => setNote(null)} subjectId={note?.sid ?? null} term={note?.term ?? 0} />
      <CourseSheet visible={!!course} onClose={() => setCourse(null)} subjectId={course?.id ?? null} />
    </Page>
  );
}
