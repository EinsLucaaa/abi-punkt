import { StateCfg } from '../data/states';

export type Subject = {
  id: string;
  name: string;
  lk: boolean;
  core: boolean;
  icon?: string;
  color?: string;
  /** in welchen Halbjahren belegt (Standard: alle) */
  terms?: boolean[];
  /** gestrichen (zählt nicht für Block I) */
  skip?: boolean[];
  sem: (number | null)[]; // 4 Halbjahre, 0–15 Punkte
  /** Einzelnoten je Halbjahr: schriftlich / mündlich */
  marks?: Marks[];
  /** Gewichtung je Halbjahr (Index in WEIGHTS) */
  wt?: number[];
  /** Halbjahresnote manuell festgelegt (statt berechnet) */
  fixed?: boolean[];
};
export type Marks = { s: number[]; m: number[] };
export const WEIGHTS = [[50, 50], [60, 40], [40, 60]];
export type Sort = 'default' | 'name' | 'grade';

/** Halbjahresnote aus Einzelnoten und Gewichtung schriftlich : mündlich */
export function derive(marks: Marks | undefined, w = 0): { exact: number; pts: number } | null {
  if (!marks || (!marks.s.length && !marks.m.length)) return null;
  const avg = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
  const sw = WEIGHTS[w][0] / 100;
  const exact = marks.s.length && marks.m.length ? avg(marks.s) * sw + avg(marks.m) * (1 - sw) : avg(marks.s.length ? marks.s : marks.m);
  return { exact, pts: Math.max(0, Math.min(15, Math.round(exact))) };
}

export function sortSubjects(list: Subject[], sort: Sort): Subject[] {
  if (sort === 'default') return list;
  const a = [...list];
  if (sort === 'name') return a.sort((x, y) => x.name.localeCompare(y.name, 'de'));
  const m = (s: Subject) => { const v = s.sem.filter((x): x is number => x !== null); return v.length ? v.reduce((p, q) => p + q, 0) / v.length : -1; };
  return a.sort((x, y) => m(y) - m(x));
}
export type Exam = { subjectId: string | null; points: number | null; kind?: number; final?: boolean };

export const SEM_LABELS = ['Q1.1', 'Q1.2', 'Q2.1', 'Q2.2'];

/** Abiturnote aus 300–900 Punkten (KMK-Formel, gerundet nach unten auf 1 Dezimale). */
export function gradeFromPoints(p: number): number {
  if (p < 300) return 4.0;
  const t10 = Math.floor((1020 - p) / 18);
  return Math.max(10, t10) / 10;
}

/** Mindestpunkte für eine Zielnote. */
export function pointsForGrade(g: number): number {
  const t10 = Math.round(g * 10);
  return Math.min(900, Math.max(300, 1003 - 18 * t10));
}

export function pointLabel(p: number): string {
  if (p === 0) return '6';
  const grade = [6, 5, 5, 5, 4, 4, 4, 3, 3, 3, 2, 2, 2, 1, 1, 1][p];
  const tend = p % 3 === 0 ? '+' : p % 3 === 2 ? '' : '-';
  return `${grade}${tend}`;
}

export function gradeColor(g: number): string {
  if (g <= 1.5) return '#34D399';
  if (g <= 2.5) return '#A3E635';
  if (g <= 3.5) return '#FBBF24';
  return '#F87171';
}
export function pointColor(p: number | null): string {
  if (p === null) return '#6B6B88';
  if (p >= 13) return '#34D399';
  if (p >= 10) return '#A3E635';
  if (p >= 7) return '#FBBF24';
  if (p >= 5) return '#FB923C';
  return '#F87171';
}

export type Entry = { key: string; sid: string; idx: number; pts: number; w: number; must: boolean; lk: boolean };

export type Calc = {
  entries: Entry[];
  counted: Set<string>;
  block1: number;
  block1Max: number;
  block1Complete: boolean;
  filledCourses: number;
  examsFilled: number;
  block2: number;
  block2Max: number;
  block2Complete: boolean;
  total: number;
  projTotal: number;
  grade: number | null;
  hasData: boolean;
  checks: Check[];
  status: 'open' | 'ok' | 'fail';
};
export type Check = { label: string; detail: string; state: 'ok' | 'fail' | 'open' };

export function calculate(subjects: Subject[], exams: Exam[], cfg: StateCfg): Calc {
  const EXAM_COUNT = cfg.exams.length;
  const EXAM_MULT = cfg.examMult;
  const needGood = Math.ceil(EXAM_COUNT * 0.6);
  const examSubjects = new Set(exams.map((e) => e.subjectId).filter(Boolean) as string[]);
  const entries: Entry[] = [];
  for (const s of subjects) {
    s.sem.forEach((pts, idx) => {
      if (pts === null || s.skip?.[idx] || s.terms?.[idx] === false) return;
      entries.push({
        key: `${s.id}:${idx}`, sid: s.id, idx, pts,
        w: s.lk ? 2 : 1,
        must: s.lk || s.core || examSubjects.has(s.id),
        lk: s.lk,
      });
    });
  }
  // Es wird nichts automatisch gestrichen: alle nicht gestrichenen Kurse zählen.
  // Sind es mehr als cfg.slots, rechnet Block I mit dem Durchschnitt hochskaliert; der Nutzer streicht selbst.
  const counted = new Set<string>(entries.map((e) => e.key));
  const wCount = entries.reduce((a, e) => a + e.w, 0);
  const cEntries = entries.filter((e) => counted.has(e.key));
  const wSum = cEntries.reduce((a, e) => a + e.w * e.pts, 0);
  const block1Max = cfg.slots * 15;
  const block1 = wCount > 0 ? Math.round((wSum / wCount) * cfg.slots) : 0;
  const block1Complete = wCount >= cfg.slots;

  const filled = exams.filter((e) => e.points !== null);
  const sumExam = filled.reduce((a, e) => a + (e.points as number), 0);
  const block2Max = EXAM_COUNT * 15 * EXAM_MULT;
  const block2 = filled.length ? Math.round((sumExam / filled.length) * EXAM_COUNT * EXAM_MULT) : 0;
  const block2Complete = filled.length === EXAM_COUNT;

  const hasData = wCount > 0 || filled.length > 0;
  const total = block1 + block2;
  const complete = block1Complete && block2Complete;

  // Hochrechnung: fehlende Prüfungen mit Schnitt der bisherigen, ohne Daten mit Block-I-Schnitt
  let projTotal = total;
  if (wCount > 0 && filled.length === 0) projTotal = block1 + Math.round((block1 / cfg.slots) * EXAM_COUNT * EXAM_MULT);
  if (wCount === 0 && filled.length > 0) projTotal = block2 + Math.round((block2 / (EXAM_COUNT * EXAM_MULT)) * cfg.slots);
  const grade = hasData ? gradeFromPoints(Math.max(300, projTotal)) : null;

  const lkLow = cEntries.filter((e) => e.lk && e.pts < 5).length;
  const gkLow = cEntries.filter((e) => !e.lk && e.pts < 5).length;
  const examGood = filled.filter((e) => (e.points as number) >= 5).length;
  const checks: Check[] = [
    {
      label: 'Block I mind. 200 Punkte',
      detail: `${block1} Punkte${block1Complete ? '' : ' (Hochrechnung)'}`,
      state: block1 >= 200 ? (block1Complete ? 'ok' : 'open') : wCount === 0 ? 'open' : 'fail',
    },
    {
      label: 'Max. 3 LK-Kurse unter 5 Punkte',
      detail: `${lkLow} von max. 3`,
      state: lkLow > 3 ? 'fail' : block1Complete ? 'ok' : 'open',
    },
    {
      label: 'Max. 7 GK-Kurse unter 5 Punkte',
      detail: `${gkLow} von max. 7`,
      state: gkLow > 7 ? 'fail' : block1Complete ? 'ok' : 'open',
    },
    {
      label: 'Block II mind. 100 Punkte',
      detail: filled.length ? `${block2} Punkte${block2Complete ? '' : ' (Hochrechnung)'}` : 'noch keine Prüfung',
      state: !filled.length ? 'open' : block2 >= 100 ? (block2Complete ? 'ok' : 'open') : 'fail',
    },
    {
      label: `Mind. ${needGood} Prüfungen mit ≥ 5 Punkten`,
      detail: `${examGood} von ${filled.length} geschrieben`,
      state: examGood >= needGood ? 'ok' : EXAM_COUNT - (filled.length - examGood) < needGood ? 'fail' : 'open',
    },
  ];
  const status = checks.some((c) => c.state === 'fail') ? 'fail' : complete && checks.every((c) => c.state === 'ok') ? 'ok' : 'open';

  return { entries, counted, block1, block1Max, block1Complete, filledCourses: wCount, examsFilled: filled.length, block2, block2Max, block2Complete, total, projTotal, grade, hasData, checks, status };
}
