import { useRouter } from 'expo-router';

import { Button } from '@/components/Button';
import { Label } from '@/components/Label';
import { Screen } from '@/components/Screen';
import { useSession } from '@/state/SessionProvider';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { session } = useSession();
  return (
    <Screen
      title="Forgot password?"
      onBack={router.back}
      footer={<Button title="Back to log in" onPress={router.back} />}
    >
      <Label>
        {session?.user?.role === 'admin'
          ? 'Run “sudo -u piosd piosd admin reset-password” on the Pi.'
          : 'Ask the person who runs PiOS to reset your password.'}
      </Label>
    </Screen>
  );
}
