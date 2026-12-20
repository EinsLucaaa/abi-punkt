export type Klausur = { id: string; sid: string; kind: number; date: string; period: string; rem: boolean[] };

export const KINDS = ['Klausur', 'Test', 'Mündlich', 'Abi'];
export const KIND_LONG = ['Klausur', 'Test', 'Mündliche Prüfung', 'Abiprüfung'];
export const PERIODS = ['1.–2. Std.', '3.–4. Std.', '5.–6. Std.', '2.–4. Std.', '1.–3. Std.'];
export const REM = [
  { label: '1 Woche', days: 7, when: 'in einer Woche' },
  { label: '3 Tage', days: 3, when: 'in 3 Tagen' },
  { label: '1 Tag', days: 1, when: 'morgen' },
  { label: 'Am Tag', days: 0, when: 'heute' },
];
export const WD = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
export const MON = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];

export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const parse = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
export const daysUntil = (s: string) => Math.round((parse(s).getTime() - today().getTime()) / 86400000);
export const dateLabel = (s: string) => { const d = parse(s); return `${WD[d.getDay()]}, ${d.getDate()}. ${MON[d.getMonth()]}`; };
export const addDays = (d: Date, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
export const mondayOf = (d: Date) => addDays(d, -((d.getDay() + 6) % 7));
