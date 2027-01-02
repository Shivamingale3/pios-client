import { Path, Rect } from 'react-native-svg';

import { SceneFrame } from './SceneFrame';
import { memory, memorySize } from '@/services/amounts';
import { useTheme } from '@/theme/useTheme';
import { type SceneProps } from '@/types/drawings';

const BOX = { width: 220, height: 142 };
const CELLS = 64;
const IN_A_ROW = 16;

/** A memory stick whose cells fill up. */
export function MemoryScene({ readings, color, soft }: SceneProps) {
  const { colors } = useTheme();
  const { usedBytes, totalBytes } = readings.memory;
  const used = Math.round((usedBytes / totalBytes) * CELLS);
  return (
    <SceneFrame
      amount={{ value: memory(usedBytes).value, unit: `of ${memorySize(totalBytes)} GB` }}
      text="Used memory"
      box={BOX}
      color={color}
      soft={soft}
    >
      <Path d="M8 22h204a6 6 0 0 1 6 6v34a8 8 0 0 0 0 16v44H2V78a8 8 0 0 0 0-16V28a6 6 0 0 1 6-6Z" fill="#0c2b26" />
      {Array.from({ length: CELLS }, (_, index) => {
        const column = index % IN_A_ROW;
        const filled = index < used;
        return (
          <Rect
            key={index}
            x={13 + column * 11.6 + Math.floor(column / 4) * 3.4}
            y={32 + Math.floor(index / IN_A_ROW) * 20}
            width={9.6}
            height={16}
            rx={2.5}
            fill={filled ? colors.reading.memory : 'none'}
            stroke={filled ? undefined : '#4b7a71'}
            strokeWidth={filled ? 0 : 1.3}
          />
        );
      })}
      <Path d="M10 130h86M110 130h100" stroke={soft} strokeWidth={12} strokeDasharray={[5, 3.5]} />
    </SceneFrame>
  );
}
