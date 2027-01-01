import { TextInput, View } from 'react-native';

import { Label } from './Label';
import { fonts } from '@/theme/fonts';
import { useTheme } from '@/theme/useTheme';
import { type FieldProps } from '@/types/components';

const INPUT_TEXT = 16; // below this, iPhones zoom in on the field

export function Field({ label, action, ...input }: FieldProps) {
  const { colors, unit, tap, text } = useTheme();
  return (
    <View style={{ gap: unit * 1.5 }}>
      <Label kind="strong">{label}</Label>
      <View style={{ flexDirection: 'row', gap: unit * 2 }}>
        <TextInput
          {...input}
          accessibilityLabel={label}
          placeholderTextColor={colors.muted}
          style={{
            flex: 1,
            minHeight: tap,
            paddingHorizontal: unit * 3,
            borderWidth: 1,
            borderColor: colors.outline,
            borderRadius: unit * 3,
            backgroundColor: colors.card,
            color: colors.text,
            fontFamily: fonts.regular,
            fontSize: Math.max(INPUT_TEXT, text.body),
          }}
        />
        {action}
      </View>
    </View>
  );
}
