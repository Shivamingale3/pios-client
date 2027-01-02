import { useFonts } from 'expo-font';
import { Stack, useRouter } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { ReducedMotionConfig, ReduceMotion } from 'react-native-reanimated';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { LockLayer } from '@/components/lock/LockLayer';
import { loadSavedState, type SavedState } from '@/services/savedState';
import { ConnectionProvider } from '@/state/ConnectionProvider';
import { LandingProvider } from '@/state/LandingProvider';
import { LockProvider, useLock } from '@/state/LockProvider';
import { SessionProvider, useSession } from '@/state/SessionProvider';
import { STAGE_START } from '@/state/stage';
import { fontFiles } from '@/theme/fontFiles';
import { useTheme } from '@/theme/useTheme';

void SplashScreen.preventAutoHideAsync();
// At once: a slow fade would show the slime twice, as the lock screen's own takes over from there
SplashScreen.setOptions({ duration: 1, fade: false });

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
            <Stack.Screen name="suudo" />
          </Stack.Protected>
        </Stack>
      </View>
      <LockLayer />
    </View>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontsFailed] = useFonts(fontFiles);
  const [saved, setSaved] = useState<SavedState | null>(null);
  const ready = saved !== null && (fontsLoaded || fontsFailed !== null);

  useEffect(() => {
    void loadSavedState().then(setSaved);
  }, []);

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;
  return (
    <SafeAreaProvider>
      {/* PiOS always moves, whatever the phone's "Reduce Motion" says (decision 71) */}
      <ReducedMotionConfig mode={ReduceMotion.Never} />
      <StatusBar style="auto" />
      <LockProvider saved={saved.lock}>
        <SessionProvider saved={saved.session}>
          <ConnectionProvider>
            <LandingProvider>
              <Screens />
            </LandingProvider>
          </ConnectionProvider>
        </SessionProvider>
      </LockProvider>
    </SafeAreaProvider>
  );
}
