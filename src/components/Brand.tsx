import { Image, Text, View } from 'react-native';

import head from '../../assets/suudo/head.webp';
import { fonts } from '@/theme/fonts';
import { useTheme } from '@/theme/useTheme';
import { type BrandProps } from '@/types/components';

/** Height of the picture for its width. */
const HEAD_SHAPE = 159 / 226;

/** Suudo's head and the name. */
export function Brand({ color, small = false }: BrandProps) {
  const { colors, text } = useTheme();
  const fontSize = small ? text.page * 0.96 : text.brand;
  const width = fontSize * 1.8;
  return (
    <View accessible accessibilityLabel="PiOS" style={{ flexDirection: 'row', alignItems: 'center', gap: fontSize * 0.42 }}>
      <Image source={head} style={{ width, height: width * HEAD_SHAPE }} />
      <Text style={{ color: color ?? colors.text, fontFamily: fonts.brand, fontSize, letterSpacing: fontSize * -0.03 }}>PiOS</Text>
    </View>
  );
}
