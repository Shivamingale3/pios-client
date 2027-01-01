import { Check, Circle } from 'lucide-react-native';
import { ActivityIndicator, View } from 'react-native';

import { Card } from './Card';
import { Label } from './Label';
import { useTheme } from '@/theme/useTheme';
import { type StepListProps } from '@/types/components';

/** Names each step of something slow, and shows which one is running. */
export function StepList({ steps, current }: StepListProps) {
  const { colors, unit } = useTheme();
  const size = unit * 5;
  return (
    <Card>
      {steps.map((step, index) => (
        <View key={step} style={{ flexDirection: 'row', alignItems: 'center', gap: unit * 3, minHeight: unit * 9 }}>
          {index < current && <Check color={colors.good} size={size} />}
          {index === current && <ActivityIndicator color={colors.text} style={{ width: size }} />}
          {index > current && <Circle color={colors.outline} size={size} />}
          <Label kind="strong" color={index > current ? colors.muted : colors.text} live={index === current}>
            {step}
          </Label>
        </View>
      ))}
    </Card>
  );
}
