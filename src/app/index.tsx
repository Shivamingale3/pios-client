import { Redirect, useRouter } from 'expo-router';
import { View } from 'react-native';

import { Brand } from '@/components/Brand';
import { Button } from '@/components/Button';
import { Label } from '@/components/Label';
import { Screen } from '@/components/Screen';
import { useSession } from '@/state/SessionProvider';
import { useTheme } from '@/theme/useTheme';

export default function ConnectScreen() {
  const router = useRouter();
  const { session } = useSession();
  const { colors, unit } = useTheme();
  // A code was scanned before the app closed: go on with it
  if (session?.pairing) return <Redirect href="/connecting" />;
  return (
    <Screen footer={<Button title="Scan a code" onPress={() => router.push('/scan')} />}>
      <View style={{ flex: 1, justifyContent: 'center', gap: unit * 5 }}>
        <Brand />
        <Label kind="headline">Connect this phone to PiOS.</Label>
        <Label color={colors.muted}>No code? Ask the person who runs PiOS.</Label>
        <Label color={colors.muted}>If that’s you, run “sudo -u piosd piosd admin qr” on the Pi.</Label>
      </View>
    </Screen>
  );
}
