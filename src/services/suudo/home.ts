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
import hotStart from '../../../assets/suudo/hot-start.mp4';
import hotRound from '../../../assets/suudo/hot-round.mp4';
import fullStart from '../../../assets/suudo/full-start.mp4';
import fullRound from '../../../assets/suudo/full-round.mp4';
import missingStart from '../../../assets/suudo/missing-start.mp4';
import missingRound from '../../../assets/suudo/missing-round.mp4';
import manyStart from '../../../assets/suudo/many-start.mp4';
import manyOne from '../../../assets/suudo/many-one.mp4';
import manyToTwo from '../../../assets/suudo/many-to-two.mp4';
import manyTwo from '../../../assets/suudo/many-two.mp4';
import manyToThree from '../../../assets/suudo/many-to-three.mp4';
import manyThree from '../../../assets/suudo/many-three.mp4';
import solvedStart from '../../../assets/suudo/solved-start.mp4';
import solvedRound from '../../../assets/suudo/solved-round.mp4';
import calmStart from '../../../assets/suudo/calm-start.mp4';
import calmRound from '../../../assets/suudo/calm-round.mp4';
import goodStill from '../../../assets/suudo/good.webp';
import checkStill from '../../../assets/suudo/check.webp';
import noNetStill from '../../../assets/suudo/no-net.webp';
import linkStill from '../../../assets/suudo/link.webp';
import offlineStill from '../../../assets/suudo/offline.webp';
import noAnswerStill from '../../../assets/suudo/no-answer.webp';
import hotStill from '../../../assets/suudo/hot.webp';
import fullStill from '../../../assets/suudo/full.webp';
import missingStill from '../../../assets/suudo/missing.webp';
import manyStill from '../../../assets/suudo/many.webp';
import solvedStill from '../../../assets/suudo/solved.webp';
import calmStill from '../../../assets/suudo/calm.webp';
import { type SuudoClip } from '@/types/suudo';

// Written by the program that makes the videos. Don't change it by hand.

export const good: SuudoClip = { width: 304, height: 368, tall: 347, still: goodStill, parts: [
  { source: goodStart, length: 2500, repeats: false, shadow: { from: { x: 151, y: 337, halfWidth: 88, halfHeight: 14 }, to: { x: 151, y: 337, halfWidth: 88, halfHeight: 14 } } },
  { source: goodRound, length: 4400, repeats: true, shadow: { from: { x: 151, y: 337, halfWidth: 88, halfHeight: 14 }, to: { x: 151, y: 337, halfWidth: 88, halfHeight: 14 } } },
] };

export const check: SuudoClip = { width: 320, height: 368, tall: 347, still: checkStill, parts: [
  { source: checkStart, length: 1000, repeats: false, shadow: { from: { x: 159, y: 337, halfWidth: 88, halfHeight: 14 }, to: { x: 159, y: 337, halfWidth: 88, halfHeight: 14 } } },
  { source: checkRound, length: 4400, repeats: true, shadow: { from: { x: 159, y: 337, halfWidth: 88, halfHeight: 14 }, to: { x: 159, y: 337, halfWidth: 88, halfHeight: 14 } } },
  { source: checkEnd, length: 1300, repeats: false, shadow: { from: { x: 159, y: 337, halfWidth: 88, halfHeight: 14 }, to: { x: 159, y: 337, halfWidth: 88, halfHeight: 14 } } },
] };

export const noNet: SuudoClip = { width: 384, height: 400, tall: 272, still: noNetStill, parts: [
  { source: noNetStart, length: 1800, repeats: false, shadow: { from: { x: 192, y: 373, halfWidth: 72, halfHeight: 14 }, to: { x: 206, y: 349, halfWidth: 86, halfHeight: 14 } } },
  { source: noNetRound, length: 4400, repeats: true, shadow: { from: { x: 206, y: 349, halfWidth: 86, halfHeight: 14 }, to: { x: 206, y: 349, halfWidth: 86, halfHeight: 14 } } },
] };

export const link: SuudoClip = { width: 432, height: 352, tall: 319, still: linkStill, parts: [
  { source: linkStart, length: 1100, repeats: false, shadow: { from: { x: 215, y: 309, halfWidth: 208, halfHeight: 24 }, to: { x: 215, y: 309, halfWidth: 208, halfHeight: 24 } } },
  { source: linkRound, length: 4400, repeats: true, shadow: { from: { x: 215, y: 309, halfWidth: 208, halfHeight: 24 }, to: { x: 215, y: 309, halfWidth: 208, halfHeight: 24 } } },
  { source: linkEnd, length: 1700, repeats: false, shadow: { from: { x: 215, y: 309, halfWidth: 208, halfHeight: 24 }, to: { x: 215, y: 309, halfWidth: 208, halfHeight: 24 } } },
] };

export const offline: SuudoClip = { width: 368, height: 384, tall: 347, still: offlineStill, parts: [
  { source: offlineStart, length: 1900, repeats: false, shadow: { from: { x: 148, y: 345, halfWidth: 144, halfHeight: 20 }, to: { x: 172, y: 341, halfWidth: 168, halfHeight: 24 } } },
  { source: offlineRound, length: 4400, repeats: true, shadow: { from: { x: 172, y: 341, halfWidth: 168, halfHeight: 24 }, to: { x: 172, y: 341, halfWidth: 168, halfHeight: 24 } } },
] };

export const noAnswer: SuudoClip = { width: 304, height: 368, tall: 347, still: noAnswerStill, parts: [
  { source: noAnswerStart, length: 1100, repeats: false, shadow: { from: { x: 152, y: 333, halfWidth: 90, halfHeight: 14 }, to: { x: 152, y: 333, halfWidth: 90, halfHeight: 14 } } },
  { source: noAnswerRound, length: 4400, repeats: true, shadow: { from: { x: 152, y: 333, halfWidth: 90, halfHeight: 14 }, to: { x: 152, y: 333, halfWidth: 90, halfHeight: 14 } } },
  { source: noAnswerEnd, length: 1400, repeats: false, shadow: { from: { x: 152, y: 333, halfWidth: 90, halfHeight: 14 }, to: { x: 152, y: 337, halfWidth: 90, halfHeight: 14 } } },
] };

export const hot: SuudoClip = { width: 480, height: 352, tall: 338, still: hotStill, parts: [
  { source: hotStart, length: 1100, repeats: false, shadow: { from: { x: 213, y: 321, halfWidth: 138, halfHeight: 19 }, to: { x: 213, y: 321, halfWidth: 138, halfHeight: 19 } } },
  { source: hotRound, length: 3300, repeats: true, shadow: { from: { x: 213, y: 321, halfWidth: 138, halfHeight: 19 }, to: { x: 213, y: 321, halfWidth: 138, halfHeight: 19 } } },
] };

export const full: SuudoClip = { width: 304, height: 416, tall: 291, still: fullStill, parts: [
  { source: fullStart, length: 1300, repeats: false, shadow: { from: { x: 163, y: 393, halfWidth: 122, halfHeight: 17 }, to: { x: 163, y: 393, halfWidth: 122, halfHeight: 17 } } },
  { source: fullRound, length: 3300, repeats: true, shadow: { from: { x: 163, y: 393, halfWidth: 122, halfHeight: 17 }, to: { x: 163, y: 393, halfWidth: 122, halfHeight: 17 } } },
] };

export const missing: SuudoClip = { width: 288, height: 368, tall: 347, still: missingStill, parts: [
  { source: missingStart, length: 1900, repeats: false, shadow: { from: { x: 143, y: 341, halfWidth: 90, halfHeight: 14 }, to: { x: 143, y: 341, halfWidth: 90, halfHeight: 14 } } },
  { source: missingRound, length: 4400, repeats: true, shadow: { from: { x: 143, y: 341, halfWidth: 90, halfHeight: 14 }, to: { x: 143, y: 341, halfWidth: 90, halfHeight: 14 } } },
] };

export const many: SuudoClip = { width: 416, height: 320, tall: 291, still: manyStill, parts: [
  { source: manyStart, length: 1100, repeats: false, shadow: { from: { x: 196, y: 285, halfWidth: 164, halfHeight: 23 }, to: { x: 196, y: 285, halfWidth: 164, halfHeight: 23 } } },
  { source: manyOne, length: 2700, repeats: true, shadow: { from: { x: 196, y: 285, halfWidth: 164, halfHeight: 23 }, to: { x: 196, y: 285, halfWidth: 164, halfHeight: 23 } } },
  { source: manyToTwo, length: 800, repeats: false, shadow: { from: { x: 196, y: 285, halfWidth: 164, halfHeight: 23 }, to: { x: 196, y: 285, halfWidth: 164, halfHeight: 23 } } },
  { source: manyTwo, length: 2700, repeats: true, shadow: { from: { x: 196, y: 285, halfWidth: 164, halfHeight: 23 }, to: { x: 196, y: 285, halfWidth: 164, halfHeight: 23 } } },
  { source: manyToThree, length: 800, repeats: false, shadow: { from: { x: 196, y: 285, halfWidth: 164, halfHeight: 23 }, to: { x: 196, y: 285, halfWidth: 164, halfHeight: 23 } } },
  { source: manyThree, length: 2700, repeats: true, shadow: { from: { x: 196, y: 285, halfWidth: 164, halfHeight: 23 }, to: { x: 196, y: 285, halfWidth: 164, halfHeight: 23 } } },
] };

export const solved: SuudoClip = { width: 416, height: 336, tall: 300, still: solvedStill, parts: [
  { source: solvedStart, length: 2500, repeats: false, shadow: { from: { x: 187, y: 313, halfWidth: 158, halfHeight: 22 }, to: { x: 187, y: 313, halfWidth: 158, halfHeight: 22 } } },
  { source: solvedRound, length: 3300, repeats: true, shadow: { from: { x: 187, y: 313, halfWidth: 158, halfHeight: 22 }, to: { x: 187, y: 313, halfWidth: 158, halfHeight: 22 } } },
] };

export const calm: SuudoClip = { width: 448, height: 352, tall: 291, still: calmStill, parts: [
  { source: calmStart, length: 3600, repeats: false, shadow: { from: { x: 223, y: 281, halfWidth: 74, halfHeight: 14 }, to: { x: 223, y: 293, halfWidth: 142, halfHeight: 20 } } },
  { source: calmRound, length: 4400, repeats: true, shadow: { from: { x: 223, y: 293, halfWidth: 142, halfHeight: 20 }, to: { x: 223, y: 293, halfWidth: 142, halfHeight: 20 } } },
] };
