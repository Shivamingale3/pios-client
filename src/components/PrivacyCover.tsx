import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { AppState, StyleSheet, View } from 'react-native';

import { Brand } from './Brand';
import { palettes } from '@/theme/colors';
import { SchemeContext } from '@/theme/SchemeContext';

/** Hides the screen while the person switches apps, so the preview there shows nothing. Black, like
 * the lock screen that follows it. */
export function PrivacyCover() {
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
        style={[
          StyleSheet.absoluteFill,
          { alignItems: 'center', justifyContent: 'center', backgroundColor: palettes.dark.background },
        ]}
      >
        <Brand />
      </View>
    </SchemeContext>
  );
}
