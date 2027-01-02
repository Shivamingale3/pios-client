import Svg, { Circle, Path } from 'react-native-svg';

import { Fill } from './Fill';
import { useTheme } from '@/theme/useTheme';
import { type ThermometerProps } from '@/types/drawings';

const TOP = 8;
const TALL = 34;
/** Where the limit's mark is, as a share of the way up. */
const LIMIT_AT = 0.88;

export function Thermometer({ celsius, hotAt, color }: ThermometerProps) {
  const { colors } = useTheme();
  return (
    <Svg width="100%" height="100%" viewBox="0 0 60 60">
      <Path d="M23 11a7 7 0 0 1 14 0v24.5a12 12 0 1 1-14 0Z" fill={colors.raised} />
      {celsius !== null && (
        <>
          <Circle cx={30} cy={45.5} r={8} fill={color} />
          <Fill x={27} y={TOP} width={6} height={TALL} radius={2.5} share={(celsius / hotAt) * LIMIT_AT} color={color} />
        </>
      )}
      <Path d="M43 17h4M43 24h4M43 31h4" stroke={colors.muted} strokeWidth={1.4} strokeLinecap="round" opacity={0.6} />
      <Path d="M41 12h9" stroke={colors.mark} strokeWidth={2.4} strokeLinecap="round" />
    </Svg>
  );
}
