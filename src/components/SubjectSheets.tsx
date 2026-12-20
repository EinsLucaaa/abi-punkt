import React, { useEffect, useState } from 'react';
import { ScrollView, TextInput, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';
import { Press } from './motion';
import { BigButton, Chip, Segmented, Sheet, SheetHeader, T, tap, Toggle } from './ui';
import { ICONS, iconByName, iconFor, SUGGEST } from '../data/icons';
import { useStore } from '../store';
import { C, colorFor, PALETTE, pastelFor } from '../theme';

export const inputStyle = { height: 52, borderRadius: 26, backgroundColor: C.bg, borderWidth: 1.5, borderColor: '#E3E5EE', paddingHorizontal: 18, color: C.ink, fontSize: 17, fontFamily: 'Urbanist_600SemiBold' } as const;

export function SubjectIcon({ name, icon, size = 34, color }: { name: string; icon: string; size?: number; color?: string }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size * 0.33, backgroundColor: color ?? pastelFor(name), alignItems: 'center', justifyContent: 'center' }}>
      <MaterialCommunityIcons name={icon as any} size={size * 0.56} color={C.ink} />
    </View>
  );
}

const TERM = ['Q1.1', 'Q1.2', 'Q2.1', 'Q2.2'];

/** Kurs anlegen / bearbeiten – Popup 09 */
export function CourseSheet({ visible, onClose, subjectId }: { visible: boolean; onClose: () => void; subjectId?: string | null }) {
  const { subjects, cfg, dispatch } = useStore();
  const editing = subjects.find((s) => s.id === subjectId) ?? null;
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('book-open-variant');
  const [color, setColor] = useState(PALETTE[3]);
  const [lk, setLk] = useState(false);
  const [terms, setTerms] = useState([true, true, true, true]);
  const [core, setCore] = useState(false);
  useEffect(() => {
    if (!visible) return;
    if (editing) { setName(editing.name); setIcon(iconFor(editing)); setColor(colorFor(editing)); setLk(editing.lk); setTerms(editing.terms ?? [true, true, true, true]); setCore(editing.core); }
    else { setName(''); setIcon('book-open-variant'); setColor(PALETTE[3]); setLk(false); setTerms([true, true, true, true]); setCore(false); }
  }, [visible, subjectId]);
  if (!cfg) return null;
  const free = SUGGEST.filter((s) => !subjects.some((x) => x.name === s));
  const count = terms.filter(Boolean).length;
  const save = () => {
    if (!name.trim() || !count) return;
    if (editing) {
      dispatch({ t: 'patch', sid: editing.id, p: { name: name.trim(), icon, color, lk, terms, core }, lkCount: cfg.lkCount });
      dispatch({ t: 'setTerms', sid: editing.id, sem: editing.sem.map((v, i) => (terms[i] ? v : null)), skip: (editing.skip ?? [false, false, false, false]).map((v, i) => terms[i] && v) });
    } else dispatch({ t: 'add', name, icon, color, lk, terms, lkCount: cfg.lkCount });
    onClose();
  };
  return (
    <Sheet visible={visible} onClose={onClose}>
      <SheetHeader title={editing ? 'Kurs bearbeiten' : 'Neuer Kurs'} onClose={onClose} />
      <View style={{ overflow: 'hidden', borderRadius: 26, paddingVertical: 14, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: color }}>
        <Svg width={160} height={90} viewBox="0 0 160 90" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" style={{ position: 'absolute', right: -10, top: -6, opacity: 0.5 }}><Path d="M10 80 C50 10 80 90 150 20" /></Svg>
        <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}><MaterialCommunityIcons name={icon as any} size={19} color={C.ink} /></View>
        <View style={{ flex: 1 }}>
          <T w={800} size={22} style={{ letterSpacing: -0.4 }} numberOfLines={1}>{name.trim() || 'Dein Fach'}</T>
          <T w={700} size={14}>{lk ? cfg.lkTerm : 'Grundkurs'} · {count} Halbjahre</T>
        </View>
      </View>

      <View style={{ gap: 8 }}>
        <T w={800} size={15}>Fach</T>
        <TextInput value={name} onChangeText={setName} placeholder="z. B. Informatik" placeholderTextColor="#8A8D9E" style={inputStyle} />
        {!editing && free.length ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {free.map((s) => <Chip key={s} label={s} icon={iconByName(s)} surface={C.bg} onPress={() => { setName(s); setIcon(iconByName(s)); }} />)}
          </ScrollView>
        ) : null}
      </View>

      <View style={{ gap: 8 }}>
        <T w={800} size={15}>Icon</T>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {ICONS.map((i) => {
            const on = i === icon;
            return (
              <Press key={i} accessibilityLabel={`Icon ${i}`} accessibilityState={{ selected: on }} onPress={() => { tap(); setIcon(i); }}
                style={{ width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? C.ink : C.bg }}>
                <MaterialCommunityIcons name={i as any} size={24} color={on ? '#fff' : C.ink} />
              </Press>
            );
          })}
        </ScrollView>
      </View>

      <View style={{ gap: 8 }}>
        <T w={800} size={15}>Kursart</T>
        <Segmented options={['Grundkurs', cfg.lkTerm.length > 14 ? 'Leistungsfach' : cfg.lkTerm]} value={lk ? 1 : 0} onChange={(i) => setLk(i === 1)} />
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <T w={800} size={15}>Farbe</T>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {PALETTE.map((c) => (
            <Press key={c} accessibilityLabel="Farbe" accessibilityState={{ selected: c === color }} onPress={() => { tap(); setColor(c); }}
              style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: c, borderWidth: 2, borderColor: c === color ? C.ink : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
              {c === color ? <MaterialCommunityIcons name="check" size={16} color={C.ink} /> : null}
            </Press>
          ))}
        </View>
      </View>

      <View style={{ gap: 8 }}>
        <T w={800} size={15}>Belegt in</T>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {TERM.map((t, i) => (
            <Press key={t} accessibilityState={{ selected: terms[i] }} onPress={() => { tap(); setTerms(terms.map((v, j) => (j === i ? !v : v))); }}
              style={{ flex: 1, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: terms[i] ? C.ink : '#fff', borderWidth: 1.5, borderColor: terms[i] ? C.ink : '#B9BCCB', borderStyle: terms[i] ? 'solid' : 'dashed' }}>
              <T w={700} size={15} color={terms[i] ? '#fff' : C.ink}>{t}</T>
            </Press>
          ))}
        </View>
        <T w={500} size={12} color={C.muted}>Nur in diesen Halbjahren wurde das Fach unterrichtet – andere Halbjahre sind gesperrt.</T>
      </View>

      {editing ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, paddingHorizontal: 14, borderRadius: 22, backgroundColor: C.bg }}>
          <View style={{ flex: 1 }}><T w={700} size={16}>Pflichteinbringung</T><T w={600} size={13} color={C.muted}>Alle Halbjahre zählen immer (z. B. Deutsch)</T></View>
          <Toggle value={core} onChange={setCore} label="Pflichteinbringung" />
        </View>
      ) : null}

      <BigButton label={editing ? 'Speichern' : 'Kurs anlegen'} onPress={save} />
      {editing ? <BigButton label="Kurs löschen" color="#FDE4E8" textColor={C.red} onPress={() => { dispatch({ t: 'remove', sid: editing.id }); onClose(); }} /> : null}
    </Sheet>
  );
}
