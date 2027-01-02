import { useCallback, useEffect } from 'react';
import {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { type LockMotion } from '@/types/lock';

const STIR_MS = 380;
const SHAKE = [-9, 8, -5, 3, 0] as const;
const SHAKE_STEP_MS = 78;

/** How the sleeping Suudo moves as a whole: it stirs while the phone checks a face or fingerprint, and
 * shakes at a wrong PIN. */
export function useLockMotion({ checking }: { checking: boolean }): LockMotion {
  const stir = useSharedValue(0);
  const turn = useSharedValue(0);

  useEffect(() => {
    const timing = { duration: STIR_MS, easing: Easing.inOut(Easing.ease) };
    stir.set(
      checking
        ? withSequence(withTiming(-1, timing), withTiming(0.6, timing))
        : withTiming(0, timing),
    );
  }, [stir, checking]);

  const shake = useCallback(() => {
    const steps = SHAKE.map((angle) => withTiming(angle, { duration: SHAKE_STEP_MS }));
    turn.set(withSequence(...steps));
  }, [turn]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: `${-Math.abs(stir.get()) * 4}%` }, { rotate: `${turn.get() + stir.get() * 3}deg` }],
  }));
  return { style, shake };
}
