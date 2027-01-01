import { Text, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { fonts } from '@/theme/fonts';
import { useTheme } from '@/theme/useTheme';
import { type BrandProps } from '@/types/components';

export function Brand({ color, behind }: BrandProps) {
  const { colors, text } = useTheme();
  const ink = color ?? colors.text;
  const size = text.brand * 1.5;
  return (
    <View accessible accessibilityLabel="PiOS" style={{ flexDirection: 'row', alignItems: 'center', gap: text.brand * 0.42 }}>
      <Svg viewBox="0 0 32 32" width={size} height={size}>
        <Path d="M8 4h16l4 7v14a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V11Z" fill={ink} />
        <Rect x="8" y="13" width="16" height="11" rx="2" fill={behind ?? colors.background} />
        <Path
          d="M12 21v-4.5h8V21M10.8 16.5h10.4"
          fill="none"
          stroke={ink}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
      <Text style={{ color: ink, fontFamily: fonts.brand, fontSize: text.brand }}>PiOS</Text>
    </View>
  );
}
