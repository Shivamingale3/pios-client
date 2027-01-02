import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { AppState, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';

import { SlimeFigure } from './slime/SlimeFigure';
import { ASLEEP, SLIME_UNITS } from '@/services/slimePose';
import { palettes } from '@/theme/colors';
import { SchemeContext } from '@/theme/SchemeContext';

/** Hides the screen while the person switches apps, so the preview there shows only the
 * sleeping slime. Black, like the lock screen that follows it. */
export function PrivacyCover() {
  const { width } = useWindowDimensions();
  const pose = useSharedValue(ASLEEP);
  const [active, setActive] = useState(() => AppState.currentState !== 'inactive' && AppState.currentState !== 'background');

  useEffect(() => {
    const listener = AppState.addEventListener('change', (state) => setActive(state === 'active'));
    return () => listener.remove();
  }, []);

  if (active) return null;
  return (
    <SchemeContext value="dark">
      <StatusBar style="light" />
      <View
        accessible
        accessibilityLabel="PiOS"
        style={[
          StyleSheet.absoluteFill,
          { alignItems: 'center', justifyContent: 'flex-end', backgroundColor: palettes.dark.background },
        ]}
      >
        <SlimeFigure pose={pose} unit={width / SLIME_UNITS} wide={SLIME_UNITS} tall={SLIME_UNITS} cut={SLIME_UNITS} />
      </View>
    </SchemeContext>
  );
}
