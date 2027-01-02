import Animated, { useAnimatedProps } from 'react-native-reanimated';
import Svg, { Ellipse, Rect } from 'react-native-svg';

import { PEBBLE_BOX, PEBBLE_SHAPE, PebbleCase } from './PebbleCase';
import { pebbleScreenColors } from '@/theme/pebbleColors';
import { type SleepingPebbleProps } from '@/types/pebble';

const AnimatedEllipse = Animated.createAnimatedComponent(Ellipse);

/** The drawn Pi with its screen and light off. Nothing on it is about the real one. */
export function SleepingPebble({ filled, glow }: SleepingPebbleProps) {
  const animatedProps = useAnimatedProps(() => ({ strokeOpacity: glow.get() }));
  return (
    <Svg viewBox={PEBBLE_BOX} style={{ width: '100%', aspectRatio: PEBBLE_SHAPE }}>
      <PebbleCase look="asleep" lit={false}>
        {Array.from({ length: filled }, (_, index) => (
          <Rect key={index} x={86 + index * 22} y="134" width="17" height="18" rx="4" fill={pebbleScreenColors.pin} />
        ))}
      </PebbleCase>
      <AnimatedEllipse
        cx="232"
        cy="54"
        rx="11"
        ry="6.4"
        fill="none"
        stroke="#ffffff"
        strokeWidth="3.4"
        animatedProps={animatedProps}
      />
    </Svg>
  );
}
