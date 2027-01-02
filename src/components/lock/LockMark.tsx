import { Pressable, StyleSheet, useWindowDimensions } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { Logo } from '@/components/Logo';
import { Pebble } from '@/components/pebble/Pebble';
import { SleepingPebble } from '@/components/pebble/SleepingPebble';
import { PIN_LENGTH } from '@/services/appLock';
import { pebbleFace } from '@/services/pebbleFace';
import { useSharedConnection } from '@/state/ConnectionProvider';
import { useTheme } from '@/theme/useTheme';
import { type LockMarkProps } from '@/types/lock';

/** Share of the screen's width and height, for each drawing and its small version above the keypad. */
const SIZES = {
  pi: { large: [0.85, 0.49], small: [0.47, 0.22] },
  logo: { large: [0.41, 0.23], small: [0.25, 0.14] },
} as const;
const SLEEPING_LOGO = 0.55;

/** The drawing on the lock screen. It sleeps, and wakes up when the app is unlocked. */
export function LockMark({ kind, small, deep, filled, leaving, motion, markRef, flight, label, onPress }: LockMarkProps) {
  const { width, height } = useWindowDimensions();
  const [ofWidth, ofHeight] = SIZES[kind][small ? 'small' : 'large'];
  return (
    <Animated.View
      ref={markRef}
      collapsable={false}
      style={[{ width: Math.min(width * ofWidth, height * ofHeight) }, flight.mark]}
    >
      <Animated.View style={[motion.style, { opacity: deep ? 0.42 : 1 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label}
          accessible={onPress !== undefined}
          disabled={!onPress}
          onPress={onPress}
          style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.94 : 1 }] })}
        >
          {kind === 'pi' ? (
            <WakingPebble filled={filled} leaving={leaving} motion={motion} flight={flight} />
          ) : (
            <WakingLogo filled={filled} flight={flight} />
          )}
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

function WakingPebble({ filled, leaving, motion, flight }: Pick<LockMarkProps, 'filled' | 'leaving' | 'motion' | 'flight'>) {
  const connection = useSharedConnection();
  const asleep = useAnimatedStyle(() => ({ opacity: 1 - flight.awake.get() }));
  const awake = useAnimatedStyle(() => ({ opacity: flight.awake.get() > 0 ? 1 : 0 }));
  return (
    <>
      {/* Ready from the start, so waking takes no time. Nothing about the real Pi before the app is open */}
      <Animated.View style={awake}>
        <Pebble face={leaving ? pebbleFace(connection) : null} />
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, asleep]}>
        <SleepingPebble filled={filled} glow={motion.glow} />
      </Animated.View>
    </>
  );
}

function WakingLogo({ filled, flight }: Pick<LockMarkProps, 'filled' | 'flight'>) {
  const { colors } = useTheme();
  const lit = SLEEPING_LOGO + (filled / PIN_LENGTH) * (1 - SLEEPING_LOGO);
  const style = useAnimatedStyle(() => ({ opacity: lit + flight.awake.get() * (1 - lit) }));
  return (
    <Animated.View style={style}>
      <Logo size="100%" color={colors.text} behind={colors.background} />
    </Animated.View>
  );
}
