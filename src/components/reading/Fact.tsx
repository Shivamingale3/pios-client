import { View } from 'react-native';

import { Label } from '@/components/Label';
import { useTheme } from '@/theme/useTheme';
import { type FactProps } from '@/types/reading';

/** A small card with one more number. Two stand beside each other. */
export function Fact({ icon: Icon, value, name }: FactProps) {
  const { colors, unit } = useTheme();
  const size = unit * 9.4;
  return (
    <View
      accessible
      style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: unit * 2.8, padding: unit * 2.6, borderRadius: unit * 5, backgroundColor: colors.card }}
    >
      <View style={{ width: size, height: size, borderRadius: unit * 2.9, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.raised }}>
        <Icon color={colors.text} size={unit * 4.8} />
      </View>
      <View style={{ flex: 1 }}>
        <Label kind="strong">{value}</Label>
        <Label kind="small" color={colors.muted}>
          {name}
        </Label>
      </View>
    </View>
  );
}
