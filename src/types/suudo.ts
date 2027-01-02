import { type SkImage, type Video } from '@shopify/react-native-skia';
import { type SharedValue } from 'react-native-reanimated';

/** Where it stands on the ground, in the units of the picture. */
export interface SuudoShadow {
  x: number;
  y: number;
  halfWidth: number;
  halfHeight: number;
}

/** A piece of an action, as a video: in colour on top, and below it white where it isn't see-through. */
export interface SuudoPart {
  source: number;
  /** When the next part has to take over, in milliseconds. */
  length: number;
  /** It goes on until the app lets go of it. */
  repeats: boolean;
  shadow: { from: SuudoShadow; to: SuudoShadow };
}

/** One thing that Suudo does: its parts, in order. */
export interface SuudoClip {
  parts: readonly SuudoPart[];
  /** Size of one picture, which is half of the video. */
  width: number;
  height: number;
  /** How tall Suudo is in it when it stands, so that it's equally big in every action. */
  tall: number;
}

/** What is needed to know whose turn it is. */
export type PartTurn = Pick<SuudoPart, 'length' | 'repeats'>;

/** A repeating part has two players that take turns: one alone would stop for a moment to go back. */
export interface Turn {
  part: number;
  second: boolean;
}

/** The open players, by `playerKey`. */
export type SuudoPlayers = Record<number, Video>;

export interface SuudoReport {
  /** From opening until the first picture, in milliseconds. */
  firstPicture: number;
  /** Pictures that came visibly too late. */
  late: number;
}

export interface SuudoActionProps {
  clip: SuudoClip;
  /** How tall a standing Suudo is on the screen. */
  tall: number;
  /** How many of the repeating parts are over: what they waited for is there. */
  done: number;
  /** Only an action that ends by itself after its last repeating part gets here. */
  onEnd?: (report: SuudoReport) => void;
}

/** What is drawn: the newest picture, and the last one of the part before it while that fades. */
export interface SuudoPictures {
  now: SharedValue<SkImage>;
  before: SharedValue<SkImage>;
  /** 0 to 1: how much of the newest one is seen. */
  shown: SharedValue<number>;
  shadow: SharedValue<SuudoShadow>;
}

export interface PlayingState {
  turn: Turn;
  /** Started, but without its first picture yet. */
  next: Turn | null;
  /** How far the playing one should be, in milliseconds. */
  clock: number;
  /** Time of the last picture that was drawn. */
  drawn: number;
  first: number | null;
  late: number;
  ended: boolean;
}

/** An action in the row of things to try. */
export interface SuudoMoment {
  /** When it's used. */
  when: string;
  clip: SuudoClip;
}
