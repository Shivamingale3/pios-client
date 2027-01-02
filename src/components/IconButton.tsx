import { Pressable } from 'react-native';

import { useTheme } from '@/theme/useTheme';
import { type IconButtonProps } from '@/types/components';

export function IconButton({ icon: Icon, label, color, align, onPress }: IconButtonProps) {
  const { unit, tap } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => ({ width: tap, height: tap, justifyContent: 'center', alignItems: align, opacity: pressed ? 0.7 : 1 })}
    >
      <Icon color={color} size={unit * 6} />
    </Pressable>
  );
}
