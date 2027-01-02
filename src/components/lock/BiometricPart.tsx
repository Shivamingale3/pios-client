import { Platform, useWindowDimensions, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { Button } from '@/components/Button';
import { Label } from '@/components/Label';
import { useTheme } from '@/theme/useTheme';
import { type BiometricPartProps } from '@/types/lock';

/** Title, hint and buttons while a face or fingerprint opens the app. */
export function BiometricPart({ words, biometrics, onUsePin }: BiometricPartProps) {
  const { colors, unit } = useTheme();
  const { height } = useWindowDimensions();
  const { name, checking, failed, unlock } = biometrics;
  const title = checking ? `Checking ${name}…` : failed ? 'That didn’t work' : 'Unlock PiOS';
  const hint = checking
    ? Platform.OS === 'ios'
      ? 'Look at your iPhone.'
      : 'Use your fingerprint or face.'
    : failed
      ? 'Try again or enter your PIN.'
      : `Tap the drawing to unlock with ${name}.`;
  return (
    <Animated.View style={[{ width: '100%', gap: height * 0.05 }, words]}>
      <View style={{ gap: unit * 3, minHeight: unit * 24 }}>
        <Label kind="headline" center live>
          {title}
        </Label>
        <Label color={colors.muted} center>
          {hint}
        </Label>
      </View>
      <View style={{ gap: unit * 2 }}>
        <Button
          title={failed ? 'Try again' : `Unlock with ${name}`}
          quiet
          disabled={checking}
          onPress={() => void unlock()}
        />
        <Button title="Use PIN" plain onPress={onUsePin} />
      </View>
    </Animated.View>
  );
}
