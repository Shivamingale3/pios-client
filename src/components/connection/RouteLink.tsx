import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import { useTheme } from '@/theme/useTheme';
import { type RouteLinkProps } from '@/types/connection';

const FALL_MS = 1_800;

/** The line down to a point: a dot runs along it while it works, and it has gaps where it's broken. */
export function RouteLink({ look, color, indent }: RouteLinkProps) {
  const { unit } = useTheme();
  const height = unit * 5.5;
  const width = unit * 0.6;
  const dot = unit * 2;
  const works = look === 'good';
  const fall = useSharedValue(0);
  useEffect(() => {
    fall.set(0);
    if (!works) return;
    fall.set(withRepeat(withTiming(1, { duration: FALL_MS, easing: Easing.in(Easing.ease) }), -1, false));
    return () => cancelAnimation(fall);
  }, [fall, works]);
  const style = useAnimatedStyle(() => ({
    opacity: Math.min(1, Math.min(fall.get(), 1 - fall.get()) * 6),
    transform: [{ translateY: fall.get() * (height - dot) }],
  }));
  const pieces = look === 'bad' ? 3 : 1;
  return (
    <View style={{ height, width, marginLeft: indent - width / 2, justifyContent: 'space-between' }}>
      {Array.from({ length: pieces }, (_, index) => (
        <View key={index} style={{ height: look === 'bad' ? height / 5 : height, backgroundColor: color }} />
      ))}
      {works && (
        <Animated.View
          style={[{ position: 'absolute', top: 0, left: (width - dot) / 2, width: dot, height: dot, borderRadius: dot, backgroundColor: color }, style]}
        />
      )}
    </View>
  );
}
