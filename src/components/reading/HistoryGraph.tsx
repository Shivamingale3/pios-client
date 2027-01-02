import { useState } from 'react';
import { type GestureResponderEvent, useWindowDimensions, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { graphLines } from '@/services/graph';
import { useTheme } from '@/theme/useTheme';
import { type HistoryGraphProps } from '@/types/reading';

const QUARTERS = 'M25 0V100M50 0V100M75 0V100M0 100H100';

/** The line of a reading. A finger on it picks a moment. */
export function HistoryGraph({ points, top, limit, color, label, onPick }: HistoryGraphProps) {
  const { colors, unit } = useTheme();
  const { height } = useWindowDimensions();
  const [width, setWidth] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const last = points.length - 1;

  const pick = ({ nativeEvent }: GestureResponderEvent) => {
    if (width === 0) return;
    const index = Math.round(Math.min(1, Math.max(0, nativeEvent.locationX / width)) * last);
    setPicked(index);
    onPick(points[index] ?? null);
  };
  const letGo = () => {
    setPicked(null);
    onPick(null);
  };

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={label}
      onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
      onStartShouldSetResponder={() => true}
      onResponderGrant={pick}
      onResponderMove={pick}
      onResponderRelease={letGo}
      onResponderTerminate={letGo}
      style={{ height: height * 0.21, marginVertical: unit * 2 }}
    >
      {/* So that a touch is measured from the graph itself */}
      <View style={{ flex: 1, pointerEvents: 'none' }}>
        <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
          <Path d={QUARTERS} stroke={colors.line} strokeWidth={1} vectorEffect="non-scaling-stroke" />
          {graphLines(points, top).map(({ line, area }) => [
            <Path key={`${line}-area`} d={area} fill={color} opacity={0.14} />,
            <Path key={line} d={line} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />,
          ])}
          {limit !== null && (
            <Path
              d={`M0 ${100 - (limit / top) * 100}H100`}
              stroke={colors.limit}
              strokeWidth={1.2}
              strokeDasharray={[4, 3]}
              vectorEffect="non-scaling-stroke"
            />
          )}
        </Svg>
        {picked !== null && (
          <View style={{ position: 'absolute', top: 0, bottom: 0, left: `${(picked / last) * 100}%`, width: 1.5, backgroundColor: colors.text }} />
        )}
      </View>
    </View>
  );
}
