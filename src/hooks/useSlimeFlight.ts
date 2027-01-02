import { useEffect } from 'react';
import { useWindowDimensions } from 'react-native';
import { Easing, measure, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets';

import { clamp, headerSize, slimeSize, SPLASH } from '@/services/slimePose';
import { useLanding } from '@/state/LandingProvider';
import { useTheme } from '@/theme/useTheme';
import { type SlimeFlight, type SlimeFlightOptions } from '@/types/lock';

/** Until the phone has taken its opening screen away. */
const HOLD_MS = 120;
const OPEN_MS = 610;
/** It is up and looking before it leaves. */
const RISE_MS = 420;
const LAND_MS = 600;
const LIFT_MS = 330;
const FIT_MS = 250;
const WORDS_MS = 260;
/** The words come in during the last part of the opening. */
const WORDS_FROM = 0.64;
const AT_REST = { x: 0, y: 0, scale: 1 };

/** The slime's way in and out of the lock screen: from the middle of the opening screen to its edge,
 * and once the app is unlocked to its place in the header, if the screen below has one. */
export function useSlimeFlight(options: SlimeFlightOptions): SlimeFlight {
  const { stageRef, landed, wake, opening, waking, leaving, onGone } = options;
  const { spot, taken } = useLanding();
  const { height } = useWindowDimensions();
  const { unit } = useTheme();
  const opened = useSharedValue(opening ? 0 : 1);
  const ready = useSharedValue(!opening);
  const start = useSharedValue(AT_REST);
  const end = useSharedValue({ ...AT_REST, lands: false });
  const gone = useSharedValue(0);
  const words = useSharedValue(1);
  const fit = useSharedValue(1);

  useEffect(() => {
    if (!opening) return;
    scheduleOnUI(() => {
      'worklet';
      const stage = measure(stageRef);
      if (stage) {
        start.set({
          x: 0,
          y: height / 2 + SPLASH.belowMiddle - (stage.pageY + stage.height),
          scale: SPLASH.size / stage.width,
        });
      }
      ready.set(true);
      const timing = { duration: OPEN_MS, easing: Easing.bezier(0.32, 0, 0.18, 1) };
      opened.set(withDelay(HOLD_MS, withTiming(1, timing)));
    });
  }, [opening, height, stageRef, start, ready, opened]);

  useEffect(() => words.set(withTiming(waking ? 0 : 1, { duration: WORDS_MS })), [waking, words]);

  useEffect(() => {
    if (!leaving) return;
    scheduleOnUI(() => {
      'worklet';
      const from = measure(stageRef);
      const to = measure(spot);
      const lands = !!from && !!to && to.width > 0 && to.pageY >= 0 && to.pageY + to.height <= height;
      if (lands) {
        end.set({
          lands,
          x: to.pageX + to.width / 2 - (from.pageX + from.width / 2),
          y: to.pageY + to.height - (from.pageY + from.height),
          scale: headerSize(unit) / from.width,
        });
        taken.set(true);
      }
      const timing = { duration: lands ? LAND_MS : LIFT_MS, easing: Easing.bezier(0.45, 0, 0.2, 1) };
      const wait = Math.max(0, RISE_MS - wake.get() * 1000);
      if (lands) landed.set(withDelay(wait, withTiming(1, timing)));
      gone.set(
        withDelay(
          wait,
          withTiming(1, timing, (finished) => {
            taken.set(false);
            if (finished) scheduleOnRN(onGone);
          }),
        ),
      );
    });
    return () => taken.set(false);
  }, [leaving, unit, height, stageRef, spot, taken, wake, landed, end, gone, onGone]);

  const slime = useAnimatedStyle(() => {
    const came = opened.get();
    const done = gone.get();
    const from = start.get();
    const to = end.get();
    const scale = from.scale + (fit.get() - from.scale) * came;
    return {
      opacity: !ready.get() ? 0 : to.lands ? 1 : 1 - done,
      transform: [
        { translateX: to.x * done },
        { translateY: from.y * (1 - came) + (to.lands ? to.y : -30) * done },
        { scale: to.lands ? scale + (to.scale - scale) * done : scale },
      ],
    };
  });
  return {
    slime,
    backdrop: useAnimatedStyle(() => ({ opacity: 1 - gone.get() })),
    panel: useAnimatedStyle(() => ({ opacity: opened.get() * (1 - gone.get()) })),
    words: useAnimatedStyle(() => ({ opacity: words.get() * clamp((opened.get() - WORDS_FROM) / (1 - WORDS_FROM)) })),
    onStage: ({ nativeEvent: { layout } }) =>
      fit.set(withTiming(slimeSize(layout.width, layout.height) / layout.width, { duration: FIT_MS })),
  };
}
