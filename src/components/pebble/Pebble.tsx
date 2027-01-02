import Svg from 'react-native-svg';

import { PebbleAir } from './PebbleAir';
import { PEBBLE_BOX, PEBBLE_SHAPE, PebbleCase } from './PebbleCase';
import { PebbleFaceText } from './PebbleFaceText';
import { useTheme } from '@/theme/useTheme';
import { type PebbleProps } from '@/types/pebble';

const SPOKEN = { connected: 'connected', connecting: 'connecting', unreachable: 'not answering' } as const;

/** The drawn Pi, as wide as its parent. Its light and fan are only on while the real one answers. */
export function Pebble({ face }: PebbleProps) {
  const { colors } = useTheme();
  const on = face?.kind === 'connected';
  return (
    <Svg
      viewBox={PEBBLE_BOX}
      style={{ width: '100%', aspectRatio: PEBBLE_SHAPE, overflow: 'visible' }}
      accessible={face !== null}
      accessibilityRole="image"
      accessibilityLabel={face ? `Your Pi, ${SPOKEN[face.kind]}` : undefined}
    >
      {on && <PebbleAir color={colors.text} />}
      <PebbleCase look="awake" lit={on}>
        {face && <PebbleFaceText face={face} />}
      </PebbleCase>
    </Svg>
  );
}
