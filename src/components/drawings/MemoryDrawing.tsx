import { Fragment } from 'react';
import Svg, { Path, Rect } from 'react-native-svg';

import { useTheme } from '@/theme/useTheme';
import { type MemoryDrawingProps } from '@/types/drawings';

const CELLS = 8;
const WIDE = 9.4;

/** A memory stick with eight cells that fill up. */
export function MemoryDrawing({ usedBytes, totalBytes, color, behind }: MemoryDrawingProps) {
  const { colors } = useTheme();
  const filled = (usedBytes / totalBytes) * CELLS;
  return (
    <Svg width="100%" height="100%" viewBox="0 0 60 60">
      <Path d="M3 15h54v9a3.5 3.5 0 0 0 0 7v11H3V31a3.5 3.5 0 0 0 0-7Z" fill={colors.raised} />
      {Array.from({ length: CELLS }, (_, index) => {
        const x = 8.5 + (index % 4) * 11.2;
        const y = 18.5 + (index > 3 ? 10 : 0);
        const share = Math.min(1, Math.max(0, filled - index));
        return (
          <Fragment key={index}>
            <Rect x={x} y={y} width={WIDE} height={8} rx={1.6} fill={behind} />
            {share > 0 && <Rect x={x} y={y} width={WIDE * share} height={8} rx={1.6} fill={color} />}
          </Fragment>
        );
      })}
      <Path d="M7 46h17M30 46h23" stroke={colors.muted} strokeWidth={4} strokeDasharray={[2.4, 1.5]} />
    </Svg>
  );
}
