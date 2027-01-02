import Svg, { Path, Rect } from 'react-native-svg';

import { Fill } from './Fill';
import { useTheme } from '@/theme/useTheme';
import { type CpuDrawingProps } from '@/types/drawings';

const SIDE = 60;
const TOP = 4;
const TALL = 52;

/** One bar for each core. */
export function CpuDrawing({ cores, color }: CpuDrawingProps) {
  const { colors } = useTheme();
  const step = (SIDE - 8) / cores.length;
  const width = step * 0.7;
  const left = (index: number) => 4 + index * step + (step - width) / 2;
  return (
    <Svg width="100%" height="100%" viewBox={`0 0 ${SIDE} ${SIDE}`}>
      {cores.map((_, index) => (
        <Rect key={index} x={left(index)} y={TOP} width={width} height={TALL} rx={width / 2} fill={colors.raised} />
      ))}
      {cores.map((percent, index) => (
        <Fill key={index} x={left(index)} y={TOP} width={width} height={TALL} radius={3} share={percent / 100} color={color} />
      ))}
      <Path d="M3 14.4h54" stroke={colors.mark} strokeWidth={2.4} strokeLinecap="round" strokeDasharray={[2, 4.3]} />
    </Svg>
  );
}
