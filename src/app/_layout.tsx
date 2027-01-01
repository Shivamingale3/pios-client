import { useFonts } from 'expo-font';
import { Stack, useRouter } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { LockScreen } from '@/components/LockScreen';
import { PrivacyCover } from '@/components/PrivacyCover';
import { loadLock } from '@/services/appLock';
import { sessionSchema } from '@/services/schemas';
import { load } from '@/services/secureStorage';
import { LockProvider, useLock } from '@/state/LockProvider';
import { SessionProvider, useSession } from '@/state/SessionProvider';
import { STAGE_START } from '@/state/stage';
import { fontFiles } from '@/theme/fonts';
import { useTheme } from '@/theme/useTheme';
import { type SavedLock, type Session } from '@/types/session';

void SplashScreen.preventAutoHideAsync();

interface Saved {
  session: Session | null;
  lock: SavedLock | null;
}

function Screens() {
  const { stage } = useSession();
  const { locked } = useLock();
  const { colors } = useTheme();
  const router = useRouter();

  // The router would pick any open screen by itself, and could skip one that matters
  useEffect(() => router.replace(STAGE_START[stage]), [router, stage]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Stays alive under the lock, so a half-filled form is still there after unlocking */}
      <View
        style={{ flex: 1 }}
        accessibilityElementsHidden={locked}
        importantForAccessibility={locked ? 'no-hide-descendants' : 'auto'}
      >
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
          <Stack.Protected guard={stage === 'connect'}>
            <Stack.Screen name="index" />
            <Stack.Screen name="scan" />
            <Stack.Screen name="connecting" options={{ gestureEnabled: false }} />
          </Stack.Protected>
          <Stack.Protected guard={stage === 'login'}>
            <Stack.Screen name="login" />
            <Stack.Screen name="forgot-password" />
          </Stack.Protected>
          <Stack.Protected guard={stage === 'pin'}>
            <Stack.Screen name="choose-pin" />
          </Stack.Protected>
          <Stack.Protected guard={stage === 'setup'}>
            <Stack.Screen name="biometrics" />
            <Stack.Screen name="name-phone" />
          </Stack.Protected>
          <Stack.Protected guard={stage === 'home'}>
            <Stack.Screen name="home" />
          </Stack.Protected>
        </Stack>
      </View>
      {locked ? <LockScreen /> : <PrivacyCover />}
    </View>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontsFailed] = useFonts(fontFiles);
  const [saved, setSaved] = useState<Saved | null>(null);
  const ready = saved !== null && (fontsLoaded || fontsFailed !== null);

  useEffect(() => {
    void Promise.all([load('session', sessionSchema), loadLock()]).then(([session, lock]) => setSaved({ session, lock }));
  }, []);

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;
  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      <LockProvider saved={saved.lock}>
        <SessionProvider saved={saved.session}>
          <Screens />
        </SessionProvider>
      </LockProvider>
    </SafeAreaProvider>
  );
}
