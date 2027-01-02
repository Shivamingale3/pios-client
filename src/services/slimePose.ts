import { type SlimeMood, type SlimePose } from '@/types/slime';

/** The drawing is 300 units wide and high. Its lower edge is what the slime peeks over. */
export const SLIME_UNITS = 300;
/** In the header the edge is a little higher, so it's never seen whole. */
export const HEADER_CUT = 270;
export const RISE_SECONDS = 0.61;
export const WRONG_SECONDS = 1.32;

/** The slime on the phone's own opening screen (`assets/splash.png`), in points: how wide the drawing
 * is, and how far its lower edge is below the middle of the screen. */
export const SPLASH = { size: 128, belowMiddle: 47.36 } as const;

const ASLEEP_Y = 226;
const RISES = 148;
const EYES_APART = 43;
const BLINK_EVERY = 4.1;
const GLANCE_SECONDS = 0.32;
/** Long after it woke: it stands still and looks ahead. */
const SETTLED = 3;

export function clamp(value: number, low = 0, high = 1): number {
  'worklet';
  return Math.min(high, Math.max(low, value));
}

function ease(value: number): number {
  'worklet';
  const part = clamp(value);
  return part * part * (3 - 2 * part);
}

/** How wide it is in a space of this size: the whole width, unless it would reach over the top. */
export function slimeSize(width: number, height: number): number {
  'worklet';
  return Math.min(width, height * 1.3);
}

/** The logo in the header: 24 to 28 points wide. */
export function headerSize(unit: number): number {
  'worklet';
  return Math.min(28, Math.max(24, unit * 7));
}

/** Where the slime and its eyes are at one moment (drawing a in the main repo, decision 72). */
export function slimePose(mood: SlimeMood): SlimePose {
  'worklet';
  const { time, wrong, digit, peek, lookX, lookY, landed } = mood;
  const wake = wrong > 0 ? SETTLED : mood.wake;
  const rise = ease(wake / RISE_SECONDS);
  const shake = Math.sin(wrong * 28) * clamp(1 - wrong * 1.5);
  const duck = ease((wrong - 0.45) * 2.4);
  const narrow = ease(wrong * 9);
  const glance = ease((wake - 1.18) * 6) - 1.7 * ease((wake - 1.84) * 6) + 0.7 * ease((wake - 2.56) * 4);
  const blink = ease(Math.abs(((wake + 1.1) % BLINK_EVERY) - 2) * 10);
  const down = digit < GLANCE_SECONDS ? Math.sin((Math.PI * digit) / GLANCE_SECONDS) : 0;

  const eye = (side: -1 | 1) => {
    'worklet';
    const awake = ease((wake - 0.42 - side * 0.105) * 5) * blink;
    const open = Math.max(side < 0 ? peek : 0, awake) * (1 - narrow);
    return {
      x: side * EYES_APART + 24 * lookX + 15 * glance,
      y: 39 + 65 * rise + 26 * lookY + 16 * down,
      width: 2 * (10 + 4 * Math.max(landed, narrow)),
      height: 2 * (4 + open * (19 + 7 * landed)),
    };
  };
  return {
    x: 18 * lookX + 22 * shake,
    y:
      ASLEEP_Y -
      RISES * rise +
      4 * Math.sin(time * 2) -
      9 * Math.sin(Math.PI * rise) +
      RISES * duck -
      42 * peek * (1 - rise) +
      (SLIME_UNITS - HEADER_CUT) * landed,
    turn: ((0.08 * lookX + 0.045 * shake) * 180) / Math.PI,
    left: eye(-1),
    right: eye(1),
  };
}

const STILL: SlimeMood = { time: 0, wake: 0, wrong: 0, digit: 1, peek: 0, lookX: 0, lookY: 0, landed: 0 };
export const ASLEEP = slimePose(STILL);

/** In the header. `lids` is 1 with its eyes open and 0 in the middle of a blink. */
export function headerPose(lids: number): SlimePose {
  'worklet';
  const height = 8 + 52 * lids;
  return {
    x: 0,
    y: ASLEEP_Y - RISES,
    turn: 0,
    left: { x: -EYES_APART, y: 104, width: 28, height },
    right: { x: EYES_APART, y: 104, width: 28, height },
  };
}
