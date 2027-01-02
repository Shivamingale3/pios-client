import { acts } from './suudo/acts';
import { letGoes } from './suudoTurns';
import { type ActName, type SuudoBox, type SuudoClip } from '@/types/suudo';

/** After it woke up, it stands up, and then does what the moment asks for. */
const FOLLOWS: Partial<Record<ActName, ActName>> = { waking: 'rising' };
const isIntro = (act: ActName) => act === 'waking' || act === 'rising';

export const clipOf = (act: ActName): SuudoClip => acts[act];

/** An action that ends by itself, once what it waited for is there. */
const canEnd = (act: ActName): boolean => clipOf(act).parts.at(-1)?.repeats === false;

/** It plays to its end now: then it has to say so before anything else can follow. */
export const isEnding = ({ act, done }: Playing): boolean => isIntro(act) || (canEnd(act) && done > 0);

/** What is on the stage now. `done`: how many of its repeating parts are over. */
export interface Playing {
  act: ActName;
  done: number;
}

const startOf = (act: ActName, notes: number): Playing => ({ act, done: act === 'many' ? Math.min(notes, letGoes(clipOf(act).parts) + 1) - 1 : 0 });

export const firstAct = (wanted: ActName, notes: number, wakes: boolean): Playing => startOf(wakes ? 'waking' : wanted, notes);

/** What to do when another act is wanted: the same one that ends first, another one, or null to go on. */
export function afterWish(playing: Playing, wanted: ActName, notes: number): Playing | null {
  if (isIntro(playing.act)) return null;
  if (playing.act !== wanted) {
    if (!canEnd(playing.act)) return startOf(wanted, notes);
    const done = letGoes(clipOf(playing.act).parts) || 1;
    return playing.done === done ? null : { act: playing.act, done };
  }
  const next = startOf(wanted, notes);
  // Asked to end and wanted again: it ends, and then starts from the beginning
  return canEnd(wanted) || next.done === playing.done ? null : next;
}

export const afterEnd = (ended: ActName, wanted: ActName, notes: number): Playing => startOf(FOLLOWS[ended] ?? wanted, notes);

/** Another picture in the same place has to start from the beginning. More notes are only added. */
export const startsAgain = (before: Playing, next: Playing): boolean => before.act !== next.act || next.done < before.done;

/** How tall it stands in its place, and how far an action may stick out of it. */
const TALL = 0.84;
const WIDER = 1.15;
const HIGHER = 1.1;
/** Where the ground is, from the lower edge. */
const GROUND = 0.08;

/** Equally big in every action, as long as the action has room. */
export function fitIn(clip: SuudoClip, box: SuudoBox): { scale: number; bottom: number } {
  const scale = Math.min((box.height * TALL) / clip.tall, (box.width * WIDER) / clip.width, (box.height * HIGHER) / clip.height);
  const ground = clip.parts.at(-1)?.shadow.to.y ?? clip.height;
  return { scale, bottom: box.height * GROUND - (clip.height - ground) * scale };
}

/** Its place on Home. The one on the lock screen has the same shape, so it can fly from one to the other. */
export function homeBox(width: number, height: number): SuudoBox {
  return { width: width * 0.46, height: Math.max(width * 0.36, height * 0.215) };
}

/** When an action that ends is surely over, also if its video never started. */
export const longestEnd = (act: ActName): number => clipOf(act).parts.reduce((sum, { length }) => sum + length, 1500);
