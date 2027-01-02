import { type ReactNode } from 'react';

import { type Amount, type DiskReading, type Readings } from './readings';

/** Colours of a small drawing. They turn red or fade with the tile it's on. */
export interface DrawingProps {
  color: string;
  /** What is behind it. */
  behind: string;
  /** These readings are old: nothing moves. */
  still: boolean;
}

export interface CpuDrawingProps extends DrawingProps {
  cores: readonly number[];
}
export interface ThermometerProps extends DrawingProps {
  celsius: number | null;
  hotAt: number;
}
export interface MemoryDrawingProps extends DrawingProps {
  usedBytes: number;
  totalBytes: number;
}
export type NetworkDrawingProps = DrawingProps;
export interface DiskDrawingProps extends DrawingProps {
  disk: DiskReading;
  /** On the top block it has other greys. */
  base?: string;
}

/** A bar that fills from below. */
export interface FillProps {
  x: number;
  y: number;
  width: number;
  height: number;
  radius?: number;
  /** 0 to 1. */
  share: number;
  color: string;
}

export interface FlowProps {
  path: string;
  color: string;
  /** Slower and lighter, for what is sent. */
  up?: boolean;
  still: boolean;
}

/** The large drawing on the page of a reading, with the number beside it. */
export interface SceneFrameProps {
  amount: Amount;
  text: string;
  /** Size of the drawing in its own units. */
  box: { width: number; height: number };
  color: string;
  soft: string;
  children: ReactNode;
}

export interface SceneProps {
  readings: Readings;
  color: string;
  soft: string;
  behind: string;
  still: boolean;
}
export interface TemperatureSceneProps extends SceneProps {
  series: string;
}

export interface DrawnTextProps {
  x: number;
  y: number;
  size: number;
  color: string;
  /** It begins at `x`, otherwise `x` is its middle. */
  start?: boolean;
  children: string;
}
