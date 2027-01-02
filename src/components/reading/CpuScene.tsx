import { ClipPath, Defs, G, Path, Rect } from 'react-native-svg';

import { DrawnText } from './DrawnText';
import { SceneFrame } from './SceneFrame';
import { Fill } from '@/components/drawings/Fill';
import { percent } from '@/services/amounts';
import { useTheme } from '@/theme/useTheme';
import { type SceneProps } from '@/types/drawings';

const BOX = { width: 220, height: 164 };
const IN_WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
const PINS = 'M42 6v152M66 6v152M90 6v152M130 6v152M154 6v152M178 6v152M12 32h196M12 56h196M12 108h196M12 132h196';
/** Inside of the chip. */
const LEFT = 31;
const TOP = 23;
const WIDE = 158;
const TALL = 118;
const GAP = 6;

/** The processor from above, with its cores filling up. */
export function CpuScene({ readings, color, soft }: SceneProps) {
  const { colors } = useTheme();
  const { cores, percent: all } = readings.cpu;
  const columns = cores.length <= 4 ? 2 : 4;
  const rows = Math.ceil(cores.length / columns);
  const width = (WIDE - GAP * (columns - 1)) / columns;
  const height = (TALL - GAP * (rows - 1)) / rows;
  const large = columns === 2 && rows <= 2;
  return (
    <SceneFrame amount={percent(all)} text={`Across ${IN_WORDS[cores.length] ?? cores.length} cores.`} box={BOX} color={color} soft={soft}>
      <Path d={PINS} stroke={colors.reading.cpu} strokeWidth={6} strokeLinecap="round" opacity={0.55} />
      <Rect x={22} y={14} width={176} height={136} rx={16} fill="#0d1a30" />
      {cores.map((busy, index) => {
        const x = LEFT + (index % columns) * (width + GAP);
        const y = TOP + Math.floor(index / columns) * (height + GAP);
        const share = `${Math.round(busy)}%`;
        return (
          <G key={index}>
            <Defs>
              <ClipPath id={`core-${index}`}>
                <Rect x={x} y={y} width={width} height={height} rx={9} />
              </ClipPath>
            </Defs>
            <Rect x={x} y={y} width={width} height={height} rx={9} fill="#203352" />
            <G clipPath={`url(#core-${index})`}>
              <Fill x={x} y={y} width={width} height={height} share={busy / 100} color="#4d8df0" />
            </G>
            {large && (
              <DrawnText x={x + 10} y={y + 22} size={15} color="#ffffffd9" start>
                {`Core ${index + 1}`}
              </DrawnText>
            )}
            <DrawnText x={large ? x + 10 : x + width / 2} y={large ? y + 46 : y + height / 2 + 5} size={large ? 21 : 13} color="#ffffff" start={large}>
              {share}
            </DrawnText>
          </G>
        );
      })}
    </SceneFrame>
  );
}
