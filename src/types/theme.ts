import { type ReadingKind } from './readings';

/** Colour of the block at the top of a screen. */
export type Tint = 'mint' | 'blue' | 'good' | 'bad' | 'busy' | 'unknown' | 'warm' | 'violet';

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
  /** Thin lines between things. */
  line: string;
  /** The mark of a limit on a small drawing, and the line of it in a graph. */
  mark: string;
  limit: string;
  /** Each reading has its own colour. */
  reading: Record<ReadingKind, string>;
  /** The disks on the coloured block of their page: the used part, and the disk itself. */
  storagePage: string;
  storageBase: string;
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
  text: { small: number; body: number; page: number; title: number; headline: number; brand: number; digit: number };
}
