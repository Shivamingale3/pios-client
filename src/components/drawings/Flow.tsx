import { useEffect } from 'react';
import Animated, { cancelAnimation, Easing, useAnimatedProps, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { Path } from 'react-native-svg';

import { type FlowProps } from '@/types/drawings';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const GAP = 10;
const STEP_MS = { down: 550, up: 1500 };

/** Dots that run along a line. */
export function Flow({ path, color, up = false, still }: FlowProps) {
  const offset = useSharedValue(0);
  useEffect(() => {
    offset.set(0);
    if (still) return;
    offset.set(withRepeat(withTiming(-GAP, { duration: STEP_MS[up ? 'up' : 'down'], easing: Easing.linear }), -1, false));
    return () => cancelAnimation(offset);
  }, [offset, still, up]);
  const animatedProps = useAnimatedProps(() => ({ strokeDashoffset: offset.get() }));
  return (
    <AnimatedPath
      d={path}
      fill="none"
      stroke={color}
      strokeWidth={5}
      strokeLinecap="round"
      strokeDasharray={[0.1, GAP - 0.1]}
      opacity={up ? 0.65 : 1}
      animatedProps={animatedProps}
    />
  );
}
