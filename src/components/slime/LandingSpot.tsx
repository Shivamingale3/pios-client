import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { useLanding } from '@/state/LandingProvider';
import { type LandingSpotProps } from '@/types/slime';

/** Where the slime from the lock screen lands. Its own one waits out of sight until then. */
export function LandingSpot({ children }: LandingSpotProps) {
  const { spot, taken } = useLanding();
  const waiting = useAnimatedStyle(() => ({ opacity: taken.get() ? 0 : 1 }));
  return (
    <Animated.View ref={spot} collapsable={false} style={waiting}>
      {children}
    </Animated.View>
  );
}
