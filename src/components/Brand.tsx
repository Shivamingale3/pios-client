import { Text, View } from 'react-native';

import { LandingSpot } from './slime/LandingSpot';
import { SlimeMark } from './slime/SlimeMark';
import { fonts } from '@/theme/fonts';
import { useTheme } from '@/theme/useTheme';
import { type BrandProps } from '@/types/components';

/** The logo and the name. */
export function Brand({ color, landing = false }: BrandProps) {
  const { colors, text } = useTheme();
  return (
    <View accessible accessibilityLabel="PiOS" style={{ flexDirection: 'row', alignItems: 'center', gap: text.brand * 0.3 }}>
      {landing ? (
        <LandingSpot>
          <SlimeMark />
        </LandingSpot>
      ) : (
        <SlimeMark />
      )}
      <Text style={{ color: color ?? colors.text, fontFamily: fonts.brand, fontSize: text.brand }}>PiOS</Text>
    </View>
  );
}
