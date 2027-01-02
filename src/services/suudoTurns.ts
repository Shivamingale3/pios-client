import { type PlayerName, type Players } from '@/types/suudo';

const AFTER: Players<PlayerName | null> = { start: 'roundA', roundA: 'roundB', roundB: 'roundA', end: null };

/** Half a picture at 30 a second: a picture's time never falls exactly on the end of a part. */
const EARLY_MS = 17;

/** Which player has to take over now, or null while the one that plays can go on. */
export function nextPlayer(playing: PlayerName, time: number, length: number, finishing: boolean): PlayerName | null {
  'worklet';
  if (finishing && playing !== 'end') return 'end';
  return time >= length - EARLY_MS ? AFTER[playing] : null;
}
