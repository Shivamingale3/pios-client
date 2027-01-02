import { type ReactNode } from 'react';

import { type Amount } from './readings';
import { type Situation } from './situation';

export interface SuudoBubbleProps {
  situation: Situation;
  onHelp: () => void;
  /** Opens the page of one of several problems. */
  onIssue: (series: string) => void;
}

export interface ReadingTileProps {
  name: string;
  /** Null while nothing is known yet: only the name is there. */
  content: TileContent | null;
  color: string;
  /** Small phones have the drawing beside the words. */
  compact: boolean;
  onPress?: () => void;
}

export interface TileContent {
  /** Null when the part is missing. */
  amount: Amount | null;
  /** After the name, for example how much is free. */
  more: string | null;
  alarm: boolean;
  draw: (color: string, behind: string) => ReactNode;
}

/** A tile before it's laid out. */
export interface TileItem {
  series: string;
  name: string;
  color: string;
  content: TileContent | null;
}

export interface ReadingTilesProps {
  compact: boolean;
  /** They're from before the connection broke. */
  old: boolean;
  onOpen: (series: string) => void;
}
