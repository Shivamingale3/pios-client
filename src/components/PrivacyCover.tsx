import { useEffect, useState } from 'react';
import { AppState, StyleSheet, View } from 'react-native';

import { Brand } from './Brand';
import { useTheme } from '@/theme/useTheme';

/** Hides the screen while the person switches apps, so the preview there shows nothing. */
export function PrivacyCover() {
  const { colors } = useTheme();
  const [active, setActive] = useState(true);

  useEffect(() => {
    const listener = AppState.addEventListener('change', (state) => setActive(state === 'active'));
    return () => listener.remove();
  }, []);

  if (active) return null;
  return (
    <View
      style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }]}
    >
      <Brand />
    </View>
  );
}
