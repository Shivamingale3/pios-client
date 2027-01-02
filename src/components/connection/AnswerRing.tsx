import { StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { pulseAt } from '@/services/lightPulse';
import { useTheme } from '@/theme/useTheme';
import { type AnswerRingProps } from '@/types/connection';

const GROWS = 0.72;

/** Opens around a point the moment the light reaches it. */
export function AnswerRing({ clock, index, color }: AnswerRingProps) {
  const { unit } = useTheme();
  const style = useAnimatedStyle(() => {
    const since = pulseAt(clock.get(), index) ?? 1;
    const open = 1 - (1 - since) ** 2;
    return { opacity: 1 - open, transform: [{ scale: 1 + GROWS * open }] };
  });
  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, { borderRadius: unit * 8, borderWidth: unit * 0.5, borderColor: color }, style]}
    />
  );
}
