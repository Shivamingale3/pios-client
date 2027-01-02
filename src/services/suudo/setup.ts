import meetStart from '../../../assets/suudo/meet-start.mp4';
import meetRound from '../../../assets/suudo/meet-round.mp4';
import meetEnd from '../../../assets/suudo/meet-end.mp4';
import bowStart from '../../../assets/suudo/bow-start.mp4';
import bowRound from '../../../assets/suudo/bow-round.mp4';
import { type SuudoClip } from '@/types/suudo';

// Written by the program that makes the videos. Don't change it by hand.

export const meet: SuudoClip = { width: 240, height: 368, tall: 347, parts: [
  { source: meetStart, length: 1100, repeats: false, shadow: { from: { x: 119, y: 333, halfWidth: 90, halfHeight: 14 }, to: { x: 119, y: 333, halfWidth: 90, halfHeight: 14 } } },
  { source: meetRound, length: 4400, repeats: true, shadow: { from: { x: 119, y: 333, halfWidth: 90, halfHeight: 14 }, to: { x: 119, y: 333, halfWidth: 90, halfHeight: 14 } } },
  { source: meetEnd, length: 1300, repeats: false, shadow: { from: { x: 119, y: 333, halfWidth: 90, halfHeight: 14 }, to: { x: 119, y: 337, halfWidth: 90, halfHeight: 14 } } },
] };

export const bow: SuudoClip = { width: 432, height: 352, tall: 319, parts: [
  { source: bowStart, length: 3900, repeats: false, shadow: { from: { x: 216, y: 305, halfWidth: 84, halfHeight: 14 }, to: { x: 216, y: 305, halfWidth: 84, halfHeight: 14 } } },
  { source: bowRound, length: 3300, repeats: true, shadow: { from: { x: 216, y: 305, halfWidth: 84, halfHeight: 14 }, to: { x: 216, y: 305, halfWidth: 84, halfHeight: 14 } } },
] };
