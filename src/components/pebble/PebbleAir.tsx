import { useEffect } from 'react';
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedProps,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { Path } from 'react-native-svg';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const LINES = [116, 140, 164] as const;
const DASH = 9;
const GAP = 60;
const ROUND_MS = 1300;

function AirLine({ y, delay, color }: { y: number; delay: number; color: string }) {
  const moved = useSharedValue(delay);
  useEffect(() => {
    const timing = { duration: ROUND_MS, easing: Easing.linear };
    moved.set(withRepeat(withTiming(delay + 1, timing), -1, false, undefined, ReduceMotion.System));
  }, [moved, delay]);
  const animatedProps = useAnimatedProps(() => ({ strokeDashoffset: -(moved.get() * (DASH + GAP)) }));
  return (
    <AnimatedPath
      d={`M268 ${y}h34`}
      stroke={color}
      strokeWidth="3"
      strokeLinecap="round"
      strokeDasharray={[DASH, GAP]}
      animatedProps={animatedProps}
    />
  );
}

/** Air leaving the fan, at the right of the case. */
export function PebbleAir({ color }: { color: string }) {
  return LINES.map((y, index) => <AirLine key={y} y={y} delay={-index * 0.3} color={color} />);
}
