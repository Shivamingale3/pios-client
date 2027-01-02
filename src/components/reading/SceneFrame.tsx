import { Text, View } from 'react-native';
import Svg from 'react-native-svg';

import { Label } from '@/components/Label';
import { fonts } from '@/theme/fonts';
import { useTheme } from '@/theme/useTheme';
import { type SceneFrameProps } from '@/types/drawings';

/** The large number of a page, with its drawing beside it. */
export function SceneFrame({ amount, text, box, color, soft, children }: SceneFrameProps) {
  const { unit } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: unit * 3 }}>
      <View accessible style={{ width: '33%', gap: unit * 1.4 }}>
        <Text numberOfLines={1} adjustsFontSizeToFit style={{ color, fontFamily: fonts.strong, fontSize: unit * 9 }}>
          {amount.value}
          <Text style={{ fontSize: unit * 3.6 }}> {amount.unit}</Text>
        </Text>
        <Label kind="small" color={soft}>
          {text}
        </Label>
      </View>
      <View style={{ flex: 1, aspectRatio: box.width / box.height }}>
        <Svg width="100%" height="100%" viewBox={`0 0 ${box.width} ${box.height}`}>
          {children}
        </Svg>
      </View>
    </View>
  );
}
