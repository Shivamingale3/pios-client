import { useEffect } from 'react';
import Animated, { Easing, useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import { Rect } from 'react-native-svg';

import { type FillProps } from '@/types/drawings';

const AnimatedRect = Animated.createAnimatedComponent(Rect);
const MOVE_MS = 900;

/** A bar that fills from below, and glides to each new value. */
export function Fill({ x, y, width, height, radius = 0, share, color }: FillProps) {
  const full = Math.min(1, Math.max(0, share));
  const now = useSharedValue(full);
  useEffect(() => now.set(withTiming(full, { duration: MOVE_MS, easing: Easing.bezier(0.2, 0.8, 0.2, 1) })), [full, now]);
  const animatedProps = useAnimatedProps(() => ({ y: y + height * (1 - now.get()), height: height * now.get() }));
  return <AnimatedRect x={x} width={width} rx={radius} fill={color} animatedProps={animatedProps} />;
}
