import { type ReactNode } from 'react';
import { type LucideIcon } from 'lucide-react-native';

import { type GraphPoint } from './readings';
import { type ReadingInfo } from '@/services/readingInfo';
import { type ActName } from './suudo';

export interface HistoryCardProps {
  series: string;
  info: ReadingInfo;
  /** The Pi can't be reached: the last known values. */
  old: boolean;
}

export interface HistoryGraphProps {
  points: readonly GraphPoint[];
  top: number;
  limit: number | null;
  color: string;
  /** What a screen reader says about it. */
  label: string;
  /** The point under the finger, or null when it's lifted. */
  onPick: (point: GraphPoint | null) => void;
}

/** Suudo beside a few words, where something can't be shown. */
export interface IncidentProps {
  act: ActName;
  children: ReactNode;
}

export interface FactProps {
  icon: LucideIcon;
  value: string;
  name: string;
}

export interface RouteStopProps {
  name: string;
  note: string;
}
