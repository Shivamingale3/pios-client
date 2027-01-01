import { ChevronLeft } from 'lucide-react-native';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Label } from './Label';
import { tints } from '@/theme/colors';
import { useTheme } from '@/theme/useTheme';
import { type HeroProps } from '@/types/components';

/** The coloured block at the top of a screen, with its title and a back button. */
export function Hero({ title, tint, onBack }: HeroProps) {
  const { scheme, unit, tap, edge } = useTheme();
  const insets = useSafeAreaInsets();
  const { block, text } = tints[scheme][tint];
  return (
    <View
      style={{
        backgroundColor: block,
        paddingTop: insets.top + unit * 2.4,
        paddingBottom: unit * 2.4,
        paddingHorizontal: edge,
        borderBottomLeftRadius: unit * 9,
        borderBottomRightRadius: unit * 9,
        flexDirection: 'row',
        alignItems: 'center',
      }}
    >
      {onBack && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={onBack}
          style={{ width: tap, height: tap, justifyContent: 'center' }}
        >
          <ChevronLeft color={text} size={unit * 6} />
        </Pressable>
      )}
      <View style={{ flex: 1, minHeight: tap, justifyContent: 'center' }}>
        <Label kind="title" color={text}>
          {title}
        </Label>
      </View>
    </View>
  );
}
