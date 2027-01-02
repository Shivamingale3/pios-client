import { ChevronLeft } from 'lucide-react-native';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconButton } from './IconButton';
import { Label } from './Label';
import { tints } from '@/theme/colors';
import { useTheme } from '@/theme/useTheme';
import { type HeroProps } from '@/types/components';

/** The coloured block at the top of a screen, with its title and a back button. */
export function Hero({ title, tint, onBack, page = false, right, children }: HeroProps) {
  const { scheme, unit, tap, edge } = useTheme();
  const insets = useSafeAreaInsets();
  const { block, text } = tints[scheme][tint];
  return (
    <View
      style={{
        backgroundColor: block,
        paddingTop: insets.top + unit * 2.4,
        paddingBottom: unit * (children ? 5 : 2.4),
        paddingHorizontal: edge,
        borderBottomLeftRadius: unit * 9,
        borderBottomRightRadius: unit * 9,
        gap: unit * 2.4,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: page ? unit * 2 : 0 }}>
        {onBack && <IconButton icon={ChevronLeft} label="Back" color={text} align="flex-start" onPress={onBack} />}
        <View style={{ flex: 1, minHeight: tap, justifyContent: 'center' }}>
          <Label kind={page ? 'page' : 'title'} color={text}>
            {title}
          </Label>
        </View>
        {right}
      </View>
      {children}
    </View>
  );
}
