import React, { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useStore } from '../store';
import { IconBtn, Page, Segmented, Sheet, SheetHeader, T, Toggle, tap, useLast } from '../components/ui';
import { Press, Stagger } from '../components/motion';
import { Top } from '../components/Top';
import { SubjectIcon } from '../components/SubjectSheets';
import { iconFor } from '../data/icons';
import { askPermission } from '../notify';
import { addDays, dateLabel, daysUntil, iso, Klausur, KIND_LONG, KINDS, MON, mondayOf, parse, PERIODS, REM, today, WD } from '../logic/klausur';
import { C, colorFor } from '../theme';

const BOX = [C.yellow, C.lav, C.pink, C.mint, C.skyBg];
const uid = () => Math.random().toString(36).slice(2, 9);

export function Klausuren() {
  const { subjects, klausuren, remOn, dispatch } = useStore();
  const [day, setDay] = useState(iso(today()));
  const [adding, setAdding] = useState(false);
  const week = useMemo(() => { const m = today(); return Array.from({ length: 7 }, (_, i) => addDays(m, i)); }, []);
  const name = (sid: string) => subjects.find((s) => s.id === sid)?.name ?? 'Fach';
  const list = [...klausuren].sort((a, b) => a.date.localeCompare(b.date));
  const upcoming = list.filter((k) => daysUntil(k.date) >= 0);
  const onDay = list.filter((k) => k.date === day);
  const [hint, setHint] = useState('');

  const toggleRem = async (v: boolean) => {
    if (v && !(await askPermission())) { setHint('Benachrichtigungen sind für die App ausgeschaltet. Erlaube sie in den iPhone-Einstellungen.'); return; }
    setHint(''); dispatch({ t: 'remOn', v });
  };

  return (
    <Page>
      <Stagger style={{ paddingHorizontal: 20, gap: 12 }}>
        <Top title="Klausuren" right={<IconBtn icon="plus" label="Klausur hinzufügen" dark onPress={() => setAdding(true)} />} />
        <View style={{ backgroundColor: '#fff', borderRadius: 24, padding: 12, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: C.yellow, alignItems: 'center', justifyContent: 'center' }}><Feather name="bell" size={20} color={C.ink} /></View>
          <View style={{ flex: 1 }}><T w={800} size={16}>Push-Erinnerungen</T><T w={600} size={13} color={C.muted}>{remOn ? 'Laut Einstellung je Klausur · 18:00' : 'Aus'}</T></View>
          <Toggle label="Push-Erinnerungen" value={remOn} onChange={toggleRem} />
        </View>
        {hint ? <T w={600} size={13} color="#8A1C33" style={{ paddingHorizontal: 6 }}>{hint}</T> : null}
        <View style={{ backgroundColor: '#fff', borderRadius: 26, padding: 14, gap: 12 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <T w={800} size={17}>{MON[week[0].getMonth()]} {week[0].getFullYear()}</T><T w={700} size={13} color={C.muted}>nächste 7 Tage</T>
          </View>
          <View style={{ flexDirection: 'row', gap: 4 }}>
            {week.map((d) => {
              const k = iso(d), sel = k === day, has = list.some((x) => x.date === k);
              return (
                <Press key={k} accessibilityLabel={`${WD[d.getDay()]} ${d.getDate()}. ${MON[d.getMonth()]}${has ? ', Klausur' : ''}`} accessibilityState={{ selected: sel }} onPress={() => { tap(); setDay(k); }}
                  style={{ flex: 1, height: 68, borderRadius: 18, alignItems: 'center', justifyContent: 'center', gap: 2, backgroundColor: sel ? C.ink : C.bg }}>
                  <T w={700} size={12} color={sel ? '#fff' : C.ink} style={{ opacity: 0.7 }}>{WD[d.getDay()]}</T>
                  <T w={800} size={18} color={sel ? '#fff' : C.ink}>{d.getDate()}</T>
                  <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: has ? (sel ? C.accent : C.ink) : 'transparent' }} />
                </Press>
              );
            })}
          </View>
          <View style={{ borderRadius: 16, padding: 12, paddingHorizontal: 14, backgroundColor: onDay.length ? C.skyBg : C.bg }}>
            <T w={700} size={15} color={onDay.length ? C.ink : C.muted}>{onDay.length ? onDay.map((k) => `${name(k.sid)} · ${KIND_LONG[k.kind]} · ${k.period}`).join('\n') : 'Keine Termine an diesem Tag'}</T>
          </View>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingTop: 4 }}>
          <T w={800} size={20}>Demnächst</T><T w={700} size={13} color={C.muted}>{upcoming.length} {upcoming.length === 1 ? 'Termin' : 'Termine'}</T>
        </View>
        <View style={{ gap: 8 }}>
          {upcoming.map((k, i) => {
            const d = parse(k.date), left = daysUntil(k.date);
            return (
              <View key={k.id} style={{ backgroundColor: '#fff', borderRadius: 22, padding: 8, paddingRight: 12, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View style={{ width: 52, height: 52, borderRadius: 16, backgroundColor: BOX[i % BOX.length], alignItems: 'center', justifyContent: 'center', gap: 2 }}><T w={800} size={20} style={{ lineHeight: 22 }}>{String(d.getDate()).padStart(2, '0')}</T><T w={800} size={11}>{MON[d.getMonth()].toUpperCase()}</T></View>
                <View style={{ flex: 1 }}><T w={800} size={16} numberOfLines={1}>{name(k.sid)}</T><T w={600} size={13} color={C.muted}>{KINDS[k.kind]} · {k.period}</T></View>
                <View style={{ height: 30, paddingHorizontal: 10, borderRadius: 15, justifyContent: 'center', backgroundColor: i === 0 ? C.ink : C.bg }}><T w={800} size={13} color={i === 0 ? '#fff' : C.ink}>{left === 0 ? 'heute' : left === 1 ? 'morgen' : `in ${left} T.`}</T></View>
                <Press accessibilityLabel="Termin löschen" onPress={() => { tap(); dispatch({ t: 'klDel', id: k.id }); }} style={{ width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' }}><Feather name="x" size={17} color={C.muted} /></Press>
              </View>
            );
          })}
          {!upcoming.length ? <T w={600} size={14} color={C.muted}>Noch keine Klausuren. Tippe oben auf +, um die erste anzulegen.</T> : null}
        </View>
      </Stagger>
      <KlausurSheet visible={adding} onClose={() => setAdding(false)} onSave={(k) => { dispatch({ t: 'klAdd', k }); setDay(daysUntil(k.date) <= 6 ? k.date : day); }} />
    </Page>
  );
}

function KlausurSheet({ visible, onClose, onSave }: { visible: boolean; onClose: () => void; onSave: (k: Klausur) => void }) {
  const { subjects } = useStore();
  const [sid, setSid] = useState<string>('');
  const [kind, setKind] = useState(0);
  const [date, setDate] = useState(iso(addDays(today(), 7)));
  const [period, setPeriod] = useState(PERIODS[1]);
  const [rem, setRem] = useState([false, true, true, false]);
  const cur = sid || subjects[0]?.id || '';
  const sub = subjects.find((s) => s.id === cur);
  const days = useMemo(() => Array.from({ length: 60 }, (_, i) => addDays(today(), i)), []);
  const first = rem.findIndex(Boolean);
  const chip = (on: boolean, bg = C.accent) => ({ height: 40, paddingHorizontal: 14, borderRadius: 20, justifyContent: 'center' as const, backgroundColor: on ? bg : C.bg, borderWidth: 2, borderColor: on ? C.ink : C.bg });
  return (
    <Sheet visible={visible} onClose={onClose}>
      <SheetHeader title="Klausur anlegen" onClose={onClose} />
      <T w={800} size={15} style={{ marginTop: 6 }}>Fach</T>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingVertical: 8 }}>
        {subjects.map((s, i) => <Press key={s.id} accessibilityRole="radio" accessibilityState={{ checked: s.id === cur }} onPress={() => { tap(); setSid(s.id); }} style={chip(s.id === cur, BOX[i % BOX.length])}><T w={700} size={15}>{s.name}</T></Press>)}
      </ScrollView>
      <Segmented options={KINDS} value={kind} onChange={setKind} />
      <T w={800} size={15} style={{ marginTop: 12 }}>Datum</T>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingVertical: 8 }}>
        {days.map((d) => { const k = iso(d), on = k === date; return (
          <Press key={k} accessibilityLabel={dateLabel(k)} accessibilityState={{ selected: on }} onPress={() => { tap(); setDate(k); }} style={{ width: 54, height: 66, borderRadius: 18, alignItems: 'center', justifyContent: 'center', gap: 1, backgroundColor: on ? C.ink : C.bg }}>
            <T w={700} size={11} color={on ? '#fff' : C.muted}>{WD[d.getDay()]}</T><T w={800} size={19} color={on ? '#fff' : C.ink}>{d.getDate()}</T><T w={700} size={10} color={on ? '#fff' : C.muted}>{MON[d.getMonth()]}</T>
          </Press>); })}
      </ScrollView>
      <T w={800} size={15} style={{ marginTop: 6 }}>Stunde</T>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingVertical: 8 }}>
        {PERIODS.map((p) => <Press key={p} onPress={() => { tap(); setPeriod(p); }} style={chip(p === period, C.mint)}><T w={700} size={14}>{p}</T></Press>)}
      </ScrollView>
      <T w={800} size={15} style={{ marginTop: 6 }}>Erinnern</T>
      <View style={{ flexDirection: 'row', gap: 6, paddingVertical: 8 }}>
        {REM.map((r, i) => <Press key={r.label} accessibilityState={{ selected: rem[i] }} onPress={() => { tap(); setRem(rem.map((x, j) => (j === i ? !x : x))); }} style={{ flex: 1, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: rem[i] ? C.accent : '#fff', borderWidth: 1.5, borderColor: rem[i] ? C.accent : '#B9BCCB', borderStyle: rem[i] ? 'solid' : 'dashed' }}><T w={700} size={13}>{r.label}</T></Press>)}
      </View>
      <View style={{ borderRadius: 22, backgroundColor: '#E9EDF8', padding: 12, paddingHorizontal: 14, flexDirection: 'row', gap: 12 }}>
        <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}><Feather name="bell" size={17} color="#fff" /></View>
        <View style={{ flex: 1 }}>
          <T w={800} size={14}>{first < 0 ? 'Keine Erinnerung' : `${sub?.name ?? 'Fach'}: ${KINDS[kind]} ${REM[first].when}`}</T>
          <T w={500} size={14} style={{ lineHeight: 19 }}>{first < 0 ? 'Wähle oben, wann wir dich erinnern sollen.' : `${dateLabel(date)} · ${period} – Zeit für die letzte Wiederholung.`}</T>
        </View>
      </View>
      <Press accessibilityLabel="Speichern" disabled={!sub} onPress={() => { tap(); onSave({ id: uid(), sid: cur, kind, date, period, rem }); onClose(); }} style={{ marginTop: 14, height: 58, borderRadius: 29, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center', opacity: sub ? 1 : 0.4 }}>
        <T w={700} size={18} color="#fff">Speichern</T>
      </Press>
    </Sheet>
  );
}
