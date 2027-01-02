import { useEffect } from 'react';
import { View } from 'react-native';
import { cancelAnimation, Easing, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import { ConnectionPoint } from './ConnectionPoint';
import { ConnectionWire } from './ConnectionWire';
import { POINT_KEYS, pointLooks, PULSE_MS } from '@/services/lightPulse';
import { useTheme } from '@/theme/useTheme';
import { type ConnectionLineProps, type LinkState } from '@/types/components';
import { type PointKey } from '@/types/connection';

const NAMES: Record<PointKey, string> = { internet: 'Internet', tailscale: 'Tailscale', pi: 'Pi', pios: 'PiOS' };
const SPOKEN: Record<LinkState, string> = { good: 'connected', bad: 'not connected', unknown: 'unknown' };

/** The way from this phone to PiOS, on its own card (decision 28). A light runs along it, as far as the
 * connection really works (decision 73). */
export function ConnectionLine({ states }: ConnectionLineProps) {
  const { colors, unit } = useTheme();
  const clock = useSharedValue(0);
  const looks = pointLooks(states);
  const size = unit * 8;

  useEffect(() => {
    clock.set(withRepeat(withTiming(1, { duration: PULSE_MS, easing: Easing.linear }), -1, false));
    return () => cancelAnimation(clock);
  }, [clock]);

  return (
    <View
      accessible
      accessibilityLabel={`Connection: ${POINT_KEYS.map((key) => `${NAMES[key]} ${SPOKEN[states[key]]}`).join(', ')}`}
      style={{
        flexDirection: 'row',
        paddingHorizontal: unit,
        paddingTop: unit * 4,
        paddingBottom: unit * 3,
        borderRadius: unit * 5,
        backgroundColor: colors.card,
      }}
    >
      {POINT_KEYS.map((key, index) => {
        const before = POINT_KEYS[index - 1];
        const from = before && looks[before];
        const flowing = from === 'good' || from === 'checking';
        return (
          <View key={key} style={{ flex: 1 }}>
            {from && (
              <View style={{ position: 'absolute', top: (size - unit) / 2, right: '50%', width: '100%', paddingHorizontal: size / 2 }}>
                <ConnectionWire
                  clock={clock}
                  index={index - 1}
                  flowing={flowing}
                  color={from === 'good' ? colors.good : from === 'checking' ? colors.busy : colors.outline}
                />
              </View>
            )}
            <ConnectionPoint point={key} name={NAMES[key]} look={looks[key]} size={size} clock={clock} index={index} />
          </View>
        );
      })}
    </View>
  );
}
