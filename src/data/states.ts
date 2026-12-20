export type StateCfg = {
  id: string;
  name: string;
  abbr: string;
  /** Anzahl der Kurse (gewichtet), die in Block I zählen */
  slots: number;
  /** Anzahl doppelt gewichteter Fächer (Leistungskurse o.ä.) */
  lkCount: number;
  lkTerm: string;
  hue: [string, string];
  note: string;
  /** Prüfungen mit Art (Anzahl = Länge) */
  exams: string[];
  /** Faktor je Prüfung in Block II */
  examMult: number;
};

const base = { slots: 40, lkCount: 2 };

type Raw = Omit<StateCfg, 'exams' | 'examMult'>;
const RAW: Raw[] = [
  { id: 'bw', name: 'Baden-Württemberg', abbr: 'BW', ...base, lkCount: 4, lkTerm: 'Kernfach', hue: ['#F59E0B', '#EF4444'], note: 'Die vierstündigen Kernfächer zählen doppelt in die Qualifikation.' },
  { id: 'by', name: 'Bayern', abbr: 'BY', ...base, lkTerm: 'Abiturfach (doppelt)', hue: ['#38BDF8', '#2563EB'], note: 'Bayern wertet ausgewählte Abiturfächer doppelt. 40 Halbjahresleistungen zählen.' },
  { id: 'be', name: 'Berlin', abbr: 'BE', ...base, lkTerm: 'Leistungskurs', hue: ['#F43F5E', '#BE123C'], note: 'Klassisches KMK-Modell: 2 Leistungskurse, 40 Kurse, 5 Prüfungen.' },
  { id: 'bb', name: 'Brandenburg', abbr: 'BB', ...base, lkTerm: 'Leistungskurs', hue: ['#EF4444', '#B91C1C'], note: 'Klassisches KMK-Modell: 2 Leistungskurse, 40 Kurse, 5 Prüfungen.' },
  { id: 'hb', name: 'Bremen', abbr: 'HB', ...base, lkTerm: 'Leistungskurs', hue: ['#F87171', '#DC2626'], note: 'Klassisches KMK-Modell: 2 Leistungskurse, 40 Kurse, 5 Prüfungen.' },
  { id: 'hh', name: 'Hamburg', abbr: 'HH', ...base, lkTerm: 'Profilfach', hue: ['#22D3EE', '#0E7490'], note: 'Profilfach und Kernfächer sind verpflichtend, 40 Kurse zählen.' },
  { id: 'he', name: 'Hessen', abbr: 'HE', ...base, lkTerm: 'Leistungskurs', hue: ['#A78BFA', '#6D28D9'], note: 'Klassisches KMK-Modell: 2 Leistungskurse, 40 Kurse, 5 Prüfungen.' },
  { id: 'mv', name: 'Mecklenburg-Vorpommern', abbr: 'MV', ...base, lkTerm: 'Leistungskurs', hue: ['#34D399', '#047857'], note: 'Klassisches KMK-Modell: 2 Leistungskurse, 40 Kurse, 5 Prüfungen.' },
  { id: 'ni', name: 'Niedersachsen', abbr: 'NI', ...base, lkTerm: 'Fach auf erhöhtem Niveau', hue: ['#FB923C', '#C2410C'], note: 'Zwei Prüfungsfächer auf erhöhtem Niveau (eA) zählen doppelt.' },
  { id: 'nw', name: 'Nordrhein-Westfalen', abbr: 'NW', ...base, lkTerm: 'Leistungskurs', hue: ['#818CF8', '#4338CA'], note: 'LK 1 und 2 sind Prüfungsfächer, 3. und 4. Fach sind GK-Prüfungen.' },
  { id: 'rp', name: 'Rheinland-Pfalz', abbr: 'RP', ...base, lkTerm: 'Leistungsfach', hue: ['#E879F9', '#A21CAF'], note: 'Klassisches KMK-Modell: 2 Leistungsfächer, 40 Kurse, 5 Prüfungen.' },
  { id: 'sl', name: 'Saarland', abbr: 'SL', ...base, lkTerm: 'Leistungsfach', hue: ['#60A5FA', '#1D4ED8'], note: 'Klassisches KMK-Modell: 2 Leistungsfächer, 40 Kurse, 5 Prüfungen.' },
  { id: 'sn', name: 'Sachsen', abbr: 'SN', ...base, lkTerm: 'Leistungskurs', hue: ['#2DD4BF', '#0F766E'], note: 'Klassisches KMK-Modell: 2 Leistungskurse, 40 Kurse, 5 Prüfungen.' },
  { id: 'st', name: 'Sachsen-Anhalt', abbr: 'ST', ...base, lkTerm: 'Leistungskurs', hue: ['#FACC15', '#CA8A04'], note: 'Klassisches KMK-Modell: 2 Leistungskurse, 40 Kurse, 5 Prüfungen.' },
  { id: 'sh', name: 'Schleswig-Holstein', abbr: 'SH', ...base, lkTerm: 'Profilfach', hue: ['#38BDF8', '#0369A1'], note: 'Zwei Profilfächer (Profil gebend) zählen doppelt.' },
  { id: 'th', name: 'Thüringen', abbr: 'TH', ...base, lkTerm: 'Leistungsfach', hue: ['#4ADE80', '#15803D'], note: 'Klassisches KMK-Modell: 2 Leistungsfächer, 40 Kurse, 5 Prüfungen.' },
];

const DEFAULT_EXAMS = ['schriftlich', 'schriftlich', 'schriftlich', 'schriftlich oder mündlich', 'mündlich'];
const OVERRIDES: Record<string, { exams: string[]; examMult: number; note?: string }> = {
  nw: { exams: ['schriftlich (LK 1)', 'schriftlich (LK 2)', 'schriftlich (3. Fach)', 'mündlich (4. Fach)'], examMult: 5, note: '4 Abiturfächer: 3 schriftlich, 1 mündlich. Jede Prüfung zählt ×5, LK 1 und 2 sind Pflicht.' },
  by: { exams: ['schriftlich', 'schriftlich', 'schriftlich', 'mündlich', 'Kolloquium / Präsentation'], examMult: 4 },
  hh: { exams: ['schriftlich (Profilfach)', 'schriftlich', 'schriftlich', 'schriftlich', 'mündlich / Präsentation'], examMult: 4 },
  bw: { exams: ['schriftlich', 'schriftlich', 'schriftlich', 'schriftlich', 'mündlich / Präsentation'], examMult: 4 },
};
export const STATES: StateCfg[] = RAW.map((s) => {
  const o = OVERRIDES[s.id];
  return { ...s, note: o?.note ?? s.note, exams: o?.exams ?? DEFAULT_EXAMS, examMult: o?.examMult ?? 4 };
});

export const getState = (id: string | null) => STATES.find((s) => s.id === id) ?? null;
