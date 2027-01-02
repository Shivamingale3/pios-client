import { Text } from 'react-native-svg';

import { fonts } from '@/theme/fonts';
import { type DrawnTextProps } from '@/types/drawings';

/** Words inside a drawing. */
export function DrawnText({ x, y, size, color, start = false, children }: DrawnTextProps) {
  return (
    <Text x={x} y={y} fontSize={size} fontFamily={fonts.strong} textAnchor={start ? 'start' : 'middle'} fill={color}>
      {children}
    </Text>
  );
}
