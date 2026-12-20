import React, { useState } from 'react';
import {View} from 'react-native';
import { Press as Pressable } from '../components/motion';
import { Feather } from '@expo/vector-icons';
import { useStore } from '../store';
import { IconBtn, Page, Sheet, T, tap } from '../components/ui';
import { pointsForGrade } from '../logic/calc';
import { router } from 'expo-router';
import { C } from '../theme';
import { Bar, Count, Grow, Stagger } from '../components/motion';

const SEM = ['Q1.1', 'Q1.2', 'Q2.1', 'Q2.2'];

export function Overview({ go }: { go: (t: string) => void }) {
  const { cfg, calc, subjects, target, dispatch } = useStore();
  const [rules, setRules] = useState(false);
  if (!cfg || !calc) return null;
  const fmt = (g: number) => g.toFixed(1).replace('.', ',');
  const need = pointsForGrade(target);
  const remaining = Math.max(0, need - calc.projTotal);
  const prog = Math.min(1, calc.projTotal / need);
  const partial = !calc.block1Complete || !calc.block2Complete;
  const hasAny = calc.hasData;

  const avgs = [0, 1, 2, 3].map((i) => {
    const v = subjects.map((s) => s.sem[i]).filter((x): x is number => x !== null);
    return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
  });
  const firstAvg = avgs.find((a) => a !== null) ?? null;
  const lastAvg = [...avgs].reverse().find((a) => a !== null) ?? null;
  const delta = firstAvg !== null && lastAvg !== null ? lastAvg - firstAvg : null;
  const lastIdx = avgs.reduce((a, v, i) => (v !== null ? i : a), -1);

  const okCount = calc.checks.filter((c) => c.state === 'ok').length;
  const status = calc.status === 'ok' ? 'Bestanden' : calc.status === 'fail' ? 'Gefährdet' : 'Noch offen';

  return (
    <Page>
      <Stagger style={{ paddingHorizontal: 20, gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, height: 46 }}>
          <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: C.pink, alignItems: 'center', justifyContent: 'center' }}><T w={800} size={17}>{cfg.abbr}</T></View>
          <View style={{ flex: 1 }}>
            <T w={800} size={22} style={{ letterSpacing: -0.4, lineHeight: 25 }}>Dein Abi</T>
            <T w={600} size={13} color={C.muted}>{cfg.name} · Qualifikationsphase</T>
          </View>
        </View>

        {/* Hero */}
        <View style={{ backgroundColor: C.accent, borderRadius: 30, paddingTop: 18, paddingHorizontal: 20, paddingBottom: 20, gap: 14, overflow: 'hidden' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <T w={700} size={16}>Abi-Schnitt · {partial ? 'Prognose' : 'Ergebnis'}</T>
            <IconBtn icon="arrow-up-right" label="Zum Prüfungsrechner" dark size={40} onPress={() => router.push('/whatif')} />
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
            <T w={800} size={100} style={{ letterSpacing: -6, lineHeight: 118, paddingRight: 8, marginVertical: -13 }}>{calc.grade === null ? '–,–' : <Count value={calc.grade * 10} from={40} ms={750}>{(n) => fmt(n / 10)}</Count>}</T>
            <View style={{ height: 34, paddingHorizontal: 14, borderRadius: 17, backgroundColor: '#fff', justifyContent: 'center' }}>
              <T w={800} size={15}>{hasAny ? <Count value={calc.projTotal} ms={750}>{(n) => String(Math.round(n))}</Count> : '–'} / 900 P</T>
            </View>
          </View>
          <View style={{ gap: 8 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Pressable accessibilityLabel="Wunschschnitt ändern" onPress={() => router.push('/goal')}><T w={700} size={14}>Ziel {fmt(target)} ›</T></Pressable>
              <T w={700} size={14}>{!hasAny ? 'Trag Noten ein' : remaining === 0 ? 'Ziel erreicht' : `noch ${remaining} Punkte`}</T>
            </View>
            <View style={{ height: 10, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.6)' }}>
              <Bar pct={hasAny ? prog : 0} color={C.ink} style={{ height: 10, borderRadius: 5 }} />
            </View>
          </View>
        </View>

        {!hasAny ? (
          <Pressable onPress={() => dispatch({ t: 'demo', lkCount: cfg.lkCount, examCount: cfg.exams.length })} style={{ backgroundColor: C.ink, borderRadius: 26, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Feather name="play-circle" size={22} color="#fff" />
            <T w={700} size={16} color="#fff" style={{ flex: 1 }}>Mit Beispieldaten ausprobieren</T>
            <Feather name="arrow-right" size={20} color="#fff" />
          </Pressable>
        ) : null}

        {/* Blocks */}
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Tile bg={C.yellow} icon="book" value={calc.block1} max={calc.block1Max} label="Block I · Kurse" sub="#5A5132" />
          <Tile bg={C.mint} icon="check-square" value={calc.block2} max={calc.block2Max} label="Block II · Prüfungen" sub="#3D5A4F" />
        </View>

        {/* Bars */}
        <View style={{ backgroundColor: '#fff', borderRadius: 26, padding: 14, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'flex-end', gap: 14 }}>
          <View style={{ gap: 2, paddingBottom: 2, width: 92 }}>
            <T w={800} size={16}>Ø Halbjahr</T>
            <T w={600} size={13} color={C.muted}>{delta === null ? 'noch keine Daten' : `${delta >= 0 ? '+' : '−'}${Math.abs(delta).toFixed(1).replace('.', ',')} P seit Q1.1`}</T>
          </View>
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'flex-end', gap: 8, height: 74 }}>
            {avgs.map((v, i) => (
              <View key={i} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
                <Grow h={v === null ? 22 : Math.round(24 + (v / 15) * 30)} style={{ width: '100%', borderTopLeftRadius: 12, borderTopRightRadius: 12, borderBottomLeftRadius: 6, borderBottomRightRadius: 6, alignItems: 'center', paddingTop: 4, overflow: 'hidden', backgroundColor: v === null ? '#F6F7FA' : i === lastIdx ? C.accent : '#EEF0F5' }}>
                  <T w={800} size={12}>{v === null ? '' : v.toFixed(1).replace('.', ',')}</T>
                </Grow>
                <T w={700} size={11} color={C.muted}>{SEM[i]}</T>
              </View>
            ))}
          </View>
        </View>

        {/* Regeln */}
        <Pressable onPress={() => setRules(true)} style={{ backgroundColor: '#fff', borderRadius: 26, padding: 12, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ width: 44, height: 44, borderRadius: 15, backgroundColor: C.lav, alignItems: 'center', justifyContent: 'center' }}><Feather name="shield" size={20} color={C.ink} /></View>
          <View style={{ flex: 1 }}>
            <T w={800} size={16}>Bestehen: {status}</T>
            <T w={600} size={13} color={C.muted}>{okCount} von {calc.checks.length} Regeln erfüllt</T>
          </View>
          <View style={{ height: 30, paddingHorizontal: 12, borderRadius: 15, backgroundColor: C.ink, justifyContent: 'center' }}><T w={700} size={13} color="#fff">Regeln</T></View>
        </Pressable>

        {/* Werkzeuge */}
        <T w={800} size={20} style={{ paddingTop: 4, paddingHorizontal: 4 }}>Werkzeuge</T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {([
            { t: 'Coach', s: 'Wie komme ich zum Ziel?', i: 'compass', c: C.accent, r: '/coach' },
            { t: 'Verlauf', s: 'Schnitt & Trend', i: 'trending-up', c: C.mint, r: '/verlauf' },
            { t: 'Klausuren', s: 'Termine & Push', i: 'calendar', c: C.yellow, r: '/klausuren' },
            { t: 'Optimieren', s: 'Rangliste & Streichen', i: 'award', c: C.pink, r: '/optimize' },
          ] as const).map((x) => (
            <Pressable key={x.t} accessibilityLabel={x.t} onPress={() => { tap(); router.push(x.r); }} style={{ width: '48.4%', backgroundColor: x.c, borderRadius: 26, padding: 14, gap: 12 }}>
              <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}><Feather name={x.i} size={18} color={C.ink} /></View>
              <View><T w={800} size={17}>{x.t}</T><T w={600} size={12} color="#4E5268">{x.s}</T></View>
            </Pressable>
          ))}
        </View>
      </Stagger>

      <Sheet visible={rules} onClose={() => setRules(false)}>
        <T w={800} size={26} style={{ letterSpacing: -0.8 }}>Bestehensregeln</T>
        <T w={600} color={C.muted} style={{ marginTop: 2, marginBottom: 10 }}>{cfg.name}</T>
        {calc.checks.map((c, i) => (
          <View key={c.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderTopWidth: i ? 1 : 0, borderTopColor: C.line }}>
            <View style={{ width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: c.state === 'ok' ? C.mint : c.state === 'fail' ? C.red : C.bg }}>
              <Feather name={c.state === 'ok' ? 'check' : c.state === 'fail' ? 'x' : 'clock'} size={16} color={c.state === 'fail' ? '#fff' : C.ink} />
            </View>
            <View style={{ flex: 1 }}><T w={700} size={15}>{c.label}</T><T w={500} size={13} color={C.muted}>{c.detail}</T></View>
          </View>
        ))}
        <T w={500} size={12} color={C.muted} style={{ marginTop: 14, lineHeight: 17 }}>Näherung nach KMK-Modell, keine amtliche Berechnung. Maßgeblich ist die Schulordnung deines Landes.</T>
      </Sheet>
    </Page>
  );
}

function Tile({ bg, icon, value, max, label, sub }: { bg: string; icon: keyof typeof Feather.glyphMap; value: number; max: number; label: string; sub: string }) {
  return (
    <View style={{ flex: 1, backgroundColor: bg, borderRadius: 26, padding: 14, paddingHorizontal: 16, gap: 14 }}>
      <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}><Feather name={icon} size={17} color={C.ink} /></View>
      <View>
        <T w={800} size={30} style={{ letterSpacing: -0.9, lineHeight: 36, paddingRight: 3, marginVertical: -2 }}><Count value={value} ms={700}>{(n) => String(Math.round(n))}</Count><T w={700} size={15} color={sub}> /{max}</T></T>
        <T w={700} size={14} style={{ marginTop: 4 }}>{label}</T>
      </View>
    </View>
  );
}
