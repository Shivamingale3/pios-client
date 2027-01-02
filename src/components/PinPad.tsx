import { Delete } from 'lucide-react-native';
import { Pressable, Text, useWindowDimensions, View } from 'react-native';

import { PIN_LENGTH } from '@/services/appLock';
import { feelTap } from '@/services/haptics';
import { fonts } from '@/theme/fonts';
import { useTheme } from '@/theme/useTheme';
import { type PinPadProps } from '@/types/components';

const ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['', '0', 'delete'],
] as const;

export function PinDots({ entered }: { entered: number }) {
  const { colors, unit } = useTheme();
  const size = unit * 3;
  return (
    <View
      accessible
      accessibilityLabel={`${entered} of ${PIN_LENGTH} digits entered`}
      accessibilityLiveRegion="polite"
      style={{ flexDirection: 'row', justifyContent: 'center', gap: unit * 3, paddingVertical: unit * 2 }}
    >
      {Array.from({ length: PIN_LENGTH }, (_, index) => (
        <View
          key={index}
          style={{
            width: size,
            height: size,
            borderRadius: size,
            borderWidth: unit * 0.4,
            borderColor: colors.text,
            backgroundColor: index < entered ? colors.text : 'transparent',
          }}
        />
      ))}
    </View>
  );
}

export function PinPad({ onDigit, onDelete, disabled = false }: PinPadProps) {
  const { colors, unit, tap, text } = useTheme();
  const { height, width } = useWindowDimensions();
  const keyHeight = Math.max(tap, Math.min(height * 0.085, width * 0.17));
  return (
    <View style={{ gap: unit * 2, marginTop: 'auto' }}>
      {ROWS.map((row) => (
        <View key={row.join()} style={{ flexDirection: 'row', gap: unit * 2 }}>
          {row.map((key) =>
            key === '' ? (
              <View key={key} style={{ flex: 1 }} />
            ) : (
              <Pressable
                key={key}
                accessibilityRole="button"
                accessibilityLabel={key === 'delete' ? 'Delete last digit' : key}
                accessibilityState={{ disabled }}
                disabled={disabled}
                onPress={() => {
                  feelTap();
                  if (key === 'delete') onDelete();
                  else onDigit(key);
                }}
                style={({ pressed }) => ({
                  flex: 1,
                  height: keyHeight,
                  borderRadius: unit * 4,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: pressed ? colors.raised : colors.card,
                  opacity: disabled ? 0.55 : 1,
                })}
              >
                {key === 'delete' ? (
                  <Delete color={colors.text} size={text.digit} />
                ) : (
                  <Text style={{ color: colors.text, fontFamily: fonts.regular, fontSize: text.digit }}>{key}</Text>
                )}
              </Pressable>
            ),
          )}
        </View>
      ))}
    </View>
  );
}
