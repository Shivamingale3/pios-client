import { type ReactNode } from 'react';

export interface PebbleColors {
  top: string;
  side: string;
  front: string;
  frame: string;
}

export interface PebbleCaseProps {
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

export interface PebbleProps {
  face: PebbleFace;
}

export interface PebbleFaceTextProps {
  face: PebbleFace;
}
