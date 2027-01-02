import { useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { Button } from '@/components/Button';
import { Label } from '@/components/Label';
import { PinDots, PinPad } from '@/components/PinPad';
import { describeClock } from '@/services/messages';
import { useTheme } from '@/theme/useTheme';
import { type PinPartProps } from '@/types/lock';

const APPEAR_MS = 160;

/** Title, dots and keypad while the PIN opens the app. */
export function PinPart({ words, pin }: PinPartProps) {
  const { colors, unit } = useTheme();
  const { height } = useWindowDimensions();
  const waiting = pin.waitMs > 0;
  return (
    <Animated.View style={[{ width: '100%' }, words]}>
      <Animated.View entering={FadeIn.duration(APPEAR_MS)} style={{ gap: height * 0.012 }}>
        <Label kind="headline" center live>
          {waiting ? 'Too many tries' : 'Enter PIN'}
        </Label>
        <PinDots entered={waiting ? 0 : pin.filled} />
        {/* Always there, so the keys never jump */}
        <View style={{ minHeight: unit * 6 }}>
          {waiting ? (
            <Label center>Try again in {describeClock(pin.waitMs)}</Label>
          ) : (
            pin.message && (
              <Label color={colors.bad} center live>
                {pin.message}
              </Label>
            )
          )}
        </View>
        <PinPad disabled={pin.disabled} onDigit={pin.onDigit} onDelete={pin.onDelete} />
        <Button title="Forgot PIN? Log in again" plain onPress={pin.forget} />
      </Animated.View>
    </Animated.View>
  );
}
