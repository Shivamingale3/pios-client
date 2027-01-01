import { useRouter } from 'expo-router';
import { useState } from 'react';

import { Button } from '@/components/Button';
import { Field } from '@/components/Field';
import { Label } from '@/components/Label';
import { Screen } from '@/components/Screen';
import { useCountdown } from '@/hooks/useCountdown';
import { useTask } from '@/hooks/useTask';
import { type AppError, toAppError } from '@/services/appError';
import { describeError, tooManyTries, triesLeft } from '@/services/messages';
import { useSession } from '@/state/SessionProvider';
import { useTheme } from '@/theme/useTheme';

const LOW_TRIES = 3;

function explain(error: AppError): string {
  const left = error.details.triesLeft;
  return describeError(error) + (left && left <= LOW_TRIES ? triesLeft(left) : '');
}

export default function LoginScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { session, logIn, disconnect } = useSession();
  const { busy, slow, error, run } = useTask();
  const [waitLeft, startWait] = useCountdown();
  const [name, setName] = useState(session?.user?.name ?? '');
  const [password, setPassword] = useState('');
  const [shown, setShown] = useState(false);
  const waiting = waitLeft > 0;

  const submit = () =>
    run(async () => {
      try {
        await logIn(name.trim(), password);
      } catch (failure) {
        const problem = toAppError(failure);
        const waitMs = (problem.details.waitSeconds ?? 0) * 1000;
        const until = Date.now() + waitMs; // the Pi decides; this only shows it
        if (waitMs > 0) startWait(() => until - Date.now());
        if (problem.code === 'wrong-login') setPassword('');
        throw problem;
      }
    });

  const message = waiting ? tooManyTries(waitLeft) : error && error.code !== 'wait' ? explain(error) : null;
  const complete = name.trim() !== '' && password !== '';
  return (
    <Screen
      title="Log in"
      tint="blue"
      footer={
        <>
          {error?.code === 'disconnected' && <Button title="Scan a new code" quiet onPress={() => void run(disconnect)} />}
          <Button title="Log in" busy={busy} disabled={waiting || !complete} onPress={() => void submit()} />
        </>
      }
    >
      <Field
        label="Name or email"
        value={name}
        onChangeText={setName}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="username"
        maxLength={254}
      />
      <Field
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry={!shown}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="current-password"
        maxLength={256}
        returnKeyType="go"
        submitBehavior="submit"
        onSubmitEditing={() => complete && !waiting && void submit()}
        action={<Button title={shown ? 'Hide' : 'Show'} quiet onPress={() => setShown(!shown)} />}
      />
      <Button title="Forgot password?" quiet onPress={() => router.push('/forgot-password')} />
      {message && (
        <Label color={colors.bad} live>
          {message}
        </Label>
      )}
      {slow && (
        <Label color={colors.muted} live>
          Still trying to reach the Pi. Your connection may be slow.
        </Label>
      )}
    </Screen>
  );
}
