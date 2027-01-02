import Svg, { Path, Rect } from 'react-native-svg';

import { Flow } from './Flow';
import { useTheme } from '@/theme/useTheme';
import { type NetworkDrawingProps } from '@/types/drawings';

/** One lane down and one up. */
export function NetworkDrawing({ color, still }: NetworkDrawingProps) {
  const { colors } = useTheme();
  return (
    <Svg width="100%" height="100%" viewBox="0 0 60 60">
      <Rect x={12} y={3} width={14} height={54} rx={7} fill={colors.raised} />
      <Rect x={34} y={3} width={14} height={54} rx={7} fill={colors.raised} />
      <Flow path="M19 10V40" color={color} still={still} />
      <Flow path="M41 50V21" color={color} still={still} up />
      <Path
        d="M14.8 44.5l4.2 5 4.2-5M36.8 15.5l4.2-5 4.2 5"
        fill="none"
        stroke={color}
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
