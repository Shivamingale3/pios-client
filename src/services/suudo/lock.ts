import asleepRound from '../../../assets/suudo/asleep-round.mp4';
import asleepEnd from '../../../assets/suudo/asleep-end.mp4';
import riseStart from '../../../assets/suudo/rise-start.mp4';
import riseRound from '../../../assets/suudo/rise-round.mp4';
import asleepStill from '../../../assets/suudo/asleep.webp';
import riseStill from '../../../assets/suudo/rise.webp';
import { type SuudoClip } from '@/types/suudo';

// Written by the program that makes the videos. Don't change it by hand.

export const asleep: SuudoClip = { width: 416, height: 336, tall: 328, still: asleepStill, parts: [
  { source: asleepRound, length: 4400, repeats: true, shadow: { from: { x: 228, y: 273, halfWidth: 180, halfHeight: 24 }, to: { x: 228, y: 273, halfWidth: 180, halfHeight: 24 } } },
  { source: asleepEnd, length: 1900, repeats: false, shadow: { from: { x: 228, y: 273, halfWidth: 180, halfHeight: 24 }, to: { x: 228, y: 297, halfWidth: 180, halfHeight: 24 } } },
] };

export const rise: SuudoClip = { width: 432, height: 416, tall: 347, still: riseStill, parts: [
  { source: riseStart, length: 2300, repeats: false, shadow: { from: { x: 215, y: 349, halfWidth: 166, halfHeight: 23 }, to: { x: 215, y: 337, halfWidth: 90, halfHeight: 14 } } },
  { source: riseRound, length: 3300, repeats: true, shadow: { from: { x: 215, y: 337, halfWidth: 90, halfHeight: 14 }, to: { x: 215, y: 337, halfWidth: 90, halfHeight: 14 } } },
] };
