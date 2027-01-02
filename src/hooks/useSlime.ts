import { useCallback, useEffect } from 'react';
import { type GestureResponderEvent } from 'react-native';
import { measure, useFrameCallback, useSharedValue } from 'react-native-reanimated';
import { scheduleOnUI } from 'react-native-worklets';

import { ASLEEP, clamp, RISE_SECONDS, slimePose, slimeSize, WRONG_SECONDS } from '@/services/slimePose';
import { type LivingSlime, type SlimeOptions } from '@/types/slime';

/** A phone that was busy for longer than this continues where it was, instead of jumping ahead. */
const LONGEST_FRAME = 0.05;
const FOLLOW_SPEED = 16;
const LONG_AGO = 1;

/** The slime on the lock screen: what it's doing now, frame by frame, and what it reacts to. */
export function useSlime({ stageRef, waking, checking, resting, opening, landed }: SlimeOptions): LivingSlime {
  const pose = useSharedValue(ASLEEP);
  const up = useSharedValue(false);
  const time = useSharedValue(0);
  const wake = useSharedValue(opening ? RISE_SECONDS : 0);
  const wrong = useSharedValue(0);
  const digit = useSharedValue(LONG_AGO);
  const peek = useSharedValue(0);
  const peekTo = useSharedValue(0);
  const look = useSharedValue({ x: 0, y: 0 });
  const lookTo = useSharedValue({ x: 0, y: 0 });

  useEffect(() => {
    if (waking) {
      wrong.set(0);
      up.set(true);
    } else if (resting) {
      up.set(false);
    }
  }, [waking, resting, up, wrong]);

  useEffect(() => peekTo.set(checking ? 1 : 0), [checking, peekTo]);

  useFrameCallback(({ timeSincePreviousFrame }) => {
    'worklet';
    const passed = Math.min(LONGEST_FRAME, (timeSincePreviousFrame ?? 0) / 1000);
    const follow = 1 - Math.exp(-passed * FOLLOW_SPEED);
    time.set(time.get() + passed);
    digit.set(Math.min(LONG_AGO, digit.get() + passed));

    if (wrong.get() > 0) {
      const since = wrong.get() + passed;
      const over = since >= WRONG_SECONDS;
      wrong.set(over ? 0 : since);
      // It has ducked out of sight; from here it comes up again like after sleeping
      if (over) wake.set(0);
    } else if (up.get()) {
      wake.set(wake.get() + passed);
    } else {
      wake.set(Math.max(0, Math.min(RISE_SECONDS, wake.get()) - passed));
    }

    peek.set(peek.get() + (peekTo.get() - peek.get()) * follow);
    const from = look.get();
    const to = lookTo.get();
    look.set({ x: from.x + (to.x - from.x) * follow, y: from.y + (to.y - from.y) * follow });
    pose.set(
      slimePose({
        time: time.get(),
        wake: wake.get(),
        wrong: wrong.get(),
        digit: digit.get(),
        peek: peek.get(),
        lookX: look.get().x,
        lookY: look.get().y,
        landed: landed.get(),
      }),
    );
  });

  const glanceDown = useCallback(() => {
    digit.set(0);
    up.set(true);
  }, [digit, up]);
  const shakeHead = useCallback(() => wrong.set(0.001), [wrong]);
  const lookAt = useCallback(
    ({ nativeEvent: { pageX, pageY } }: GestureResponderEvent) => {
      scheduleOnUI(() => {
        'worklet';
        const stage = measure(stageRef);
        if (!stage) return;
        const half = slimeSize(stage.width, stage.height) / 2;
        lookTo.set({
          x: clamp((pageX - stage.pageX - stage.width / 2) / half, -1, 1),
          y: clamp((pageY - stage.pageY - stage.height + half) / half, -1, 1),
        });
      });
    },
    [stageRef, lookTo],
  );
  const lookAhead = useCallback(() => lookTo.set({ x: 0, y: 0 }), [lookTo]);
  return { pose, wake, glanceDown, shakeHead, lookAt, lookAhead };
}
