import { Pressable, useWindowDimensions } from 'react-native';
import Animated from 'react-native-reanimated';

import { Suudo } from '@/components/suudo/Suudo';
import { homeBox } from '@/services/suudoStage';
import { type LockMarkProps } from '@/types/lock';

/** How much larger than on Home, and its small version above the keypad. */
const LARGE = 1.75;
const SMALL = 1;

/** Suudo on the lock screen. It sleeps, and wakes up when the app is unlocked. */
export function LockMark({ small, deep, leaving, motion, markRef, flight, label, onPress }: LockMarkProps) {
  const { width, height } = useWindowDimensions();
  const place = homeBox(width, height);
  const size = small ? SMALL : LARGE;
  const box = { width: place.width * size, height: place.height * size };
  return (
    <Animated.View ref={markRef} collapsable={false} style={[box, flight.mark]}>
      <Animated.View style={[motion.style, { opacity: deep ? 0.42 : 1 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label}
          accessible={onPress !== undefined}
          disabled={!onPress}
          onPress={onPress}
          style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.94 : 1 }] })}
        >
          <Suudo act={leaving ? 'waking' : 'asleep'} box={box} />
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}
