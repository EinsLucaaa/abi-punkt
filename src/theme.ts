export const C = {
  bg: '#F2F3F7',
  ink: '#111114',
  muted: '#5E6070',
  accent: '#A3B8F8',
  accentDeep: '#8FA5EE',
  yellow: '#F9E7A8',
  mint: '#CDE5DC',
  lav: '#DCD3F5',
  pink: '#F8CFE0',
  sky: '#CFDCFC',
  skyBg: '#DCE5FD',
  white: '#FFFFFF',
  line: '#EEF0F5',
  red: '#F0566B',
  green: '#2E9E6F',
};
const AUTO = [C.yellow, C.pink, C.lav, C.mint, C.sky];
export const PALETTE = [C.yellow, C.mint, C.lav, C.accent, C.pink];
export const pastelFor = (name: string) => AUTO[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % AUTO.length];
export const shadow = { shadowColor: '#283270', shadowOpacity: 0.16, shadowRadius: 22, shadowOffset: { width: 0, height: 12 }, elevation: 8 } as const;

export const colorFor = (s: { name: string; color?: string }) => s.color ?? pastelFor(s.name);
