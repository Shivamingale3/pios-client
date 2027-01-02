import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import { Label } from '@/components/Label';
import { clockTime } from '@/services/amounts';
import { useSharedConnection } from '@/state/ConnectionProvider';
import { useTheme } from '@/theme/useTheme';

const PULSE_MS = 1_250;

/** "Live", or from when the values are. */
export function LiveStamp({ color }: { color: string }) {
  const { unit } = useTheme();
  const { error, seenAt } = useSharedConnection();
  const size = unit * 2;
  const light = useSharedValue(1);
  useEffect(() => {
    light.set(withRepeat(withTiming(0.35, { duration: PULSE_MS }), -1, true));
    return () => cancelAnimation(light);
  }, [light]);
  const pulse = useAnimatedStyle(() => ({ opacity: light.get() }));
  if (error) return seenAt && <Label kind="small" color={color}>{`At ${clockTime(seenAt)}`}</Label>;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: unit * 1.6 }}>
      <Animated.View style={[{ width: size, height: size, borderRadius: size, backgroundColor: color }, pulse]} />
      <Label kind="small" color={color}>
        Live
      </Label>
    </View>
  );
}
