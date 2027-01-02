import * as home from './home';
import { asleep, rise } from './lock';
import { type SuudoClip } from '@/types/suudo';

/** Only the given parts of an action. */
const only = (clip: SuudoClip, first: number, last: number): SuudoClip => ({ ...clip, parts: clip.parts.slice(first, last) });

/** Everything that Suudo does in the app, by name. */
export const acts = {
  ...home,
  asleep,
  /** From lying on its pillow until it sits, exactly as it flies in from the lock screen. */
  waking: only(asleep, 1, 2),
  /** From sitting until it stands. */
  rising: only(rise, 0, 1),
} satisfies Record<string, SuudoClip>;
