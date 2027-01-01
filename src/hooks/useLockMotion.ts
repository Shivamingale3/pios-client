import { useCallback, useEffect } from 'react';
import {
  cancelAnimation,
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { type LockMotion } from '@/types/lock';

const BREATH_MS = 2400;
const STIR_MS = 380;
const SHAKE = [-9, 8, -5, 3, 0] as const;
const SHAKE_STEP_MS = 78;
const reduceMotion = ReduceMotion.System;

/** How the sleeping drawing moves: it breathes, stirs while the phone checks a face or fingerprint,
 * and shakes its head at a wrong PIN. With reduced motion it stays still. */
export function useLockMotion({ breathing, checking }: { breathing: boolean; checking: boolean }): LockMotion {
  const breath = useSharedValue(0);
  const stir = useSharedValue(0);
  const turn = useSharedValue(0);
  const glow = useSharedValue(0);

  useEffect(() => {
    const easing = Easing.inOut(Easing.ease);
    if (!breathing) return breath.set(withTiming(0, { duration: 150, reduceMotion }));
    breath.set(withRepeat(withTiming(1, { duration: BREATH_MS, easing }), -1, true, undefined, reduceMotion));
    return () => cancelAnimation(breath);
  }, [breath, breathing]);

  useEffect(() => {
    const timing = { duration: STIR_MS, easing: Easing.inOut(Easing.ease) };
    stir.set(
      checking
        ? withSequence(withTiming(-1, { ...timing, reduceMotion }), withTiming(0.6, { ...timing, reduceMotion }))
        : withTiming(0, { ...timing, reduceMotion }),
    );
    // The glow only fades, so it stays with reduced motion too
    glow.set(withTiming(checking ? 1 : 0, { duration: STIR_MS, reduceMotion: ReduceMotion.Never }));
  }, [stir, glow, checking]);

  const shake = useCallback(() => {
    const steps = SHAKE.map((angle) => withTiming(angle, { duration: SHAKE_STEP_MS, reduceMotion }));
    turn.set(withSequence(...steps));
  }, [turn]);

  const style = useAnimatedStyle(() => {
    const lift = breath.get() * 2 + Math.abs(stir.get()) * 4;
    return {
      transform: [
        { translateY: `${-lift}%` },
        { rotate: `${turn.get() + stir.get() * 3}deg` },
        { scale: 1 + breath.get() * 0.018 },
      ],
    };
  });
  return { style, glow, shake };
}
