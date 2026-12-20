import React, { useState } from 'react';
import { View } from 'react-native';
import { useStore } from '../store';
import { Page, Segmented, T, tap } from '../components/ui';
import { Press, Stagger } from '../components/motion';
import { Top } from '../components/Top';
import { SEM_LABELS } from '../logic/calc';
import { C } from '../theme';

const f1 = (x: number) => x.toFixed(1).replace('.', ',');
const tone = (p: number, off?: boolean) => off ? { backgroundColor: '#E9EDF8', color: C.muted } : p >= 13 ? { backgroundColor: C.ink, color: '#fff' } : p >= 10 ? { backgroundColor: C.mint, color: C.ink } : { backgroundColor: '#fff', color: C.ink, borderWidth: 1.5, borderColor: '#9A9DAE' };

export function Optimize() {
  const { cfg, calc, subjects, exams, dispatch } = useStore();
  const [tab, setTab] = useState(0);
  if (!cfg || !calc) return null;

  const rank = subjects.map((s) => {
    const v = s.sem.filter((x, i): x is number => x !== null && s.terms?.[i] !== false);
    return { s, avg: v.length ? v.reduce((a, b) => a + b, 0) / v.length : null };
  }).filter((r): r is { s: typeof subjects[number]; avg: number } => r.avg !== null).sort((a, b) => b.avg - a.avg);
  const examIdx = (id: string) => exams.findIndex((e) => e.subjectId === id);

  const cands = subjects.flatMap((s) => s.sem.map((p, i) => ({ s, i, p })))
    .filter((c): c is { s: typeof subjects[number]; i: number; p: number } => c.p !== null && c.s.terms?.[c.i] !== false)
    .filter((c) => !(c.s.lk || c.s.core || examIdx(c.s.id) >= 0))
    .sort((a, b) => a.p - b.p).slice(0, 12);
  const skipped = subjects.flatMap((s) => s.sem.map((_, i) => ({ s, i }))).filter((c) => c.s.skip?.[c.i]);
  const counted = calc.filledCourses;
  const over = Math.max(0, counted - cfg.slots);

  return (
    <Page>
      <Stagger style={{ paddingHorizontal: 20, gap: 12 }}>
        <Top title="Optimieren" />
        <Segmented options={['Rangliste', 'Streichen']} value={tab} onChange={setTab} bg="#fff" />
        {tab === 0 ? (
          <>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingTop: 4 }}>
              <T w={800} size={20}>Fach-Rangliste</T><T w={700} size={13} color={C.muted}>Ø über alle Halbjahre</T>
            </View>
            {rank.length ? (
              <View style={{ backgroundColor: '#fff', borderRadius: 26, paddingHorizontal: 14, paddingVertical: 6 }}>
                {rank.map((r, i) => {
                  const pi = examIdx(r.s.id);
                  const tags = [i === 0 ? { l: 'Top', bg: C.mint } : null, r.s.lk ? { l: 'LK', bg: C.lav } : null, pi >= 0 ? { l: `P${pi + 1}`, bg: C.lav } : null, i === rank.length - 1 && rank.length > 3 && !r.s.lk && pi < 0 ? { l: 'Kandidat', bg: '#FBE4EC' } : null].filter(Boolean) as { l: string; bg: string }[];
                  return (
                    <View key={r.s.id} style={{ height: 50, flexDirection: 'row', alignItems: 'center', gap: 10, borderBottomWidth: i < rank.length - 1 ? 1 : 0, borderBottomColor: C.line }}>
                      <View style={{ width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: i < 3 ? C.ink : C.bg }}><T w={800} size={14} color={i < 3 ? '#fff' : C.ink}>{i + 1}</T></View>
                      <T w={800} size={16} numberOfLines={1} style={{ flex: 1 }}>{r.s.name}</T>
                      {tags.map((t) => <View key={t.l} style={{ paddingHorizontal: 7, paddingVertical: 3, borderRadius: 7, backgroundColor: t.bg }}><T w={800} size={11}>{t.l}</T></View>)}
                      <T w={800} size={17} style={{ width: 46, textAlign: 'right' }}>{f1(r.avg)}</T>
                    </View>
                  );
                })}
              </View>
            ) : <T w={600} size={14} color={C.muted}>Trag Noten ein, dann entsteht hier deine Rangliste.</T>}
            {rank.length > 3 ? (
              <View style={{ backgroundColor: C.ink, borderRadius: 22, padding: 16 }}>
                <T w={600} size={14} color="#fff" style={{ lineHeight: 20 }}>Tipp: {rank[0].s.name} ist mit Ø {f1(rank[0].avg)} dein stärkstes Fach. {rank[rank.length - 1].s.name} liegt mit Ø {f1(rank[rank.length - 1].avg)} hinten – dort lohnt sich Streichen am meisten.</T>
              </View>
            ) : null}
          </>
        ) : (
          <>
            <View style={{ backgroundColor: C.accent, borderRadius: 28, padding: 16, paddingHorizontal: 18, gap: 12 }}>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
                <View><T w={700} size={13}>Block I mit deiner Auswahl</T><T w={800} size={40} style={{ letterSpacing: -1.5, lineHeight: 48 }}>{calc.block1}<T w={700} size={18}> / {calc.block1Max}</T></T></View>
                <View style={{ alignItems: 'flex-end' }}><T w={700} size={13}>Abi-Schnitt</T><T w={800} size={30} style={{ lineHeight: 36, paddingRight: 3 }}>{calc.grade === null ? '–' : f1(calc.grade)}</T></View>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View style={{ height: 30, paddingHorizontal: 10, borderRadius: 15, backgroundColor: '#fff', justifyContent: 'center' }}><T w={800} size={13}>{counted} / {cfg.slots}</T></View>
                <T w={700} size={13} style={{ flex: 1 }}>{over > 0 ? `${over} zu viel – streiche selbst ${over === 1 ? 'einen' : over + ' Kurse'}` : skipped.length ? `${skipped.length} von dir gestrichen` : 'Alles eingebracht'}</T>
                <Press accessibilityLabel="Alle Streichungen zurücknehmen" disabled={!skipped.length} onPress={() => { tap(); skipped.forEach((c) => dispatch({ t: 'skip', sid: c.s.id, term: c.i, on: false })); }} style={{ height: 38, paddingHorizontal: 14, borderRadius: 19, backgroundColor: C.ink, justifyContent: 'center', opacity: skipped.length ? 1 : 0.4 }}>
                  <T w={700} size={14} color="#fff">Zurücksetzen</T>
                </Press>
              </View>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingTop: 4 }}>
              <T w={800} size={20}>Streichkandidaten</T><T w={700} size={13} color={C.muted}>schwächste zuerst</T>
            </View>
            <View style={{ gap: 6 }}>
              {cands.map((c) => {
                const off = !!c.s.skip?.[c.i];
                                const t = tone(c.p, off);
                return (
                  <View key={`${c.s.id}${c.i}`} style={{ height: 52, borderRadius: 18, paddingHorizontal: 8, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: off ? '#E9EDF8' : '#fff' }}>
                    <View style={[{ width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' }, t]}><T w={800} size={15} color={t.color} style={off ? { textDecorationLine: 'line-through' } : undefined}>{c.p}</T></View>
                    <View style={{ flex: 1 }}>
                      <T w={800} size={15} numberOfLines={1}>{c.s.name} {SEM_LABELS[c.i]}</T>
                      <T w={700} size={12} color={C.muted}>{off ? 'gestrichen · zählt nicht' : 'zählt für Block I'}</T>
                    </View>
                    <Press accessibilityLabel={`${off ? 'Wieder einbringen' : 'Streichen'}: ${c.s.name} ${SEM_LABELS[c.i]}`} onPress={() => { tap(); dispatch({ t: 'skip', sid: c.s.id, term: c.i, on: !off }); }}
                      style={{ height: 32, paddingHorizontal: 12, borderRadius: 16, justifyContent: 'center', backgroundColor: off ? C.ink : '#fff', borderWidth: 1.5, borderColor: off ? C.ink : '#D5D8E4' }}>
                      <T w={700} size={13} color={off ? '#fff' : C.ink}>{off ? 'Gestrichen' : 'Streichen'}</T>
                    </Press>
                  </View>
                );
              })}
              {!cands.length ? <T w={600} size={14} color={C.muted}>Noch keine streichbaren Kurse. Pflichtkurse (LK, Kernfächer, Prüfungsfächer) zählen immer.</T> : null}
            </View>
          </>
        )}
      </Stagger>
    </Page>
  );
}
