import React, { useState } from 'react';
import { View } from 'react-native';
import Svg, { Path, Polygon, Polyline } from 'react-native-svg';
import { useStore } from '../store';
import { Page, T } from '../components/ui';
import { Stagger } from '../components/motion';
import { Top } from '../components/Top';
import { pointsForGrade, SEM_LABELS } from '../logic/calc';
import { C } from '../theme';

const f1 = (x: number) => x.toFixed(1).replace('.', ',');

export function Verlauf() {
  const { cfg, calc, subjects, target } = useStore();
  const [note, setNote] = useState(false);
  const [w, setW] = useState(300);
  if (!cfg || !calc) return null;
  const show = (v: number) => (note ? f1((17 - v) / 3) : f1(v));
  const avgs = [0, 1, 2, 3].map((i) => { const v = subjects.map((s) => s.sem[i]).filter((x): x is number => x !== null && true); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; });
  const pts = avgs.map((v, i) => ({ v, i })).filter((p): p is { v: number; i: number } => p.v !== null);
  const goalAvg = (pointsForGrade(target) / 900) * 15;
  const vals = [...pts.map((p) => p.v), goalAvg];
  const lo = Math.max(0, Math.floor(Math.min(...vals) - 1)), hi = Math.min(15, Math.ceil(Math.max(...vals) + 0.5));
  const H = 130, TOP = 24, PAD = 26;
  const X = (i: number) => PAD + (i * (w - PAD * 2)) / 3;
  const Y = (v: number) => TOP + ((hi - v) / Math.max(1, hi - lo)) * H;
  const line = pts.map((p) => `${X(p.i)},${Y(p.v)}`).join(' ');
  const area = pts.length ? `${X(pts[0].i)},${TOP + H} ${line} ${X(pts[pts.length - 1].i)},${TOP + H}` : '';

  const rows = subjects.map((s) => {
    const v = s.sem.map((x, i) => ({ x, i })).filter((p): p is { x: number; i: number } => p.x !== null && s.terms?.[p.i] !== false);
    if (!v.length) return null;
    return { name: s.name, avg: v.reduce((a, p) => a + p.x, 0) / v.length, trend: v[v.length - 1].x - v[0].x };
  }).filter((r): r is { name: string; avg: number; trend: number } => r !== null).sort((a, b) => b.avg - a.avg);
  const best = rows.slice(0, 2), worst = rows[rows.length - 1];
  const delta = pts.length > 1 ? pts[pts.length - 1].v - pts[0].v : null;

  return (
    <Page>
      <Stagger style={{ paddingHorizontal: 20, gap: 12 }}>
        <Top title="Verlauf" right={
          <View style={{ flexDirection: 'row', padding: 4, borderRadius: 22, backgroundColor: '#fff' }}>
            {['Punkte', 'Note'].map((l, i) => <T key={l} onPress={() => setNote(i === 1)} accessibilityRole="button" w={700} size={13} color={(i === 1) === note ? '#fff' : C.ink} style={{ height: 36, lineHeight: 36, paddingHorizontal: 12, borderRadius: 18, overflow: 'hidden', backgroundColor: (i === 1) === note ? C.ink : 'transparent' }}>{l}</T>)}
          </View>} />
        <View style={{ backgroundColor: '#fff', borderRadius: 28, padding: 16, gap: 6 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <T w={800} size={16}>Ø pro Halbjahr</T>
            <T w={700} size={13} color={C.muted}>{delta === null ? 'noch zu wenig Daten' : note ? `von ${show(pts[0].v)} auf ${show(pts[pts.length - 1].v)}` : `${delta >= 0 ? '+' : '−'}${f1(Math.abs(delta))} P seit ${SEM_LABELS[pts[0].i]}`}</T>
          </View>
          <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ height: TOP + H + 30 }}>
            {pts.length ? (
              <>
                <Svg width={w} height={TOP + H + 6} style={{ position: 'absolute', left: 0, top: 0 }}>
                  <Path d={[0, 1, 2, 3].map((n) => `M0 ${TOP + (H / 3) * n}H${w}`).join('')} stroke="#EEF0F5" strokeWidth={1.5} />
                  <Path d={`M0 ${Y(goalAvg)}H${w}`} stroke={C.ink} strokeWidth={1.5} strokeDasharray="5 5" />
                  <Polygon points={area} fill="#DCE5FD" />
                  <Polyline points={line} stroke="#5B7BF0" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
                </Svg>
                <View style={{ position: 'absolute', right: 0, top: Y(goalAvg) - 24, backgroundColor: C.ink, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 8 }}><T w={800} size={11} color="#fff">{note ? `Ziel ${f1(target)}` : `Ziel Ø ${f1(goalAvg)} P`}</T></View>
                {pts.map((p, n) => (
                  <React.Fragment key={p.i}>
                    <View style={{ position: 'absolute', width: 14, height: 14, borderRadius: 7, left: X(p.i) - 7, top: Y(p.v) - 7, backgroundColor: n === pts.length - 1 ? C.ink : '#fff', borderWidth: n === pts.length - 1 ? 0 : 3, borderColor: '#5B7BF0' }} />
                    <T w={800} size={13} style={{ position: 'absolute', width: 44, textAlign: 'center', left: X(p.i) - 22, top: Y(p.v) - 28 }}>{show(p.v)}</T>
                  </React.Fragment>
                ))}
              </>
            ) : <T w={600} size={14} color={C.muted} style={{ paddingTop: 50, textAlign: 'center' }}>Trag Noten ein, dann siehst du hier deinen Verlauf.</T>}
            {[0, 1, 2, 3].map((i) => <T key={i} w={700} size={12} color={C.muted} style={{ position: 'absolute', width: 44, textAlign: 'center', left: X(i) - 22, top: TOP + H + 10 }}>{SEM_LABELS[i]}</T>)}
          </View>
        </View>
        {rows.length ? (
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1, backgroundColor: C.mint, borderRadius: 22, padding: 14, gap: 2 }}><T w={800} size={13}>Stärke</T><T w={800} size={19} numberOfLines={2}>{best.map((b) => b.name.split(' ')[0]).join(' · ')}</T><T w={700} size={12} color="#2F4A40">Ø {show(best[0].avg)}{note ? '' : ' P'} vorn</T></View>
            <View style={{ flex: 1, backgroundColor: C.pink, borderRadius: 22, padding: 14, gap: 2 }}><T w={800} size={13}>Baustelle</T><T w={800} size={19} numberOfLines={2}>{worst.name.split(' ')[0]}</T><T w={700} size={12} color="#6B2338">{worst.trend > 0 ? `aber +${worst.trend} P seit Beginn` : worst.trend < 0 ? `${worst.trend} P seit Beginn` : 'Ø ' + show(worst.avg)}</T></View>
          </View>
        ) : null}
        {rows.length ? (
          <View style={{ backgroundColor: '#fff', borderRadius: 26, padding: 16, gap: 8 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}><T w={800} size={16}>Fächer im Vergleich</T><T w={700} size={12} color={C.muted}>Ø · Trend</T></View>
            {rows.map((r, i) => (
              <View key={r.name} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, height: 24 }}>
                <T w={700} size={14} numberOfLines={1} style={{ width: 92 }}>{r.name}</T>
                <View style={{ flex: 1, height: 12, borderRadius: 6, backgroundColor: C.bg }}><View style={{ height: 12, borderRadius: 6, width: `${Math.round((r.avg / 15) * 100)}%`, backgroundColor: i < 2 ? C.ink : i === rows.length - 1 ? '#F0A5BE' : C.accent }} /></View>
                <T w={800} size={14} style={{ width: 36, textAlign: 'right' }}>{show(r.avg)}</T>
                <T w={800} size={12} style={{ width: 30, textAlign: 'center', borderRadius: 8, overflow: 'hidden', paddingVertical: 1, backgroundColor: r.trend > 0 ? C.mint : r.trend < 0 ? '#FBE4EC' : C.bg }}>{r.trend > 0 ? `↑${r.trend}` : r.trend < 0 ? `↓${-r.trend}` : '→'}</T>
              </View>
            ))}
          </View>
        ) : null}
      </Stagger>
    </Page>
  );
}
