import { Redirect, useRouter } from 'expo-router';
import { ScanFace } from 'lucide-react-native';
import { useEffect, useState } from 'react';

import { Button } from '@/components/Button';
import { IconCard } from '@/components/Card';
import { Label } from '@/components/Label';
import { Screen } from '@/components/Screen';
import { useBackButton } from '@/hooks/useBackButton';
import { useTask } from '@/hooks/useTask';
import { askBiometrics, biometricsName } from '@/services/biometrics';
import { describeError } from '@/services/messages';
import { useLock } from '@/state/LockProvider';
import { useTheme } from '@/theme/useTheme';

export default function BiometricsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { enableBiometrics, forget, withoutLocking } = useLock();
  const { busy, error, run } = useTask();
  const [name, setName] = useState<string | null>();

  useEffect(() => {
    void biometricsName().then(setName);
  }, []);

  useBackButton(() => void forget());

  if (name === undefined) return <Screen title="">{null}</Screen>;
  if (name === null) return <Redirect href="/name-phone" />;

  const next = () => router.push('/name-phone');
  const enable = () =>
    run(async () => {
      const result = await withoutLocking(() => askBiometrics('Unlock PiOS with your ' + name));
      if (result !== 'passed') return;
      await enableBiometrics();
      next();
    });

  const shownName = name.charAt(0).toUpperCase() + name.slice(1);
  return (
    <Screen
      title={`Use ${name}?`}
      onBack={() => void forget()} // back to choosing a PIN
      footer={
        <>
          <Button title="Skip" quiet disabled={busy} onPress={next} />
          <Button title={`Use ${name}`} busy={busy} onPress={() => void enable()} />
        </>
      }
    >
      <IconCard icon={ScanFace} title={shownName}>
        Only you can open PiOS on this phone. Your PIN still works too.
      </IconCard>
      {error && (
        <Label color={colors.bad} live>
          {describeError(error)}
        </Label>
      )}
    </Screen>
  );
}
