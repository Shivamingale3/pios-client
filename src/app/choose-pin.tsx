import { useState } from 'react';

import { Label } from '@/components/Label';
import { PinDots, PinPad } from '@/components/PinPad';
import { Screen } from '@/components/Screen';
import { useBackButton } from '@/hooks/useBackButton';
import { useTask } from '@/hooks/useTask';
import { isWeakPin, PIN_LENGTH } from '@/services/appLock';
import { describeError } from '@/services/messages';
import { useLock } from '@/state/LockProvider';
import { useSession } from '@/state/SessionProvider';
import { useTheme } from '@/theme/useTheme';

export default function ChoosePinScreen() {
  const { colors } = useTheme();
  const { choosePin } = useLock();
  const { logOut } = useSession();
  const { busy, error, run } = useTask();
  const [first, setFirst] = useState<string | null>(null);
  const [pin, setPin] = useState('');
  const [problem, setProblem] = useState<string | null>(null);

  const startOver = (message: string | null) => {
    setFirst(null);
    setProblem(message);
  };

  const finish = (complete: string) => {
    setPin('');
    if (first === null) {
      if (isWeakPin(complete)) return setProblem('Choose a less predictable PIN.');
      setProblem(null);
      return setFirst(complete);
    }
    if (complete !== first) return startOver('The PINs didn’t match. Choose again.');
    void run(() => choosePin(complete));
  };

  const onDigit = (digit: string) => {
    const entered = pin + digit;
    if (entered.length < PIN_LENGTH) return setPin(entered);
    finish(entered);
  };

  const goBack = () => {
    setPin('');
    if (first !== null) return startOver(null);
    void run(() => logOut({ forgetPin: true }));
  };
  useBackButton(goBack);

  const message = problem ?? (error && describeError(error));
  return (
    <Screen title={first === null ? 'Choose a PIN' : 'Repeat your PIN'} onBack={goBack}>
      <Label color={colors.muted}>Six digits protect PiOS on this phone.</Label>
      <PinDots entered={pin.length} />
      {message && (
        <Label color={colors.bad} center live>
          {message}
        </Label>
      )}
      <PinPad disabled={busy} onDigit={onDigit} onDelete={() => setPin(pin.slice(0, -1))} />
    </Screen>
  );
}
