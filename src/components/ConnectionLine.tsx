import { Layers, Wifi, X } from 'lucide-react-native';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Label } from './Label';
import { brandIcons } from '@/theme/brandIcons';
import { useTheme } from '@/theme/useTheme';
import { type ConnectionLineProps, type LinkState } from '@/types/components';

const POINTS = [
  { key: 'internet', name: 'Internet' },
  { key: 'tailscale', name: 'Tailscale' },
  { key: 'pi', name: 'Pi' },
  { key: 'pios', name: 'PiOS' },
] as const;

const SPOKEN: Record<LinkState, string> = { good: 'connected', bad: 'not connected', unknown: 'unknown' };

type PointKey = (typeof POINTS)[number]['key'];

function PointIcon({ point, color, size }: { point: PointKey; color: string; size: number }) {
  if (point === 'internet') return <Wifi color={color} size={size} />;
  if (point === 'pios') return <Layers color={color} size={size} />;
  return (
    <Svg viewBox="0 0 24 24" width={size} height={size}>
      <Path d={point === 'pi' ? brandIcons.raspberryPi : brandIcons.tailscale} fill={color} />
    </Svg>
  );
}

/** The way from this phone to PiOS, on its own card (decision 28). */
export function ConnectionLine({ states }: ConnectionLineProps) {
  const { colors, unit } = useTheme();
  const colorOf: Record<LinkState, string> = { good: colors.good, bad: colors.bad, unknown: colors.outline };
  const size = unit * 8;
  return (
    <View
      accessible
      accessibilityLabel={`Connection: ${POINTS.map(({ key, name }) => `${name} ${SPOKEN[states[key]]}`).join(', ')}`}
      style={{ flexDirection: 'row', padding: unit * 2.5, borderRadius: unit * 5, backgroundColor: colors.card }}
    >
      {POINTS.map(({ key, name }, index) => {
        const color = colorOf[states[key]];
        return (
          <View key={key} style={{ flex: 1, alignItems: 'center', gap: unit }}>
            {index > 0 && (
              <View
                style={{
                  position: 'absolute',
                  top: size / 2,
                  right: '50%',
                  width: '100%',
                  paddingHorizontal: size / 2,
                }}
              >
                <View style={{ height: unit * 0.4, backgroundColor: color }} />
              </View>
            )}
            <View
              style={{
                width: size,
                height: size,
                borderRadius: size,
                borderWidth: unit * 0.4,
                borderColor: color,
                backgroundColor: colors.card,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {states[key] === 'bad' ? (
                <X color={color} size={size * 0.5} />
              ) : (
                <PointIcon point={key} color={colors.text} size={size * 0.5} />
              )}
            </View>
            <Label kind="strong">{name}</Label>
          </View>
        );
      })}
    </View>
  );
}
