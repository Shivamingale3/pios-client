import { type SkImage, type Video } from '@shopify/react-native-skia';
import { type SharedValue } from 'react-native-reanimated';

/** The repeating part has two players that take turns: one alone would stop for a moment to go back. */
export type PlayerName = 'start' | 'roundA' | 'roundB' | 'end';

export type Players<Value> = Record<PlayerName, Value>;

/** One thing that Suudo does, as videos: in colour on top, and below it white where it isn't see-through. */
export interface SuudoClip {
  /** What each player plays. */
  sources: Players<number>;
  /** When the next part has to take over, in milliseconds. */
  lengths: Players<number>;
  /** Size of one picture, which is half of the video. */
  width: number;
  height: number;
  /** Where it stands on the ground, in the same units. */
  shadow: { x: number; y: number; halfWidth: number; halfHeight: number };
}

export interface SuudoReport {
  /** From opening until the first picture, in milliseconds. */
  firstPicture: number;
  /** Pictures that came visibly too late. */
  late: number;
}

export interface SuudoActionProps {
  clip: SuudoClip;
  /** Width on the screen. */
  width: number;
  /** What it was waiting for is there: it goes on to its ending. */
  finishing: boolean;
  onEnd: (report: SuudoReport) => void;
}

/** What is drawn: the newest picture, and the last one of the part before it while that fades. */
export interface SuudoPictures {
  now: SharedValue<SkImage>;
  before: SharedValue<SkImage>;
  /** 0 to 1: how much of the newest one is seen. */
  shown: SharedValue<number>;
}

export interface PlayingState {
  player: PlayerName;
  /** Started, but without its first picture yet. */
  next: PlayerName | null;
  /** How far the playing one should be, in milliseconds. */
  clock: number;
  /** Time of the last picture that was drawn. */
  drawn: number;
  first: number | null;
  late: number;
  ended: boolean;
}

export type SuudoVideos = Players<Video>;
