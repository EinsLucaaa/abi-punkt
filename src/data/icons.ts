import type { Subject } from '../logic/calc';

export const ICONS = [
  'book-open-variant', 'calculator-variant', 'translate', 'castle', 'bank', 'dna', 'atom', 'flask',
  'basketball', 'palette', 'church', 'laptop', 'earth', 'music-note', 'chart-line', 'brain',
  'head-lightbulb-outline', 'script-text', 'drama-masks', 'camera', 'scale-balance', 'heart-pulse',
  'leaf', 'rocket-launch', 'hammer-wrench', 'microscope', 'pencil-ruler', 'food-apple', 'tree', 'bike',
  'gamepad-variant', 'robot-outline',
] as const;
export type IconName = string;

const BY_NAME: Record<string, string> = {
  Deutsch: 'book-open-variant', Mathematik: 'calculator-variant', Mathe: 'calculator-variant', Englisch: 'translate',
  Geschichte: 'castle', 'Politik / Sozialkunde': 'bank', Biologie: 'dna', Physik: 'atom', Chemie: 'flask',
  Sport: 'basketball', Kunst: 'palette', 'Religion / Ethik': 'church', Informatik: 'laptop', Geographie: 'earth',
  Musik: 'music-note', Wirtschaft: 'chart-line', Philosophie: 'head-lightbulb-outline', Psychologie: 'brain',
  Französisch: 'translate', Spanisch: 'translate', Latein: 'script-text',
};

export const SUGGEST = ['Französisch', 'Latein', 'Spanisch', 'Chemie', 'Informatik', 'Geographie', 'Musik', 'Wirtschaft', 'Philosophie', 'Psychologie'];
export const iconByName = (name: string) => BY_NAME[name] ?? 'book-open-variant';
export const iconFor = (s: Pick<Subject, 'name' | 'icon'>) => s.icon ?? iconByName(s.name);
