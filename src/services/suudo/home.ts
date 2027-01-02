import goodStart from '../../../assets/suudo/good-start.mp4';
import goodRound from '../../../assets/suudo/good-round.mp4';
import checkStart from '../../../assets/suudo/check-start.mp4';
import checkRound from '../../../assets/suudo/check-round.mp4';
import checkEnd from '../../../assets/suudo/check-end.mp4';
import noNetStart from '../../../assets/suudo/no-net-start.mp4';
import noNetRound from '../../../assets/suudo/no-net-round.mp4';
import linkStart from '../../../assets/suudo/link-start.mp4';
import linkRound from '../../../assets/suudo/link-round.mp4';
import linkEnd from '../../../assets/suudo/link-end.mp4';
import offlineStart from '../../../assets/suudo/offline-start.mp4';
import offlineRound from '../../../assets/suudo/offline-round.mp4';
import noAnswerStart from '../../../assets/suudo/no-answer-start.mp4';
import noAnswerRound from '../../../assets/suudo/no-answer-round.mp4';
import noAnswerEnd from '../../../assets/suudo/no-answer-end.mp4';
import { type SuudoClip } from '@/types/suudo';

// Written by the program that makes the videos. Don't change it by hand.

export const good: SuudoClip = { width: 304, height: 368, tall: 347, parts: [
  { source: goodStart, length: 2500, repeats: false, shadow: { from: { x: 151, y: 337, halfWidth: 88, halfHeight: 14 }, to: { x: 151, y: 337, halfWidth: 88, halfHeight: 14 } } },
  { source: goodRound, length: 4400, repeats: true, shadow: { from: { x: 151, y: 337, halfWidth: 88, halfHeight: 14 }, to: { x: 151, y: 337, halfWidth: 88, halfHeight: 14 } } },
] };

export const check: SuudoClip = { width: 320, height: 368, tall: 347, parts: [
  { source: checkStart, length: 1000, repeats: false, shadow: { from: { x: 159, y: 337, halfWidth: 88, halfHeight: 14 }, to: { x: 159, y: 337, halfWidth: 88, halfHeight: 14 } } },
  { source: checkRound, length: 4400, repeats: true, shadow: { from: { x: 159, y: 337, halfWidth: 88, halfHeight: 14 }, to: { x: 159, y: 337, halfWidth: 88, halfHeight: 14 } } },
  { source: checkEnd, length: 1300, repeats: false, shadow: { from: { x: 159, y: 337, halfWidth: 88, halfHeight: 14 }, to: { x: 159, y: 337, halfWidth: 88, halfHeight: 14 } } },
] };

export const noNet: SuudoClip = { width: 384, height: 400, tall: 272, parts: [
  { source: noNetStart, length: 1800, repeats: false, shadow: { from: { x: 192, y: 373, halfWidth: 72, halfHeight: 14 }, to: { x: 206, y: 349, halfWidth: 86, halfHeight: 14 } } },
  { source: noNetRound, length: 4400, repeats: true, shadow: { from: { x: 206, y: 349, halfWidth: 86, halfHeight: 14 }, to: { x: 206, y: 349, halfWidth: 86, halfHeight: 14 } } },
] };

export const link: SuudoClip = { width: 432, height: 352, tall: 319, parts: [
  { source: linkStart, length: 1100, repeats: false, shadow: { from: { x: 215, y: 309, halfWidth: 208, halfHeight: 24 }, to: { x: 215, y: 309, halfWidth: 208, halfHeight: 24 } } },
  { source: linkRound, length: 4400, repeats: true, shadow: { from: { x: 215, y: 309, halfWidth: 208, halfHeight: 24 }, to: { x: 215, y: 309, halfWidth: 208, halfHeight: 24 } } },
  { source: linkEnd, length: 1700, repeats: false, shadow: { from: { x: 215, y: 309, halfWidth: 208, halfHeight: 24 }, to: { x: 215, y: 309, halfWidth: 208, halfHeight: 24 } } },
] };

export const offline: SuudoClip = { width: 368, height: 384, tall: 347, parts: [
  { source: offlineStart, length: 1900, repeats: false, shadow: { from: { x: 148, y: 345, halfWidth: 144, halfHeight: 20 }, to: { x: 172, y: 341, halfWidth: 168, halfHeight: 24 } } },
  { source: offlineRound, length: 4400, repeats: true, shadow: { from: { x: 172, y: 341, halfWidth: 168, halfHeight: 24 }, to: { x: 172, y: 341, halfWidth: 168, halfHeight: 24 } } },
] };

export const noAnswer: SuudoClip = { width: 304, height: 368, tall: 347, parts: [
  { source: noAnswerStart, length: 1100, repeats: false, shadow: { from: { x: 152, y: 333, halfWidth: 90, halfHeight: 14 }, to: { x: 152, y: 333, halfWidth: 90, halfHeight: 14 } } },
  { source: noAnswerRound, length: 4400, repeats: true, shadow: { from: { x: 152, y: 333, halfWidth: 90, halfHeight: 14 }, to: { x: 152, y: 333, halfWidth: 90, halfHeight: 14 } } },
  { source: noAnswerEnd, length: 1400, repeats: false, shadow: { from: { x: 152, y: 333, halfWidth: 90, halfHeight: 14 }, to: { x: 152, y: 337, halfWidth: 90, halfHeight: 14 } } },
] };
