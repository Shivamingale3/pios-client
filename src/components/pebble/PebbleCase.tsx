import { Ellipse, G, Path, Rect } from 'react-native-svg';

import { pebbleColors, pebbleScreenColors } from '@/theme/pebbleColors';
import { type PebbleCaseProps } from '@/types/pebble';

export const PEBBLE_BOX = '0 0 300 228';
/** Width divided by height. */
export const PEBBLE_SHAPE = 300 / 228;

/** The owner's case (decision 50). What is on its screen comes as children. */
export function PebbleCase({ look, lit, children }: PebbleCaseProps) {
  const { top, side, front, frame } = pebbleColors[look];
  return (
    <G>
      <Ellipse cx="150" cy="225" rx="128" ry="6" fill="#000000" opacity="0.2" />
      <Path d="M50 222h12M238 222h12" stroke="#1c2427" strokeWidth="7" strokeLinecap="round" />
      <Path d="M58 24H242L262 82H38Z" fill={top} stroke={top} strokeWidth="16" strokeLinejoin="round" />
      <Path d="M82 27H194L204 68H66Z" fill="#4a6b70" stroke="#4a6b70" strokeWidth="6" strokeLinejoin="round" />
      <Path d="M92 33H150L154 62H84Z" fill="#2c7a4b" />
      <Path d="M104 37H138L141 57H100Z" fill="#c3ccce" />
      <Ellipse cx="121" cy="47" rx="12" ry="7.5" fill="#39484c" />
      <Path d="M164 33H188L194 62H168Z" fill="#26393e" />
      <Path d="M168 40h21M169 47h22M170 54h23" stroke="#8fa5a8" strokeWidth="2" />
      <Ellipse cx="232" cy="55" rx="15" ry="9" fill="#b9c4c2" />
      <Ellipse cx="232" cy="54" rx="11" ry="6.4" fill="#8d9a99" stroke={lit ? '#ffffff' : '#69787a'} strokeWidth="3.4" />
      {lit && <Ellipse cx="232" cy="54" rx="19" ry="11.5" fill="#ffffff" opacity="0.4" />}
      <Rect x="30" y="78" width="240" height="141" rx="15" fill={side} />
      <Rect x="30" y="78" width="240" height="136" rx="15" fill={front} />
      <Rect x="65" y="85" width="170" height="116" rx="9" fill={frame} />
      <Path
        d="M104 209h12M124 209h12M144 209h12M164 209h12M184 209h12"
        stroke="#b4c0be"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <Rect x="70" y="90" width="160" height="106" rx="5" fill={pebbleScreenColors.glass} />
      {children}
    </G>
  );
}
