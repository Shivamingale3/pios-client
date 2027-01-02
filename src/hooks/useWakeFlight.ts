import { useEffect } from 'react';
import { useWindowDimensions, type View } from 'react-native';
import {
  type AnimatedRef,
  Easing,
  measure,
  useAnimatedRef,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets';

import { useLanding } from '@/state/LandingProvider';
import { type WakeFlight, type WakeFlightOptions } from '@/types/lock';

/** To Home, and to any other screen. */
const LAND_MS = 580;
const LIFT_MS = 330;
const WORDS_MS = 100;
const WAKE_MS = 140;

/** The way out of the lock screen: the drawing wakes, and once the app is unlocked it glides to its place on Home if it has one
 * there. Otherwise it lifts away. The screen below can already be used from the start. */
export function useWakeFlight({ waking, leaving, onGone }: WakeFlightOptions): [AnimatedRef<View>, WakeFlight] {
  const { spot, taken } = useLanding();
  const { height } = useWindowDimensions();
  const markRef = useAnimatedRef<View>();
  const awake = useSharedValue(0);
  const words = useSharedValue(1);
  const progress = useSharedValue(0);
  const path = useSharedValue({ lands: false, x: 0, y: 0, scale: 1 });

  useEffect(() => {
    words.set(withTiming(waking ? 0 : 1, { duration: WORDS_MS }));
    awake.set(withTiming(waking ? 1 : 0, { duration: WAKE_MS }));
  }, [waking, words, awake]);

  useEffect(() => {
    if (!leaving) return;
    scheduleOnUI(() => {
      'worklet';
      const from = measure(markRef);
      const to = measure(spot);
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
      progress.set(
        withTiming(1, { duration: lands ? LAND_MS : LIFT_MS, easing }, (finished) => {
          taken.set(false);
          if (finished) scheduleOnRN(onGone);
        }),
      );
    });
    return () => taken.set(false);
  }, [leaving, height, markRef, spot, taken, path, progress, onGone]);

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
    return {
      opacity: 1 - Math.max(0, done - 0.35) / 0.65,
      transform: [{ translateX: 0 }, { translateY: -30 * done }, { scale: 1 - 0.1 * done }],
    };
  });
  return [markRef, { awake, backdrop: backdropStyle, words: wordsStyle, mark: markStyle }];
}
