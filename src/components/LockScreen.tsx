import { ScanFace } from 'lucide-react-native';
import { useCallback, useEffect, useEffectEvent, useState } from 'react';
import { AppState, BackHandler, Keyboard, StyleSheet, View } from 'react-native';

import { Brand } from './Brand';
import { Button } from './Button';
import { IconCard } from './Card';
import { Label } from './Label';
import { PinDots, PinPad } from './PinPad';
import { Screen } from './Screen';
import { useCountdown } from '@/hooks/useCountdown';
import { useTask } from '@/hooks/useTask';
import { FREE_TRIES, PIN_LENGTH, waitLeft } from '@/services/appLock';
import { biometricsName } from '@/services/biometrics';
import { describeError, tooManyTries, triesLeft } from '@/services/messages';
import { useLock } from '@/state/LockProvider';
import { useSession } from '@/state/SessionProvider';
import { useTheme } from '@/theme/useTheme';

/** Covers the whole app until the person unlocks it. */
export function LockScreen() {
  const { lock } = useLock();
  const [usePin, setUsePin] = useState(!lock?.biometrics);

  useEffect(() => {
    Keyboard.dismiss();
    // Back leaves the app, as on any phone's lock; it never reaches the screens below
    const listener = BackHandler.addEventListener('hardwareBackPress', () => {
      BackHandler.exitApp();
      return true;
    });
    return () => listener.remove();
  }, []);

  return (
    <View style={StyleSheet.absoluteFill} accessibilityViewIsModal>
      {usePin ? (
        <PinUnlock onBack={lock?.biometrics ? () => setUsePin(false) : undefined} />
      ) : (
        <BiometricUnlock onUsePin={() => setUsePin(true)} />
      )}
    </View>
  );
}

function BiometricUnlock({ onUsePin }: { onUsePin: () => void }) {
  const { unit } = useTheme();
  const { unlockWithBiometrics } = useLock();
  const { busy, run } = useTask();
  const [name, setName] = useState('');

  const unlock = useCallback(
    () => run(async () => void (await unlockWithBiometrics())),
    [run, unlockWithBiometrics],
  );

  // Asks by itself once when the app opens; after that the person taps the button
  const askOnce = useEffectEvent(() => void unlock());
  const keepName = useEffectEvent((found: string | null) => (found ? setName(found) : onUsePin()));
  useEffect(() => {
    void biometricsName().then((found) => keepName(found));
    if (AppState.currentState === 'active') {
      const timer = setTimeout(askOnce, 0);
      return () => clearTimeout(timer);
    }
    const listener = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return;
      listener.remove();
      askOnce();
    });
    return () => listener.remove();
  }, []);

  return (
    <Screen
      title="Unlock PiOS"
      footer={
        <>
          <Button title="Use PIN" quiet onPress={onUsePin} />
          <Button title={`Unlock with ${name}`} busy={busy} onPress={() => void unlock()} />
        </>
      }
    >
      <View style={{ flex: 1, justifyContent: 'center', gap: unit * 5 }}>
        <Brand />
        <IconCard icon={ScanFace} title={name.charAt(0).toUpperCase() + name.slice(1)}>
          Unlock to go on where you left off.
        </IconCard>
      </View>
    </Screen>
  );
}

function PinUnlock({ onBack }: { onBack?: () => void }) {
  const { colors } = useTheme();
  const { lock, unlockWithPin } = useLock();
  const { logOut } = useSession();
  const { busy, error, run } = useTask();
  const [pin, setPin] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [left, startWait] = useCountdown();
  const waiting = left > 0;

  useEffect(() => {
    if (!lock || waitLeft(lock) <= 0) return;
    const timer = setTimeout(() => startWait(() => waitLeft(lock)), 0);
    return () => clearTimeout(timer);
  }, [lock, startWait]);

  const onDigit = (digit: string) => {
    const entered = pin + digit;
    setPin(entered);
    if (entered.length < PIN_LENGTH) return;
    void run(async () => {
      const result = await unlockWithPin(entered);
      setPin('');
      const remaining = FREE_TRIES - result.lock.wrongTries;
      if (!result.correct) setMessage('Wrong PIN.' + (remaining > 0 ? triesLeft(remaining) : ''));
    });
  };

  const shown = waiting ? tooManyTries(left) : error ? describeError(error) : message;
  return (
    <Screen
      title="Enter PIN"
      onBack={onBack}
      footer={<Button title="Forgot PIN? Log in again" quiet onPress={() => void run(() => logOut({ forgetPin: true }))} />}
    >
      <Brand />
      <PinDots entered={pin.length} />
      {shown && (
        <Label color={colors.bad} center live>
          {shown}
        </Label>
      )}
      <PinPad disabled={busy || waiting} onDigit={onDigit} onDelete={() => setPin(pin.slice(0, -1))} />
    </Screen>
  );
}
