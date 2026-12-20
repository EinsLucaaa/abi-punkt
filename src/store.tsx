import React, { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getState, StateCfg } from './data/states';
import { Klausur } from './logic/klausur';
import { syncReminders } from './notify';
import { setPrefs } from './components/ui';
import { calculate, Calc, derive, Exam, Sort, Subject } from './logic/calc';

type S = { klausuren: Klausur[]; remOn: boolean; examCount: number | null; haptics: boolean; calm: boolean; sort: Sort; onboarded: boolean; stateId: string | null; subjects: Subject[]; exams: Exam[]; target: number; hydrated: boolean };

const uid = () => Math.random().toString(36).slice(2, 9);
const mk = (name: string, core = false): Subject => ({ id: uid(), name, lk: false, core, sem: [null, null, null, null] });
export const defaultSubjects = (): Subject[] => [
  mk('Deutsch', true), mk('Mathematik', true), mk('Englisch', true), mk('Geschichte'), mk('Politik / Sozialkunde'),
  mk('Biologie'), mk('Physik'), mk('Sport'), mk('Kunst'), mk('Religion / Ethik'),
];
const emptyExams = (n = 5): Exam[] => Array.from({ length: n }, () => ({ subjectId: null, points: null }));
export const EXAM_MIN = 3;
export const EXAM_MAX = 6;
const fit = (exams: Exam[], stateId: string | null, count: number | null): Exam[] => {
  const n = count ?? getState(stateId)?.exams.length ?? 5;
  return Array.from({ length: n }, (_, i) => exams[i] ?? { subjectId: null, points: null });
};
const initial: S = { klausuren: [], remOn: false, examCount: null, haptics: true, calm: false, sort: 'default', onboarded: false, stateId: null, subjects: defaultSubjects(), exams: emptyExams(), target: 1.7, hydrated: false };

type A =
  | { t: 'hydrate'; s: Partial<S> }
  | { t: 'state'; id: string | null }
  | { t: 'examCount'; n: number | null }
  | { t: 'klAdd'; k: Klausur }
  | { t: 'klDel'; id: string }
  | { t: 'remOn'; v: boolean }
  | { t: 'pref'; k: 'haptics' | 'calm'; v: boolean }
  | { t: 'sem'; sid: string; idx: number; v: number | null }
  | { t: 'add'; name: string; icon?: string; color?: string; lk?: boolean; terms?: boolean[]; lkCount: number }
  | { t: 'setTerms'; sid: string; sem: (number | null)[]; skip: boolean[]; fixed?: boolean[] }
  | { t: 'marks'; sid: string; term: number; group: 's' | 'm'; list: number[] }
  | { t: 'weight'; sid: string; term: number; w: number }
  | { t: 'fix'; sid: string; term: number; on: boolean; v?: number | null }
  | { t: 'skip'; sid: string; term: number; on: boolean }
  | { t: 'sort'; v: Sort }
  | { t: 'patch'; sid: string; p: Partial<Subject>; lkCount: number }
  | { t: 'remove'; sid: string }
  | { t: 'exam'; i: number; p: Partial<Exam> }
  | { t: 'target'; g: number }
  | { t: 'demo'; lkCount: number; examCount?: number }
  | { t: 'onboarded'; v: boolean }
  | { t: 'clearExams' }
  | { t: 'reset' };

const four = <T,>(a: T[] | undefined, d: () => T): T[] => Array.from({ length: 4 }, (_, i) => a?.[i] ?? d());
const resem = (x: Subject, t: number): Subject => {
  if (x.fixed?.[t]) return x;
  const d = derive(x.marks?.[t], x.wt?.[t] ?? 0);
  const none = !x.marks?.[t] || (!x.marks[t].s.length && !x.marks[t].m.length);
  if (!d && !none) return x;
  return { ...x, sem: x.sem.map((v, i) => (i === t ? (d ? d.pts : null) : v)) };
};
const upd = (s: S, sid: string, fn: (x: Subject) => Subject): S => ({ ...s, subjects: s.subjects.map((x) => (x.id === sid ? fn(x) : x)) });

function reducer(s: S, a: A): S {
  switch (a.t) {
    case 'hydrate': { const m = { ...s, ...a.s, hydrated: true }; return { ...m, exams: fit(m.exams, m.stateId, m.examCount ?? null) }; }
    case 'state': return { ...s, stateId: a.id, examCount: null, exams: fit(s.exams, a.id, null) };
    case 'examCount': return { ...s, examCount: a.n, exams: fit(s.exams, s.stateId, a.n) };
    case 'klAdd': return { ...s, klausuren: [...s.klausuren, a.k] };
    case 'klDel': return { ...s, klausuren: s.klausuren.filter((k) => k.id !== a.id) };
    case 'remOn': return { ...s, remOn: a.v };
    case 'pref': return { ...s, [a.k]: a.v };
    case 'sem': return { ...s, subjects: s.subjects.map((x) => x.id === a.sid ? { ...x, sem: x.sem.map((v, i) => i === a.idx ? a.v : v) } : x) };
    case 'add': {
      const n: Subject = { ...mk(a.name.trim() || 'Neues Fach'), icon: a.icon, color: a.color, terms: a.terms, lk: !!a.lk };
      let subjects = [...s.subjects, n];
      if (n.lk) {
        const lks = subjects.filter((x) => x.lk);
        if (lks.length > a.lkCount) { const drop = lks.find((x) => x.id !== n.id)!; subjects = subjects.map((x) => x.id === drop.id ? { ...x, lk: false } : x); }
      }
      return { ...s, subjects };
    }
    case 'setTerms': return { ...s, subjects: s.subjects.map((x) => x.id === a.sid ? { ...x, sem: a.sem, skip: a.skip, fixed: a.fixed ?? x.fixed } : x) };
    case 'marks': return upd(s, a.sid, (x) => {
      const marks = four(x.marks, () => ({ s: [], m: [] })).map((m, i) => (i === a.term ? { ...m, [a.group]: a.list } : m));
      return resem({ ...x, marks, fixed: four(x.fixed, () => false).map((f, i) => (i === a.term ? false : f)) }, a.term);
    });
    case 'weight': return upd(s, a.sid, (x) => resem({ ...x, fixed: four(x.fixed, () => false).map((f, i) => (i === a.term ? false : f)), wt: four(x.wt, () => 0).map((w, i) => (i === a.term ? a.w : w)) }, a.term));
    case 'fix': return upd(s, a.sid, (x) => {
      const fixed = four(x.fixed, () => false).map((f, i) => (i === a.term ? a.on : f));
      const n = { ...x, fixed };
      return a.on ? { ...n, sem: n.sem.map((v, i) => (i === a.term ? (a.v ?? v) : v)) } : resem(n, a.term);
    });
    case 'skip': return upd(s, a.sid, (x) => ({ ...x, skip: four(x.skip, () => false).map((f, i) => (i === a.term ? a.on : f)) }));
    case 'sort': return { ...s, sort: a.v };
    case 'patch': {
      let subjects = s.subjects.map((x) => x.id === a.sid ? { ...x, ...a.p } : x);
      if (a.p.lk) {
        const lks = subjects.filter((x) => x.lk);
        if (lks.length > a.lkCount) {
          const drop = lks.find((x) => x.id !== a.sid)!;
          subjects = subjects.map((x) => x.id === drop.id ? { ...x, lk: false } : x);
        }
      }
      return { ...s, subjects };
    }
    case 'remove': return { ...s, klausuren: s.klausuren.filter((k) => k.sid !== a.sid), subjects: s.subjects.filter((x) => x.id !== a.sid), exams: s.exams.map((e) => e.subjectId === a.sid ? { ...e, subjectId: null } : e) };
    case 'exam': return { ...s, exams: s.exams.map((e, i) => i === a.i ? { ...e, ...a.p } : e) };
    case 'target': return { ...s, target: a.g };
    case 'demo': {
      const subs = defaultSubjects();
      const data: Record<string, number[]> = {
        'Deutsch': [12, 13, 11, 12], 'Mathematik': [14, 13, 14, 15], 'Englisch': [11, 12, 12, 13], 'Geschichte': [10, 11, 12, 11],
        'Politik / Sozialkunde': [12, 13, 11, 12], 'Biologie': [13, 14, 12, 13], 'Physik': [9, 10, 11, 10], 'Sport': [13, 14, 14, 13],
        'Kunst': [12, 12, 13, 12], 'Religion / Ethik': [11, 10, 12, 11],
      };
      subs.forEach((x) => { x.sem = data[x.name]; });
      subs[1].lk = true; subs[0].lk = true;
      if (a.lkCount > 2) { subs[2].lk = true; subs[5].lk = true; }
      const ex: Exam[] = [
        { subjectId: subs[1].id, points: 13 }, { subjectId: subs[0].id, points: 11 }, { subjectId: subs[2].id, points: 12 },
        { subjectId: subs[5].id, points: null }, { subjectId: subs[3].id, points: null },
      ];
      return { ...s, subjects: subs, exams: ex.slice(0, a.examCount ?? 5) };
    }
    case 'onboarded': return { ...s, onboarded: a.v };
    case 'clearExams': return { ...s, exams: s.exams.map((e) => ({ ...e, points: null })) };
    case 'reset': return { ...initial, hydrated: true, subjects: defaultSubjects(), stateId: s.stateId, onboarded: true, exams: fit(emptyExams(), s.stateId, null), examCount: null, haptics: s.haptics, calm: s.calm };
  }
}

type Ctx = S & { cfg: StateCfg | null; calc: Calc | null; dispatch: React.Dispatch<A> };
const Context = createContext<Ctx>(null as any);
const KEY = 'abi-rechner:v1';

export function Provider({ children }: { children: React.ReactNode }) {
  const [s, dispatch] = useReducer(reducer, initial);
  useEffect(() => {
    AsyncStorage.getItem(KEY).then((raw) => dispatch({ t: 'hydrate', s: raw ? JSON.parse(raw) : {} })).catch(() => dispatch({ t: 'hydrate', s: {} }));
  }, []);
  useEffect(() => {
    if (!s.hydrated) return;
    const { hydrated, ...rest } = s;
    AsyncStorage.setItem(KEY, JSON.stringify(rest)).catch(() => {});
  }, [s]);
  const base = getState(s.stateId);
  const cfg = useMemo<StateCfg | null>(() => {
    if (!base || s.examCount === null || s.examCount === base.exams.length) return base;
    const n = s.examCount;
    const labels = Array.from({ length: n }, (_, i) => base.exams[i] ?? 'Zusatzprüfung');
    return { ...base, exams: labels, examMult: Math.round((20 / n) * 100) / 100 };
  }, [base, s.examCount]);
  useEffect(() => { setPrefs(s.haptics, s.calm); }, [s.haptics, s.calm]);
  useEffect(() => {
    if (!s.hydrated) return;
    syncReminders(s.klausuren, (sid) => s.subjects.find((x) => x.id === sid)?.name ?? 'Klausur', s.remOn);
  }, [s.hydrated, s.klausuren, s.remOn, s.subjects]);
  const calc = useMemo(() => (cfg ? calculate(s.subjects, s.exams, cfg) : null), [s.subjects, s.exams, cfg]);
  const value = useMemo(() => ({ ...s, cfg, calc, dispatch }), [s, cfg, calc]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export const useStore = () => useContext(Context);
