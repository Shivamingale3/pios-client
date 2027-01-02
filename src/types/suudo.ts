import { type acts } from '@/services/suudo/acts';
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
  /** One picture of it, for Android (decision 88) and for small places. */
  still: number;
}

export type ActName = keyof typeof acts;

/** What is needed to know whose turn it is. */
export type PartTurn = Pick<SuudoPart, 'length' | 'repeats'>;

/** A repeating part has two players that take turns: one alone would stop for a moment to go back. */
export interface Turn {
  part: number;
  second: boolean;
}

/** The open players, by `playerKey`. */
export type SuudoPlayers = Record<number, Video>;

export interface SuudoActionProps {
  clip: SuudoClip;
  /** How large it's drawn: 1 is the size of the video. */
  scale: number;
  /** How many of the repeating parts are over: what they waited for is there. */
  done: number;
  /** Its first picture is there. */
  onStart: () => void;
  /** Only an action that ends by itself after its last repeating part gets here. */
  onEnd: () => void;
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
  /** The first picture was there. */
  started: boolean;
  ended: boolean;
}

export interface SuudoBox {
  width: number;
  height: number;
}

export interface SuudoProps {
  act: ActName;
  /** The place it has. It may stick out a little at the sides, and stands at the bottom. */
  box: SuudoBox;
  /** It was asleep on the lock screen: it wakes up and stands up before anything else. */
  wakes?: boolean;
  /** How many notes hang on its board, for `many`. */
  notes?: number;
}

/** One action on the stage. Two are there for a moment while one follows the other. */
export interface StageLayer {
  id: number;
  act: ActName;
  done: number;
}

export interface SuudoLayerProps {
  layer: StageLayer;
  box: SuudoBox;
  /** The next one has its first picture, so this one fades away. */
  leaving: boolean;
  onStart: (id: number) => void;
  onEnd: (id: number) => void;
}
