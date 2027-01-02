import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { BackHandler, Keyboard, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedRef, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BiometricPart } from './BiometricPart';
import { LockHeader } from './LockHeader';
import { LockStage } from './LockStage';
import { PinPart } from './PinPart';
import { useBiometricUnlock } from '@/hooks/useBiometricUnlock';
import { usePinUnlock } from '@/hooks/usePinUnlock';
import { useSlime } from '@/hooks/useSlime';
import { useSlimeFlight } from '@/hooks/useSlimeFlight';
import { feelWake } from '@/services/haptics';
import { useLock } from '@/state/LockProvider';
import { lockPanel, palettes } from '@/theme/colors';
import { SchemeContext } from '@/theme/SchemeContext';
import { type LockScreenProps } from '@/types/lock';

/** Covers the whole app until the person unlocks it: the slime sleeps, and wakes up (decisions 67 and 69). */
export function LockScreen({ opening, leaving, onGone }: LockScreenProps) {
  const { lock, waking: passed } = useLock();
  const waking = passed || leaving;
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const edge = width * 0.07;
  const canUseBiometrics = lock?.biometrics === true;
  const [usePin, setUsePin] = useState(!canUseBiometrics);
  const showPin = useCallback(() => setUsePin(true), []);

  const asked = useBiometricUnlock({ enabled: !usePin, onUsePin: showPin });
  // Its words stay the same while they fade out
  const biometrics = { ...asked, checking: asked.checking || waking };
  const stageRef = useAnimatedRef<View>();
  const landed = useSharedValue(0);
  const [waiting, setWaiting] = useState(false);
  const slime = useSlime({
    stageRef,
    landed,
    opening,
    waking,
    checking: biometrics.checking && !waking,
    resting: !usePin || waiting,
  });
  const flight = useSlimeFlight({ stageRef, landed, wake: slime.wake, opening, waking, leaving, onGone });
  const pin = usePinUnlock({ onDigit: slime.glanceDown, onWrong: slime.shakeHead });
  if (waiting !== pin.waitMs > 0) setWaiting(pin.waitMs > 0);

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
        onTouchStart={slime.lookAt}
        onTouchMove={slime.lookAt}
        onTouchEnd={slime.lookAhead}
        onTouchCancel={slime.lookAhead}
        // While it only wakes, the app is still locked: touches stop here, and its buttons are off
        style={[StyleSheet.absoluteFill, { pointerEvents: leaving ? 'none' : waking ? 'box-only' : 'auto' }]}
        accessibilityViewIsModal={!leaving}
        accessibilityElementsHidden={leaving}
        importantForAccessibility={leaving ? 'no-hide-descendants' : 'auto'}
      >
        <Animated.View
          style={[StyleSheet.absoluteFill, { backgroundColor: palettes.dark.background }, flight.backdrop]}
        />
        {/* Scrolls only when very large text doesn't fit; the slime flies out of it */}
        <ScrollView
          style={{ overflow: 'visible' }}
          alwaysBounceVertical={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + height * (usePin ? 0.01 : 0.03) }}
        >
          <View style={{ paddingHorizontal: edge }}>
            <LockHeader words={flight.words} onBack={usePin && canUseBiometrics ? () => setUsePin(false) : undefined} />
          </View>
          <LockStage
            stageRef={stageRef}
            slime={slime}
            flight={flight}
            label={usePin ? undefined : `Unlock with ${biometrics.name}`}
            onPress={usePin || biometrics.checking ? undefined : () => void biometrics.unlock()}
          />
          <View
            style={{
              paddingTop: height * (usePin ? 0.015 : 0.04),
              paddingBottom: insets.bottom + height * 0.02,
              paddingHorizontal: edge,
            }}
          >
            <Animated.View
              style={[
                StyleSheet.absoluteFill,
                { backgroundColor: lockPanel.background, borderTopWidth: 1, borderColor: lockPanel.edge },
                flight.panel,
              ]}
            />
            {usePin ? (
              <PinPart words={flight.words} pin={pin} />
            ) : (
              <BiometricPart words={flight.words} biometrics={biometrics} onUsePin={showPin} />
            )}
          </View>
        </ScrollView>
      </View>
    </SchemeContext>
  );
}
