import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { BackHandler, Keyboard, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BiometricPart } from './BiometricPart';
import { LockHeader } from './LockHeader';
import { LockMark } from './LockMark';
import { PinPart } from './PinPart';
import { useBiometricUnlock } from '@/hooks/useBiometricUnlock';
import { useLockMotion } from '@/hooks/useLockMotion';
import { usePinUnlock } from '@/hooks/usePinUnlock';
import { useWakeFlight } from '@/hooks/useWakeFlight';
import { feelWake } from '@/services/haptics';
import { useLock } from '@/state/LockProvider';
import { useSession } from '@/state/SessionProvider';
import { palettes } from '@/theme/colors';
import { SchemeContext } from '@/theme/SchemeContext';
import { type LockScreenProps } from '@/types/lock';

/** Covers the whole app until the person unlocks it: "Your Pi wakes up" (decisions 67 and 69). */
export function LockScreen({ leaving, onGone }: LockScreenProps) {
  const { lock, waking: passed } = useLock();
  const waking = passed || leaving;
  const { session } = useSession();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const canUseBiometrics = lock?.biometrics === true;
  const [usePin, setUsePin] = useState(!canUseBiometrics);
  const showPin = useCallback(() => setUsePin(true), []);

  const asked = useBiometricUnlock({ enabled: !usePin, onUsePin: showPin });
  // Its words stay the same while they fade out
  const biometrics = { ...asked, checking: asked.checking || waking };
  const [markRef, flight] = useWakeFlight({ waking, leaving, onGone });
  const motion = useLockMotion({
    breathing: !usePin && !biometrics.checking,
    checking: biometrics.checking && !waking,
  });
  const pin = usePinUnlock(motion.shake);

  useEffect(() => {
    if (waking) feelWake();
  }, [waking]);

  useEffect(() => {
    if (leaving) return;
    Keyboard.dismiss();
    // Back leaves the app, as on any phone's lock; it never reaches the screens below
    const listener = BackHandler.addEventListener('hardwareBackPress', () => {
      BackHandler.exitApp();
      return true;
    });
    return () => listener.remove();
  }, [leaving]);

  return (
    <SchemeContext value="dark">
      {!leaving && <StatusBar style="light" />}
      <View
        testID="lock"
        // While it only wakes, the app is still locked: touches stop here, and its buttons are off
        style={[StyleSheet.absoluteFill, { pointerEvents: leaving ? 'none' : waking ? 'box-only' : 'auto' }]}
        accessibilityViewIsModal={!leaving}
        accessibilityElementsHidden={leaving}
        importantForAccessibility={leaving ? 'no-hide-descendants' : 'auto'}
      >
        <Animated.View
          style={[StyleSheet.absoluteFill, { backgroundColor: palettes.dark.background }, flight.backdrop]}
        />
        {/* Scrolls only when very large text doesn't fit; the drawing flies out of it */}
        <ScrollView
          style={{ overflow: 'visible' }}
          alwaysBounceVertical={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            flexGrow: 1,
            alignItems: 'center',
            paddingTop: insets.top + height * (usePin ? 0.01 : 0.03),
            paddingBottom: insets.bottom + height * 0.02,
            paddingHorizontal: width * 0.07,
          }}
        >
          <LockHeader words={flight.words} onBack={usePin && canUseBiometrics ? () => setUsePin(false) : undefined} />
          <View style={{ flexGrow: 1, justifyContent: 'center', paddingVertical: height * 0.01, zIndex: 1 }}>
            <LockMark
              kind={session?.user?.role === 'admin' ? 'pi' : 'logo'}
              small={usePin}
              deep={usePin && pin.waitMs > 0}
              filled={usePin ? pin.filled : 0}
              leaving={leaving}
              motion={motion}
              markRef={markRef}
              flight={flight}
              label={usePin ? undefined : `Unlock with ${biometrics.name}`}
              onPress={usePin || biometrics.checking ? undefined : () => void biometrics.unlock()}
            />
          </View>
          {usePin ? (
            <PinPart words={flight.words} pin={pin} />
          ) : (
            <BiometricPart words={flight.words} biometrics={biometrics} onUsePin={showPin} />
          )}
        </ScrollView>
      </View>
    </SchemeContext>
  );
}
