import { type z } from 'zod';

import { type historySchema, type readingsSchema } from '@/services/schemas';

export type Readings = z.infer<typeof readingsSchema>;
export type SensorReading = Readings['sensors'][number];
export type DiskReading = Readings['disks'][number];
export type Trouble = Readings['troubles'][number];
export type History = z.infer<typeof historySchema>;

/** One graph as the phone has it. */
export interface KnownHistory {
  /** The last one that came. Null before the first. */
  history: History | null;
  failed: boolean;
}

/** By series. */
export type Histories = Readonly<Record<string, KnownHistory | undefined>>;

/** A number with its unit apart, because they are written in different sizes. */
export interface Amount {
  value: string;
  unit: string;
}

/** What a reading is about, for its drawing and colour. */
export type ReadingKind = 'cpu' | 'temperature' | 'memory' | 'network' | 'storage';

export interface GraphPoint {
  /** Milliseconds, as in Date. */
  time: number;
  /** Null when the Pi was off during a part of it. */
  value: number | null;
}

export interface Graph {
  points: GraphPoint[];
  /** Full hours that it shows. */
  hours: number;
  /** Less than a day is known. */
  first: boolean;
  lowest: number;
  average: number;
  highest: number;
}
