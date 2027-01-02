import { View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { pulseAt } from '@/services/lightPulse';
import { useTheme } from '@/theme/useTheme';
import { type ConnectionWireProps } from '@/types/connection';

/** The line from one point to the next, with the light that runs along it. As wide as its parent. */
export function ConnectionWire({ clock, index, color, flowing }: ConnectionWireProps) {
  const { unit } = useTheme();
  const length = unit * 4;
  const thickness = unit;
  const light = useAnimatedStyle(() => {
    const along = pulseAt(clock.get(), index);
    return { opacity: along === null ? 0 : 1, transform: [{ translateX: `${(along ?? 0) * 100}%` }] };
  });
  return (
    <View style={{ height: thickness, justifyContent: 'center', overflow: 'hidden' }}>
      <View style={{ height: unit * 0.5, backgroundColor: color, opacity: flowing ? 0.42 : 1 }} />
      {flowing && (
        <Animated.View style={[{ position: 'absolute', width: '100%', height: thickness }, light]}>
          <View style={{ marginLeft: -length, width: length, height: thickness, borderRadius: thickness, backgroundColor: color }} />
        </Animated.View>
      )}
    </View>
  );
}
