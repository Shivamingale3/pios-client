import asleepRound from '../../../assets/suudo/asleep-round.mp4';
import asleepEnd from '../../../assets/suudo/asleep-end.mp4';
import faceStart from '../../../assets/suudo/face-start.mp4';
import faceRound from '../../../assets/suudo/face-round.mp4';
import faceEnd from '../../../assets/suudo/face-end.mp4';
import thumbStart from '../../../assets/suudo/thumb-start.mp4';
import thumbRound from '../../../assets/suudo/thumb-round.mp4';
import thumbEnd from '../../../assets/suudo/thumb-end.mp4';
import deniedStart from '../../../assets/suudo/denied-start.mp4';
import deniedRound from '../../../assets/suudo/denied-round.mp4';
import guardStart from '../../../assets/suudo/guard-start.mp4';
import guardRound from '../../../assets/suudo/guard-round.mp4';
import guardEnd from '../../../assets/suudo/guard-end.mp4';
import riseStart from '../../../assets/suudo/rise-start.mp4';
import riseRound from '../../../assets/suudo/rise-round.mp4';
import { type SuudoClip } from '@/types/suudo';

// Written by the program that makes the videos. Don't change it by hand.

export const asleep: SuudoClip = { width: 416, height: 336, tall: 328, parts: [
  { source: asleepRound, length: 4400, repeats: true, shadow: { from: { x: 228, y: 273, halfWidth: 180, halfHeight: 24 }, to: { x: 228, y: 273, halfWidth: 180, halfHeight: 24 } } },
  { source: asleepEnd, length: 1900, repeats: false, shadow: { from: { x: 228, y: 273, halfWidth: 180, halfHeight: 24 }, to: { x: 228, y: 297, halfWidth: 180, halfHeight: 24 } } },
] };

export const face: SuudoClip = { width: 320, height: 352, tall: 328, parts: [
  { source: faceStart, length: 1100, repeats: false, shadow: { from: { x: 160, y: 317, halfWidth: 86, halfHeight: 14 }, to: { x: 160, y: 317, halfWidth: 86, halfHeight: 14 } } },
  { source: faceRound, length: 4400, repeats: true, shadow: { from: { x: 160, y: 317, halfWidth: 86, halfHeight: 14 }, to: { x: 160, y: 317, halfWidth: 86, halfHeight: 14 } } },
  { source: faceEnd, length: 1300, repeats: false, shadow: { from: { x: 160, y: 317, halfWidth: 86, halfHeight: 14 }, to: { x: 160, y: 317, halfWidth: 86, halfHeight: 14 } } },
] };

export const thumb: SuudoClip = { width: 336, height: 352, tall: 347, parts: [
  { source: thumbStart, length: 1100, repeats: false, shadow: { from: { x: 168, y: 309, halfWidth: 166, halfHeight: 23 }, to: { x: 168, y: 309, halfWidth: 118, halfHeight: 17 } } },
  { source: thumbRound, length: 4400, repeats: true, shadow: { from: { x: 168, y: 309, halfWidth: 118, halfHeight: 17 }, to: { x: 168, y: 309, halfWidth: 118, halfHeight: 17 } } },
  { source: thumbEnd, length: 1300, repeats: false, shadow: { from: { x: 168, y: 309, halfWidth: 118, halfHeight: 17 }, to: { x: 168, y: 309, halfWidth: 118, halfHeight: 17 } } },
] };

export const denied: SuudoClip = { width: 448, height: 352, tall: 347, parts: [
  { source: deniedStart, length: 2100, repeats: false, shadow: { from: { x: 224, y: 313, halfWidth: 166, halfHeight: 23 }, to: { x: 224, y: 313, halfWidth: 166, halfHeight: 23 } } },
  { source: deniedRound, length: 3300, repeats: true, shadow: { from: { x: 224, y: 313, halfWidth: 166, halfHeight: 23 }, to: { x: 224, y: 313, halfWidth: 166, halfHeight: 23 } } },
] };

export const guard: SuudoClip = { width: 384, height: 368, tall: 347, parts: [
  { source: guardStart, length: 1200, repeats: false, shadow: { from: { x: 192, y: 317, halfWidth: 168, halfHeight: 24 }, to: { x: 192, y: 317, halfWidth: 140, halfHeight: 20 } } },
  { source: guardRound, length: 4400, repeats: true, shadow: { from: { x: 192, y: 317, halfWidth: 140, halfHeight: 20 }, to: { x: 192, y: 317, halfWidth: 140, halfHeight: 20 } } },
  { source: guardEnd, length: 1300, repeats: false, shadow: { from: { x: 192, y: 317, halfWidth: 140, halfHeight: 20 }, to: { x: 192, y: 317, halfWidth: 140, halfHeight: 20 } } },
] };

export const rise: SuudoClip = { width: 432, height: 416, tall: 347, parts: [
  { source: riseStart, length: 2300, repeats: false, shadow: { from: { x: 215, y: 349, halfWidth: 166, halfHeight: 23 }, to: { x: 215, y: 337, halfWidth: 90, halfHeight: 14 } } },
  { source: riseRound, length: 3300, repeats: true, shadow: { from: { x: 215, y: 337, halfWidth: 90, halfHeight: 14 }, to: { x: 215, y: 337, halfWidth: 90, halfHeight: 14 } } },
] };
