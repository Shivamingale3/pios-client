import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import { CameraOff } from 'lucide-react-native';
import { useRef } from 'react';
import { Linking, View } from 'react-native';

import { Button } from '@/components/Button';
import { IconCard } from '@/components/Card';
import { Label } from '@/components/Label';
import { Screen } from '@/components/Screen';
import { useTask } from '@/hooks/useTask';
import { describeError } from '@/services/messages';
import { readPairingLink } from '@/services/pairingLink';
import { useLock } from '@/state/LockProvider';
import { useSession } from '@/state/SessionProvider';
import { useTheme } from '@/theme/useTheme';

export default function ScanScreen() {
  const router = useRouter();
  const { colors, unit } = useTheme();
  const { withoutLocking } = useLock();
  const { startPairing } = useSession();
  const { busy, error, run } = useTask();
  const [permission, askPermission] = useCameraPermissions();
  const lastText = useRef('');

  const onScan = (text: string) => {
    if (text === lastText.current) return; // the camera reads the same code many times a second
    lastText.current = text;
    void run(async () => {
      await startPairing(readPairingLink(text));
      router.replace('/connecting');
    });
  };

  if (!permission) return <Screen title="Scan a code" onBack={router.back}>{null}</Screen>;

  if (!permission.granted) {
    const ask = permission.canAskAgain ? () => void withoutLocking(askPermission) : () => void Linking.openSettings();
    return (
      <Screen
        title="Scan a code"
        onBack={router.back}
        footer={<Button title={permission.canAskAgain ? 'Use the camera' : 'Open settings'} onPress={ask} />}
      >
        <IconCard icon={CameraOff} title="PiOS needs the camera">
          It’s only used to scan the code.
        </IconCard>
      </Screen>
    );
  }

  return (
    <Screen title="Scan a code" onBack={router.back}>
      <Label color={colors.muted}>Point the camera at the code.</Label>
      <View
        style={{
          aspectRatio: 1,
          overflow: 'hidden',
          borderRadius: unit * 5,
          borderWidth: unit * 0.8,
          borderColor: colors.good,
          backgroundColor: colors.card,
        }}
      >
        <CameraView
          style={{ flex: 1 }}
          barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
          onBarcodeScanned={busy ? undefined : ({ data }) => onScan(data)}
        />
      </View>
      {error && (
        <Label color={colors.bad} live>
          {describeError(error)}
        </Label>
      )}
    </Screen>
  );
}
