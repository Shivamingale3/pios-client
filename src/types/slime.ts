import { type ReactNode } from 'react';
import { type GestureResponderEvent, type View } from 'react-native';
import { type AnimatedRef, type SharedValue } from 'react-native-reanimated';

/** Measured in the drawing's own units, from the middle of the slime's top. */
export interface SlimeEye {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface SlimePose {
  /** Sideways from the middle. */
  x: number;
  /** How far its top is below the top of the drawing. */
  y: number;
  /** In degrees. */
  turn: number;
  left: SlimeEye;
  right: SlimeEye;
}

/** What the slime is doing. Times are in seconds. */
export interface SlimeMood {
  /** Goes on forever: it breathes by it. */
  time: number;
  /** Since it started to wake up; 0 is asleep. */
  wake: number;
  /** Since a wrong PIN; 0 is none. */
  wrong: number;
  /** Since the last digit. */
  digit: number;
  /** 0 to 1: one eye open while the phone checks a face or fingerprint. */
  peek: number;
  /** Where it looks, each from -1 to 1. */
  lookX: number;
  lookY: number;
  /** 0 to 1: on its way into the header, where its eyes are larger. */
  landed: number;
}

export interface SlimeFigureProps {
  pose: SharedValue<SlimePose>;
  /** Points on the screen for one unit of the drawing. */
  unit: number;
  /** Size of the window it is seen through, in units. */
  wide: number;
  tall: number;
  /** Where the lower edge cuts it, in units from the top of the drawing. */
  cut: number;
}

export interface LandingSpotProps {
  children: ReactNode;
}

export interface SlimeOptions {
  /** The space it sits in on the lock screen. */
  stageRef: AnimatedRef<View>;
  /** The app is unlocked: it wakes up for good. */
  waking: boolean;
  /** One eye opens. */
  checking: boolean;
  /** It goes back to sleep, also while it waits after too many wrong PINs. */
  resting: boolean;
  /** Comes out of the opening screen, where it is awake. */
  opening: boolean;
  /** 0 to 1: how far it is on its way to the header. */
  landed: SharedValue<number>;
}

export interface LivingSlime {
  pose: SharedValue<SlimePose>;
  wake: SharedValue<number>;
  glanceDown: () => void;
  shakeHead: () => void;
  lookAt: (event: GestureResponderEvent) => void;
  lookAhead: () => void;
}
