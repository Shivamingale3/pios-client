/** Colour of the block at the top of a screen. */
export type Tint = 'mint' | 'blue' | 'good' | 'bad' | 'unknown';

export interface Palette {
  background: string;
  card: string;
  raised: string;
  text: string;
  muted: string;
  outline: string;
  good: string;
  bad: string;
  /** Still finding out. */
  busy: string;
  button: string;
  onButton: string;
}

export interface Theme {
  scheme: 'light' | 'dark';
  colors: Palette;
  /** The unit every size is a multiple of: 1% of the width, less on a short screen. */
  unit: number;
  /** Smallest height of anything that can be tapped. */
  tap: number;
  /** Space at the left and right of a screen. */
  edge: number;
  text: { body: number; title: number; headline: number; brand: number; digit: number };
}
