// Shared warm palette. Every lamp on the table reads from the same four light
// levels (0 off ... 3 jackpot) so a lit lamp means the same thing everywhere:
// level 0 dark brass, 1 dim ember, 2 bright gold, 3 white-hot jackpot.
export const INK = '#1d120a';
export const PLATE = '#2b1c10';
export const PLATE_LIGHT = '#3a2716';
export const RIVET = '#57402a';
export const BRASS = '#b08d3e';
export const BRASS_LIGHT = '#d9b45c';
export const COPPER = '#c47b4a';
export const EMBER = '#e86a1e';
export const STEAM = '#cfd8dc';
export const CREAM = '#f5e6c8';
export const CREAM_DIM = '#c9b48a';
export const RED = '#c0392b';
export const GREEN = '#7fc24a';

// Light levels: [fill, glow] pairs indexed 0..3.
export const LAMP = [
  ['#4a3419', 'rgba(0,0,0,0)'],
  ['#8a5a1d', 'rgba(232,106,30,0.25)'],
  ['#ffc23d', 'rgba(255,194,61,0.45)'],
  ['#fff6d8', 'rgba(255,246,216,0.8)'],
];

export function lampFill(level) {
  return LAMP[Math.max(0, Math.min(3, level | 0))][0];
}
export function lampGlow(level) {
  return LAMP[Math.max(0, Math.min(3, level | 0))][1];
}
