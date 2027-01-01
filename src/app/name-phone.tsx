import { useRouter } from 'expo-router';
import { useState } from 'react';

import { Button } from '@/components/Button';
import { Field } from '@/components/Field';
import { Label } from '@/components/Label';
import { Screen } from '@/components/Screen';
import { useBackButton } from '@/hooks/useBackButton';
import { useTask } from '@/hooks/useTask';
import { describeError } from '@/services/messages';
import { suggestDeviceName } from '@/services/pairing';
import { useLock } from '@/state/LockProvider';
import { useSession } from '@/state/SessionProvider';
import { useTheme } from '@/theme/useTheme';

export default function NamePhoneScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { session, nameDevice } = useSession();
  const { forget } = useLock();
  const { busy, slow, error, run } = useTask();
  const [name, setName] = useState(() => suggestDeviceName(session?.user?.name ?? ''));
  const goBack = () => (router.canGoBack() ? router.back() : void forget());
  useBackButton(goBack);
  const finish = () => run(() => nameDevice(name.trim()));
  return (
    <Screen
      title="Name this phone"
      onBack={goBack}
      footer={<Button title="Finish" busy={busy} disabled={name.trim() === ''} onPress={() => void finish()} />}
    >
      <Field label="Phone name" value={name} onChangeText={setName} maxLength={40} returnKeyType="done" />
      {error && (
        <Label color={colors.bad} live>
          {describeError(error)}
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
