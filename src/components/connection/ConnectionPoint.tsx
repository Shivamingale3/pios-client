import { X } from 'lucide-react-native';
import { View } from 'react-native';

import { AnswerRing } from './AnswerRing';
import { PointIcon } from './PointIcon';
import { Label } from '@/components/Label';
import { useTheme } from '@/theme/useTheme';
import { type ConnectionPointProps } from '@/types/connection';

/** One stop on the way to PiOS: its sign and its name. */
export function ConnectionPoint({ point, name, look, size, clock, index }: ConnectionPointProps) {
  const { colors, unit } = useTheme();
  const color = { good: colors.good, bad: colors.bad, dim: colors.outline, checking: colors.busy }[look];
  const sign = { color: colors.card, size: size * 0.58 };
  return (
    <View style={{ alignItems: 'center', gap: unit * 1.6 }}>
      <View
        style={{ width: size, height: size, borderRadius: size, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}
      >
        {(look === 'good' || look === 'checking') && <AnswerRing clock={clock} index={index} color={color} />}
        {look === 'bad' ? <X {...sign} /> : <PointIcon point={point} {...sign} />}
      </View>
      <Label kind="strong" color={look === 'dim' ? colors.muted : undefined}>
        {name}
      </Label>
    </View>
  );
}
