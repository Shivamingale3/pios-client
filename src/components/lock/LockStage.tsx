import { Pressable, useWindowDimensions, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { SlimeFigure } from '@/components/slime/SlimeFigure';
import { SLIME_UNITS } from '@/services/slimePose';
import { type LockStageProps } from '@/types/lock';

/** Wider than the drawing, so it can lean and shake without being cut at the sides. */
const WIDE = 450;

/** The dark room above the panel, with the slime peeking over the panel's edge. */
export function LockStage({ stageRef, slime, flight, label, onPress }: LockStageProps) {
  const { width, height } = useWindowDimensions();
  const unit = width / SLIME_UNITS;
  return (
    <View
      ref={stageRef}
      collapsable={false}
      onLayout={flight.onStage}
      style={{ flexGrow: 1, flexBasis: 0, minHeight: height * 0.14, width: '100%', zIndex: 1 }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessible={onPress !== undefined}
        disabled={!onPress}
        onPress={onPress}
        style={{ flex: 1 }}
      >
        <Animated.View
          style={[
            { position: 'absolute', bottom: 0, left: (width - WIDE * unit) / 2, transformOrigin: 'bottom', pointerEvents: 'none' },
            flight.slime,
          ]}
        >
          <SlimeFigure pose={slime.pose} unit={unit} wide={WIDE} tall={SLIME_UNITS} cut={SLIME_UNITS} />
        </Animated.View>
      </Pressable>
    </View>
  );
}
