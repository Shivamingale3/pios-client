import { type ActName } from './suudo';
import { type Tint } from './theme';

/** The button in Suudo's bubble. */
export type Help =
  | { kind: 'retry'; label: string }
  /** The phone has to be connected again. */
  | { kind: 'scan'; label: string }
  /** Opens the page of a reading. */
  | { kind: 'show'; label: string; series: string };

/** What Suudo does and says. */
export interface Situation {
  act: ActName;
  tint: Tint;
  title: string;
  text: string;
  help: Help | null;
  /** Several problems at once, the worst first. They take the place of the words. */
  issues: readonly { series: string; label: string }[];
}
