import React, { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { useStore } from '../store';
import { IconBtn, Page, T, tap } from '../components/ui';
import { Press, Bar, Stagger } from '../components/motion';
import { Top } from '../components/Top';
import { gradeFromPoints, pointsForGrade } from '../logic/calc';
import { C } from '../theme';

const GOALS = [10, 13, 15, 17, 20];
const fmt = (k: number) => (k / 10).toFixed(1).replace('.', ',');
const g = (p: number) => fmt(Math.round(gradeFromPoints(Math.min(900, Math.max(300, p))) * 10));
const BOX = [C.yellow, C.lav, C.pink, C.mint, C.skyBg];

type Lever = { short: string; name: string; sub: string; pts: number; res: string; tag: string; ok: boolean; f: number; cur: number; room: number };

export function Coach() {
  const { cfg, calc, subjects, exams, target, dispatch } = useStore();
  const [k, setK] = useState(Math.round(target * 10));
  if (!cfg || !calc) return null;
  const now = calc.hasData ? calc.projTotal : 0;
  const goalPts = pointsForGrade(k / 10);
  const need = Math.max(0, goalPts - now);
  const filled = exams.filter((e) => e.points !== null).map((e) => e.points as number);
  const base = filled.length ? Math.round(filled.reduce((a, b) => a + b, 0) / filled.length) : Math.round(calc.block1 / Math.max(1, cfg.slots));
  const mult = cfg.examMult;

  const mk = (short: string, name: string, sub: string, cur: number, f: number, room = 15 - cur): Lever => {
    const d = Math.ceil(need / f);
    const ok = need > 0 && d <= room;
    const add = need === 0 ? 0 : ok ? d : room;
    return { short, name, sub, f, cur, room, pts: cur + add, res: g(now + add * f), ok, tag: need === 0 ? 'passt' : ok ? `+${d} P` : 'reicht nicht' };
  };
  const levers: Lever[] = exams.map((e, i) => {
    const s = subjects.find((x) => x.id === e.subjectId);
    const cur = e.points ?? Math.min(15, Math.max(0, base));
    return mk(s ? s.name.slice(0, 2) : `P${i + 1}`, s ? `${s.name}-Abi` : `Prüfung ${i + 1}`, `P${i + 1} · ${String(mult).replace('.', ',')}-fach · ${e.points === null ? 'noch offen' : `jetzt ${cur} P`}`, cur, mult);
  });
  const avgNow = calc.block1 / cfg.slots;
  const b1 = mk('Ø', 'Kurs-Schnitt', `alle Kurse im Mittel · jetzt ${avgNow.toFixed(1).replace('.', ',')} P`, avgNow, cfg.slots, 15 - avgNow);
  const all = [...levers.slice(0, 4), b1];

  let rest = need; const steps: string[] = [];
  [...levers].sort((a, b) => b.f - a.f).forEach((l) => {
    if (rest <= 0 || l.room <= 0) return;
    const d = Math.min(l.room, Math.ceil(rest / l.f));
    rest -= d * l.f; steps.push(`${l.name} ${l.cur + d} P`);
  });
  const reached = rest <= 0;

  return (
    <Page>
      <Stagger style={{ paddingHorizontal: 20, gap: 12 }}>
        <Top title="Dein Coach" right={<IconBtn icon="sliders" label="Was wäre, wenn" onPress={() => router.push('/whatif')} />} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <T w={800} size={14} style={{ paddingRight: 4 }}>Ziel</T>
          {GOALS.map((v) => (
            <Press key={v} accessibilityRole="radio" accessibilityState={{ checked: v === k }} onPress={() => { tap(); setK(v); dispatch({ t: 'target', g: v / 10 }); }} style={{ flex: 1, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: v === k ? C.ink : '#fff' }}>
              <T w={800} size={15} color={v === k ? '#fff' : C.ink}>{fmt(v)}</T>
            </Press>
          ))}
        </View>
        <View style={{ backgroundColor: C.accent, borderRadius: 28, padding: 16, paddingHorizontal: 18, gap: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View><T w={700} size={13}>Jetzt</T><T w={800} size={40} style={{ letterSpacing: -1.5, lineHeight: 48 }}>{calc.hasData ? (calc.grade ?? 0).toFixed(1).replace('.', ',') : '–,–'}</T><T w={700} size={13}>{now} P</T></View>
            <T w={800} size={28}>→</T>
            <View style={{ alignItems: 'flex-end' }}><T w={700} size={13}>Ziel</T><T w={800} size={40} style={{ letterSpacing: -1.5, lineHeight: 48 }}>{fmt(k)}</T><T w={700} size={13}>ab {goalPts} P</T></View>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={{ flex: 1, height: 10, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.6)' }}><Bar pct={Math.min(1, now / goalPts)} color={C.ink} style={{ height: 10, borderRadius: 5 }} /></View>
            <View style={{ height: 30, paddingHorizontal: 12, borderRadius: 15, backgroundColor: C.ink, justifyContent: 'center' }}><T w={800} size={13} color="#fff">{need === 0 ? 'Ziel erreicht' : `noch ${need} P`}</T></View>
          </View>
        </View>
        {!calc.hasData ? <T w={600} size={14} color={C.muted}>Trag erst ein paar Noten ein, dann rechnet der Coach mit deinen echten Werten.</T> : null}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingTop: 4 }}>
          <T w={800} size={20}>Deine Hebel</T><T w={700} size={13} color={C.muted}>je allein betrachtet</T>
        </View>
        <View style={{ gap: 8 }}>
          {all.map((l, i) => (
            <View key={l.name} style={{ backgroundColor: '#fff', borderRadius: 22, padding: 10, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: BOX[i % BOX.length], alignItems: 'center', justifyContent: 'center' }}><T w={800} size={15}>{l.short}</T></View>
              <View style={{ flex: 1, gap: 3 }}>
                <T w={700} size={15} style={{ lineHeight: 19 }}>{need === 0 ? `${l.name} halten` : <>Mit <T w={800} size={15}>{l.name === 'Kurs-Schnitt' ? l.pts.toFixed(1).replace('.', ',') : l.pts} P</T> in {l.name} landest du bei <T w={800} size={15}>{l.res}</T></>}</T>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <View style={{ height: 22, paddingHorizontal: 8, borderRadius: 11, justifyContent: 'center', backgroundColor: need === 0 || l.ok ? C.mint : '#FBE4EC' }}><T w={800} size={11} color={need === 0 || l.ok ? C.ink : '#8A1C33'}>{l.tag}</T></View>
                  <T w={600} size={12} color={C.muted} numberOfLines={1} style={{ flex: 1 }}>{l.sub}</T>
                </View>
              </View>
            </View>
          ))}
        </View>
        <View style={{ backgroundColor: C.ink, borderRadius: 24, padding: 16, gap: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <T w={800} size={16} color="#fff">Kombi-Plan</T>
            <View style={{ height: 28, paddingHorizontal: 10, borderRadius: 14, justifyContent: 'center', backgroundColor: reached ? C.accent : '#FBE4EC' }}><T w={800} size={13} color={reached ? C.ink : '#8A1C33'}>{need === 0 ? `✓ ${fmt(k)}` : reached ? `→ ${fmt(k)}` : 'knapp drunter'}</T></View>
          </View>
          <T w={600} size={14} color="#D5D8E4" style={{ lineHeight: 20 }}>{need === 0 ? 'Du liegst schon im Ziel. Halte deine Prognosen, dann passt es.' : steps.join(' · ') + (reached ? '' : ' – reicht allein mit den Prüfungen nicht.')}</T>
        </View>
      </Stagger>
    </Page>
  );
}
