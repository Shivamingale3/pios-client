import { Text, View } from 'react-native';

import { Logo } from './Logo';
import { fonts } from '@/theme/fonts';
import { useTheme } from '@/theme/useTheme';
import { type BrandProps } from '@/types/components';

export function Brand({ color, behind }: BrandProps) {
  const { colors, text } = useTheme();
  const ink = color ?? colors.text;
  return (
    <View accessible accessibilityLabel="PiOS" style={{ flexDirection: 'row', alignItems: 'center', gap: text.brand * 0.42 }}>
      <Logo size={text.brand * 1.5} color={ink} behind={behind ?? colors.background} />
      <Text style={{ color: ink, fontFamily: fonts.brand, fontSize: text.brand }}>PiOS</Text>
    </View>
  );
}
