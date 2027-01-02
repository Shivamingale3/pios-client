import { X } from 'lucide-react-native';
import { View } from 'react-native';

import { PointIcon } from './PointIcon';
import { RouteLink } from './RouteLink';
import { Label } from '@/components/Label';
import { POINT_KEYS, pointLooks, POINT_NAMES } from '@/services/lightPulse';
import { useTheme } from '@/theme/useTheme';
import { type ConnectionRouteProps, type PointKey, type PointLook } from '@/types/connection';

const BROKEN: Record<PointKey, string> = { internet: 'Offline', tailscale: 'Off', pi: 'Offline', pios: 'No answer' };
const WORKING: Record<PointKey, string> = { internet: 'Connected', tailscale: 'Connected', pi: 'On', pios: 'Answering' };

function noteOf(point: PointKey, look: PointLook, answerMs: number | null): string {
  if (look === 'bad') return BROKEN[point];
  if (look === 'dim') return 'Can’t tell';
  if (look === 'checking') return 'Checking';
  return point === 'pios' && answerMs !== null ? `Answered in ${answerMs} ms` : WORKING[point];
}

/** The way to PiOS from top to bottom, with a word about each point. */
export function ConnectionRoute({ states, answerMs }: ConnectionRouteProps) {
  const { colors, unit } = useTheme();
  const looks = pointLooks(states);
  const size = unit * 12;
  const colorOf = { good: colors.good, bad: colors.bad, dim: colors.outline, checking: colors.busy };
  return (
    <View style={{ paddingTop: unit * 3 }}>
      {POINT_KEYS.map((point, index) => {
        const look = looks[point];
        const color = colorOf[look];
        const sign = { color: look === 'dim' ? colors.muted : look === 'bad' ? colors.card : colors.text, size: size * 0.45 };
        return (
          <View key={point}>
            {index > 0 && <RouteLink look={look} color={color} indent={size / 2} />}
            <View accessible style={{ flexDirection: 'row', alignItems: 'center', gap: unit * 4.5 }}>
              <View
                style={{
                  width: size,
                  height: size,
                  borderRadius: size,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderWidth: unit * 0.6,
                  borderStyle: look === 'dim' ? 'dashed' : 'solid',
                  borderColor: color,
                  backgroundColor: look === 'bad' ? color : colors.card,
                }}
              >
                {look === 'bad' ? <X {...sign} /> : <PointIcon point={point} {...sign} />}
              </View>
              <View style={{ flex: 1 }}>
                <Label kind="strong">{POINT_NAMES[point]}</Label>
                <Label kind="small" color={look === 'bad' ? colors.bad : colors.muted}>
                  {noteOf(point, look, answerMs)}
                </Label>
              </View>
            </View>
          </View>
        );
      })}
    </View>
  );
}
