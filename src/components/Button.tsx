import { ActivityIndicator, Pressable } from 'react-native';

import { Label } from './Label';
import { useTheme } from '@/theme/useTheme';
import { type ButtonProps } from '@/types/components';

export function Button({ title, onPress, quiet = false, plain = false, disabled = false, busy = false }: ButtonProps) {
  const { colors, unit, tap } = useTheme();
  const color = quiet || plain ? colors.text : colors.onButton;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || busy, busy }}
      disabled={disabled || busy}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: tap,
        paddingHorizontal: unit * 4,
        paddingVertical: unit * 2,
        borderRadius: unit * 2.4,
        borderWidth: unit * 0.28,
        borderColor: plain ? 'transparent' : quiet ? colors.outline : colors.button,
        backgroundColor: plain ? 'transparent' : quiet ? colors.raised : colors.button,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: unit * 2,
        opacity: disabled ? 0.55 : pressed ? 0.75 : 1,
      })}
    >
      {busy && <ActivityIndicator color={color} />}
      <Label kind="strong" color={color} center>
        {title}
      </Label>
    </Pressable>
  );
}
