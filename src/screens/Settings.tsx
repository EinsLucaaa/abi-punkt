import React, { useState } from 'react';
import { Share, View } from 'react-native';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { EXAM_MAX, EXAM_MIN, useStore } from '../store';
import { Heading, Page, Sheet, SheetHeader, T, Toggle, tap } from '../components/ui';
import { Press, Stagger } from '../components/motion';
import { StateList } from './Onboarding';
import { Sort } from '../logic/calc';
import { C } from '../theme';
import { getState } from '../data/states';
import { exportPdf } from '../export';

const SORTS: { v: Sort; l: string }[] = [{ v: 'default', l: 'Standard' }, { v: 'name', l: 'nach Name' }, { v: 'grade', l: 'nach Note' }];

type Row = { title: string; value: string; icon: keyof typeof Feather.glyphMap; color: string; onPress?: () => void; right?: React.ReactNode };

export function Settings({ onIntro }: { onIntro: () => void }) {
  const { cfg, calc, sort, target, examCount, haptics, calm, subjects, exams, klausuren, dispatch } = useStore();
  const [busy, setBusy] = useState(false);
  const [sw, setSw] = useState(false);
  const [confirm, setConfirm] = useState(false);
  if (!cfg || !calc) return null;
  const n = cfg.exams.length;
  const baseN = getState(cfg.id)!.exams.length;
  const mult = String(cfg.examMult).replace('.', ',');
  const fmt = (g: number) => g.toFixed(1).replace('.', ',');
  const cycle = () => dispatch({ t: 'sort', v: SORTS[(SORTS.findIndex((s) => s.v === sort) + 1) % 3].v });
  const pdf = async () => { if (busy) return; setBusy(true); try { await exportPdf({ cfg, calc, subjects, exams, target, klausuren }); } catch {} setBusy(false); };
  const share = () => Share.share({ message: `Mein Abi-Schnitt (Prognose): ${calc.grade === null ? 'noch offen' : fmt(calc.grade)} · ${calc.hasData ? calc.projTotal : 0} / 900 Punkte · ${cfg.name}` }).catch(() => {});

  const groups: { title: string; rows: Row[] }[] = [
    { title: 'Benotung', rows: [
      { title: 'Bundesland-Vorlage', value: `${cfg.name} · Abitur`, icon: 'map-pin', color: C.accent, onPress: () => setSw(true) },
      { title: 'Wunschschnitt', value: `Ziel ${fmt(target)}`, icon: 'target', color: C.pink, onPress: () => router.push('/goal') },
      { title: 'Prüfungsfächer', value: examCount === null ? `${n} laut Vorlage · ×${mult}` : `${n} eigene (Vorlage: ${baseN}) · ×${mult}`, icon: 'layers', color: C.mint,
        right: (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Press accessibilityLabel="Eine Prüfung weniger" disabled={n <= EXAM_MIN} onPress={() => { tap(); dispatch({ t: 'examCount', n: n - 1 === baseN ? null : n - 1 }); }} style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center', opacity: n <= EXAM_MIN ? 0.35 : 1 }}><Feather name="minus" size={18} color={C.ink} /></Press>
            <T w={800} size={18} style={{ width: 22, textAlign: 'center' }}>{n}</T>
            <Press accessibilityLabel="Eine Prüfung mehr" disabled={n >= EXAM_MAX} onPress={() => { tap(); dispatch({ t: 'examCount', n: n + 1 === baseN ? null : n + 1 }); }} style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center', opacity: n >= EXAM_MAX ? 0.35 : 1 }}><Feather name="plus" size={18} color="#fff" /></Press>
          </View>
        ) },
      { title: 'Notensystem', value: '0 bis 15 Punkte (Oberstufe)', icon: 'hash', color: C.yellow },
    ] },
    { title: 'App', rows: [
      { title: 'Haptisches Feedback', value: haptics ? 'Vibration bei Taps an' : 'aus', icon: 'smartphone', color: C.lav, right: <Toggle label="Haptisches Feedback" value={haptics} onChange={(v) => dispatch({ t: 'pref', k: 'haptics', v })} /> },
      { title: 'Weniger Animationen', value: calm ? 'Ruhiger Modus an' : 'aus', icon: 'wind', color: C.sky, right: <Toggle label="Weniger Animationen" value={calm} onChange={(v) => dispatch({ t: 'pref', k: 'calm', v })} /> },
    ] },
    { title: 'Allgemein', rows: [
      { title: 'Als PDF exportieren', value: busy ? 'Wird erstellt …' : 'Noten, Prüfungen, Bestehen – zum Teilen & Drucken', icon: 'file-text', color: C.accent, onPress: pdf },
      { title: 'Fächer sortieren', value: SORTS.find((s) => s.v === sort)!.l, icon: 'bar-chart-2', color: C.pink, onPress: cycle },
      { title: 'Beispieldaten laden', value: 'Ersetzt deine Eingaben', icon: 'download', color: C.yellow, onPress: () => dispatch({ t: 'demo', lkCount: cfg.lkCount, examCount: cfg.exams.length }) },
      { title: 'Einführung ansehen', value: 'Willkommen-Screens', icon: 'play-circle', color: C.sky, onPress: onIntro },
      { title: 'Alle Eingaben zurücksetzen', value: confirm ? 'Nochmal tippen zum Bestätigen' : 'Löscht Fächer und Noten', icon: 'trash-2', color: '#FBE4EC', onPress: () => { if (confirm) { dispatch({ t: 'reset' }); setConfirm(false); } else { setConfirm(true); setTimeout(() => setConfirm(false), 3500); } } },
    ] },
  ];

  return (
    <Page>
      <Stagger style={{ paddingHorizontal: 20, gap: 10 }}>
        <View style={{ height: 46, justifyContent: 'center' }}><Heading mark="Einstellungen" /></View>
        {groups.map((g) => (
          <View key={g.title} style={{ gap: 6 }}>
            <T w={800} size={14} color={C.muted} style={{ paddingTop: 6, paddingHorizontal: 6 }}>{g.title}</T>
            <View style={{ backgroundColor: '#fff', borderRadius: 26, paddingHorizontal: 14, paddingVertical: 4 }}>
              {g.rows.map((r, i) => (
                <Press key={r.title} disabled={!r.onPress} accessibilityLabel={r.title} scaleTo={r.onPress ? 0.985 : 1} onPress={() => { tap(); r.onPress?.(); }}
                  style={{ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: i < g.rows.length - 1 ? 1 : 0, borderBottomColor: C.line }}>
                  <View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: r.color, alignItems: 'center', justifyContent: 'center' }}><Feather name={r.icon} size={18} color={C.ink} /></View>
                  <View style={{ flex: 1, paddingVertical: 8 }}>
                    <T w={700} size={16}>{r.title}</T>
                    <T w={600} size={13} color={C.muted}>{r.value}</T>
                  </View>
                  {r.right ?? (r.onPress ? <Feather name="chevron-right" size={18} color="#9A9DAE" /> : null)}
                </Press>
              ))}
            </View>
          </View>
        ))}
        <View style={{ backgroundColor: '#fff', borderRadius: 26, padding: 16, gap: 6 }}>
          <T w={800} size={16}>Regeln in {cfg.name}</T>
          <T w={500} size={14} style={{ lineHeight: 20 }}>{cfg.note}</T>
          <T w={500} size={12} color={C.muted} style={{ lineHeight: 17 }}>Näherung nach KMK-Modell, keine amtliche Berechnung – maßgeblich ist deine Schulordnung.</T>
        </View>
        <Press onPress={() => { tap(); share(); }} style={{ height: 52, borderRadius: 26, backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <Feather name="share" size={18} color={C.ink} /><T w={700} size={15}>Ergebnis teilen</T>
        </Press>
      </Stagger>
      <Sheet visible={sw} onClose={() => setSw(false)}>
        <SheetHeader title="Bundesland wechseln" onClose={() => setSw(false)} />
        <StateList selected={cfg.id} onPick={(id) => { dispatch({ t: 'state', id }); setSw(false); }} />
      </Sheet>
    </Page>
  );
}
