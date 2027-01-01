import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';

import { Button } from '@/components/Button';
import { Label } from '@/components/Label';
import { Screen } from '@/components/Screen';
import { StepList } from '@/components/StepList';
import { useTask } from '@/hooks/useTask';
import { describeError } from '@/services/messages';
import { useSession } from '@/state/SessionProvider';
import { useTheme } from '@/theme/useTheme';

const STEPS = ['Connecting', 'Adding this phone'] as const;

export default function ConnectingScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { finishPairing, disconnect } = useSession();
  const { busy, slow, error, run } = useTask();
  const [step, setStep] = useState(0);

  const connect = useCallback(
    () =>
      run(async () => {
        setStep(0);
        await finishPairing(() => setStep(1));
      }),
    [run, finishPairing],
  );

  useEffect(() => {
    const timer = setTimeout(() => void connect(), 0);
    return () => clearTimeout(timer);
  }, [connect]);

  const startAgain = () =>
    run(async () => {
      await disconnect();
      router.replace('/');
    });

  if (error) {
    return (
      <Screen
        title="Couldn’t connect"
        footer={
          <>
            <Button title="Scan another code" quiet onPress={() => void startAgain()} />
            {error.code !== 'code-ended' && <Button title="Try again" onPress={() => void connect()} />}
          </>
        }
      >
        <Label live>{describeError(error)}</Label>
      </Screen>
    );
  }
  return (
    <Screen title="Connecting">
      <StepList steps={STEPS} current={busy ? step : 0} />
      <Label color={colors.muted} live>
        {slow ? 'This takes longer than usual. Your connection may be slow.' : 'Keep PiOS open.'}
      </Label>
    </Screen>
  );
}
