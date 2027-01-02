import { ChevronLeft, Lock } from 'lucide-react-native';
import { Pressable } from 'react-native';
import Animated from 'react-native-reanimated';

import { Label } from '@/components/Label';
import { useTheme } from '@/theme/useTheme';
import { type LockHeaderProps } from '@/types/lock';

export function LockHeader({ words, onBack }: LockHeaderProps) {
  const { colors, unit, tap } = useTheme();
  return (
    <Animated.View
      style={[
        { width: '100%', minHeight: tap, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: unit * 2 },
        words,
      ]}
    >
      {onBack && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={onBack}
          style={{ position: 'absolute', left: 0, width: tap, height: tap, justifyContent: 'center' }}
        >
          <ChevronLeft color={colors.text} size={unit * 6} />
        </Pressable>
      )}
      <Lock color={colors.text} size={unit * 4.4} />
      <Label kind="strong">PiOS locked</Label>
    </Animated.View>
  );
}
