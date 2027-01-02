import { useEffect } from 'react';
import { useWindowDimensions, type View } from 'react-native';
import {
  type AnimatedRef,
  Easing,
  measure,
  ReduceMotion,
  useAnimatedRef,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets';

import { useLanding } from '@/state/LandingProvider';
import { type LockScreenProps, type WakeFlight } from '@/types/lock';

/** To Home, to any other screen, and with reduced motion. */
const LAND_MS = 580;
const LIFT_MS = 330;
const FADE_MS = 130;
const WORDS_MS = 100;
const WAKE_MS = 140;
// These fade or are timed by hand below, so the phone's setting must not skip them
const reduceMotion = ReduceMotion.Never;

/** The way out of the lock screen: the drawing wakes, and glides to its place on Home if it has one
 * there. Otherwise it lifts away. The screen below can already be used from the start. */
export function useWakeFlight({ leaving, onGone }: LockScreenProps): [AnimatedRef<View>, WakeFlight] {
  const { spot, taken } = useLanding();
  const { height } = useWindowDimensions();
  const still = useReducedMotion();
  const markRef = useAnimatedRef<View>();
  const awake = useSharedValue(0);
  const words = useSharedValue(1);
  const progress = useSharedValue(0);
  const path = useSharedValue({ lands: false, x: 0, y: 0, scale: 1 });

  useEffect(() => {
    if (!leaving) return;
    scheduleOnUI(() => {
      'worklet';
      const from = measure(markRef);
      const to = still ? null : measure(spot);
      const lands = !!from && !!to && to.width > 0 && to.pageY >= 0 && to.pageY + to.height <= height;
      if (lands) {
        path.set({
          lands,
          x: to.pageX + to.width / 2 - (from.pageX + from.width / 2),
          y: to.pageY + to.height / 2 - (from.pageY + from.height / 2),
          scale: to.width / from.width,
        });
        taken.set(true);
      }
      const easing = Easing.bezier(0.3, 0, 0.18, 1);
      words.set(withTiming(0, { duration: WORDS_MS, reduceMotion }));
      awake.set(withTiming(1, { duration: WAKE_MS, reduceMotion }));
      progress.set(
        withTiming(1, { duration: still ? FADE_MS : lands ? LAND_MS : LIFT_MS, easing, reduceMotion }, (finished) => {
          taken.set(false);
          if (finished) scheduleOnRN(onGone);
        }),
      );
    });
    return () => taken.set(false);
  }, [leaving, still, height, markRef, spot, taken, path, words, awake, progress, onGone]);

  const backdropStyle = useAnimatedStyle(() => ({ opacity: 1 - progress.get() }));
  const wordsStyle = useAnimatedStyle(() => ({ opacity: words.get() }));
  const markStyle = useAnimatedStyle(() => {
    const done = progress.get();
    const { lands, x, y, scale } = path.get();
    if (lands) {
      return {
        opacity: 1,
        transform: [{ translateX: x * done }, { translateY: y * done }, { scale: 1 + (scale - 1) * done }],
      };
    }
    const lifted = still ? 0 : done;
    return {
      opacity: still ? 1 - done : 1 - Math.max(0, done - 0.35) / 0.65,
      transform: [{ translateX: 0 }, { translateY: -30 * lifted }, { scale: 1 - 0.1 * lifted }],
    };
  });
  return [markRef, { awake, backdrop: backdropStyle, words: wordsStyle, mark: markStyle }];
}
