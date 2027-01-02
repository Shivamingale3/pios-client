import { Circle, G, Text } from 'react-native-svg';

import { fonts } from '@/theme/fonts';
import { pebbleScreenColors as colors } from '@/theme/pebbleColors';
import { type PebbleFaceTextProps } from '@/types/pebble';

const words = { fontFamily: fonts.strong, fill: colors.text };

/** The words on the drawn Pi's screen. */
export function PebbleFaceText({ face: { kind, seen } }: PebbleFaceTextProps) {
  if (kind === 'unreachable') {
    return (
      <G>
        <Text {...words} x="150" y={seen ? 125 : 149} fontSize={seen ? 15 : 20} fill={colors.muted} textAnchor="middle">
          {seen ? 'Last seen' : 'No answer'}
        </Text>
        {seen && (
          <Text {...words} x="150" y="166" fontSize="38" textAnchor="middle">
            {seen}
          </Text>
        )}
      </G>
    );
  }
  return (
    <G>
      <Circle cx="86" cy="109" r="5" fill={kind === 'connected' ? colors.good : colors.busy} />
      <Text {...words} x="97" y="114.5" fontSize="15">
        {kind === 'connected' ? 'Connected' : 'Connecting…'}
      </Text>
      {seen && (
        <Text {...words} x="81" y="167" fontSize="44">
          {seen}
        </Text>
      )}
    </G>
  );
}
