import { type PartTurn, type SuudoShadow, type Turn } from '@/types/suudo';

/** Half a picture at 30 a second: a picture's time never falls exactly on the end of a part. */
const EARLY_MS = 17;

/** How many parts are open at a time: the one that plays, and two more, because a repeat can be over already. */
const OPEN_PARTS = 3;

export function playerKey({ part, second }: Turn): number {
  'worklet';
  return part * 2 + (second ? 1 : 0);
}

/** The players that have to be open while a part plays. */
export function playersFor(parts: readonly PartTurn[], playing: number): Turn[] {
  return parts.slice(playing, playing + OPEN_PARTS).flatMap(({ repeats }, index) => {
    const part = playing + index;
    return repeats ? [{ part, second: false }, { part, second: true }] : [{ part, second: false }];
  });
}

/** Whether what a repeating part waits for is there. `done`: how many of the repeating parts are over. */
function isOver(parts: readonly PartTurn[], part: number, done: number): boolean {
  'worklet';
  let before = 0;
  for (let index = 0; index < part; index += 1) if (parts[index]?.repeats) before += 1;
  return Boolean(parts[part]?.repeats) && done > before;
}

/** Whose turn it is now, or null while the one that plays can go on. */
export function nextTurn(parts: readonly PartTurn[], playing: Turn, time: number, done: number): Turn | null {
  'worklet';
  const { part, second } = playing;
  const current = parts[part];
  if (!current) return null;
  const last = parts.length - 1;
  let after = part + 1;
  while (after < last && isOver(parts, after, done)) after += 1;

  // Let go of: straight on. So is the start, when its repeat isn't needed any more
  const hurries = isOver(parts, part, done) || (part === 0 && after > 1);
  const atEnd = time >= current.length - EARLY_MS;
  if (after <= last && (hurries || (atEnd && !current.repeats))) return { part: after, second: false };
  return atEnd && current.repeats ? { part, second: !second } : null;
}

/** Where the shadow is, `share` (0 to 1) of the way from one place to another. */
export function shadowBetween(from: SuudoShadow, to: SuudoShadow, share: number): SuudoShadow {
  'worklet';
  const between = (a: number, b: number) => a + (b - a) * share;
  return {
    x: between(from.x, to.x),
    y: between(from.y, to.y),
    halfWidth: between(from.halfWidth, to.halfWidth),
    halfHeight: between(from.halfHeight, to.halfHeight),
  };
}

/** How many times the app can let go of something in an action. What repeats at its very end just goes on. */
export function letGoes(parts: readonly PartTurn[]): number {
  return parts.slice(0, -1).filter(({ repeats }) => repeats).length;
}
