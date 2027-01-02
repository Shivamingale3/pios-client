import { type ReactNode } from 'react';
import { type SharedValue } from 'react-native-reanimated';

export interface PebbleColors {
  top: string;
  side: string;
  front: string;
  frame: string;
}

export interface PebbleCaseProps {
  look: 'awake' | 'asleep';
  /** The light around its button. */
  lit: boolean;
  /** What is on its screen. */
  children?: ReactNode;
}

/** What the drawn Pi's screen says. `seen` is when it last answered, as "14:32". */
export interface PebbleFace {
  kind: 'connected' | 'connecting' | 'unreachable';
  seen: string | null;
}

/** Without a face it's awake, but its screen says nothing yet. */
export interface PebbleProps {
  face: PebbleFace | null;
}

export interface PebbleFaceTextProps {
  face: PebbleFace;
}

export interface SleepingPebbleProps {
  /** PIN digits entered: each lights a block on its screen. */
  filled: number;
  /** 0 to 1: how brightly its button glows while the phone checks a face or fingerprint. */
  glow: SharedValue<number>;
}
