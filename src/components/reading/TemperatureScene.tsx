import { G, Path, Rect } from 'react-native-svg';

import { DrawnText } from './DrawnText';
import { SceneFrame } from './SceneFrame';
import { celsius } from '@/services/amounts';
import { sensorOf } from '@/services/readingInfo';
import { heatColor } from '@/theme/heat';
import { type TemperatureSceneProps } from '@/types/drawings';

const BOX = { width: 220, height: 164 };
const INK = '#33120a';
const degrees = (value: number | null) => (value === null ? '–' : `${Math.round(value)}°`);

/** The Pi's board with its chip, and the disk below it, each in the colour of its warmth. */
export function TemperatureScene({ readings, series, color, soft }: TemperatureSceneProps) {
  const sensor = readings.sensors.find((one) => one.series === series);
  const disk = readings.disks.map((one) => sensorOf(one, readings)).find((one) => one !== undefined);
  const now = sensor?.celsius ?? null;
  return (
    <SceneFrame
      amount={now === null ? { value: '–', unit: '' } : celsius(now)}
      text={now === null ? 'Not found' : `${sensor?.name ?? ''} temperature`}
      box={BOX}
      color={color}
      soft={soft}
    >
      <Rect x={2} y={4} width={216} height={88} rx={12} fill="#2c6b48" />
      <Path d="M76 34h16M76 48h16M76 62h16M148 40h18M148 56h18" stroke="#7fb795" strokeWidth={3} />
      <Rect x={172} y={14} width={42} height={30} rx={4} fill="#c9d2d0" />
      <Rect x={172} y={52} width={42} height={30} rx={4} fill="#c9d2d0" />
      <Rect x={12} y={16} width={64} height={64} rx={8} fill={heatColor(now)} />
      <DrawnText x={44} y={44} size={17} color={INK}>{sensor?.name ?? ''}</DrawnText>
      <DrawnText x={44} y={65} size={18} color={INK}>{degrees(now)}</DrawnText>
      {disk && (
        <G>
          <Path
            d="M8 102h106a6 6 0 0 1 6 6v14a7 7 0 0 0 0 14v14a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6v-42a6 6 0 0 1 6-6Z"
            fill={heatColor(disk.celsius)}
          />
          <DrawnText x={58} y={125} size={17} color={INK}>{disk.name}</DrawnText>
          <DrawnText x={58} y={146} size={18} color={INK}>{degrees(disk.celsius)}</DrawnText>
        </G>
      )}
    </SceneFrame>
  );
}
