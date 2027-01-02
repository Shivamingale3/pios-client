import { View } from 'react-native';
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Defs, Path, RadialGradient, Stop } from 'react-native-svg';

import { slimeColors } from '@/theme/slimeColors';
import { type SlimeFigureProps, type SlimePose } from '@/types/slime';

/** The body's own drawing, with its top in the middle at `HALF`, `ABOVE`. */
const HALF = 180;
const ABOVE = 4;
const BODY_HEIGHT = 264;

/** PiOS's mascot, peeking over the lower edge of the window it's seen through. The body is drawn
 * once and only moved after that, which is what keeps it smooth. */
export function SlimeFigure({ pose, unit, wide, tall, cut }: SlimeFigureProps) {
  const body = useAnimatedStyle(() => {
    const { x, y, turn } = pose.get();
    return { transform: [{ translateX: x * unit }, { translateY: y * unit }, { rotate: `${turn}deg` }] };
  });
  return (
    <View style={{ width: wide * unit, height: tall * unit, overflow: 'hidden', pointerEvents: 'none' }}>
      <Animated.View
        style={[
          {
            position: 'absolute',
            left: (wide / 2 - HALF) * unit,
            top: (tall - cut - ABOVE) * unit,
            width: 2 * HALF * unit,
            height: BODY_HEIGHT * unit,
            transformOrigin: [HALF * unit, ABOVE * unit, 0],
          },
          body,
        ]}
      >
        <Svg width="100%" height="100%" viewBox={`${-HALF} ${-ABOVE} ${2 * HALF} ${BODY_HEIGHT}`}>
          <Defs>
            <RadialGradient id="body" gradientUnits="userSpaceOnUse" fx="-50" fy="-6" cx="0" cy="40" r="250">
              {slimeColors.body.map(([offset, color]) => (
                <Stop key={offset} offset={offset} stopColor={color} />
              ))}
            </RadialGradient>
          </Defs>
          <Path d="M-174 260C-159 78-113-4 14 0C126 4 165 115 170 260" fill="url(#body)" />
        </Svg>
        <Eye pose={pose} side="left" unit={unit} />
        <Eye pose={pose} side="right" unit={unit} />
      </Animated.View>
    </View>
  );
}

function Eye({ pose, side, unit }: { pose: SharedValue<SlimePose>; side: 'left' | 'right'; unit: number }) {
  const style = useAnimatedStyle(() => {
    const { x, y, width, height } = pose.get()[side];
    return {
      width: width * unit,
      height: height * unit,
      transform: [{ translateX: (x - width / 2) * unit }, { translateY: (y - height / 2) * unit }],
    };
  });
  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          left: HALF * unit,
          top: ABOVE * unit,
          borderRadius: 12 * unit,
          backgroundColor: slimeColors.eye,
        },
        style,
      ]}
    />
  );
}
