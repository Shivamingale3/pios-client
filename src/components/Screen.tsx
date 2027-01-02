import { KeyboardAvoidingView, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Hero } from './Hero';
import { useTheme } from '@/theme/useTheme';
import { type ScreenProps } from '@/types/components';

/** Title on top, content that scrolls when it doesn't fit, and buttons that stay at the bottom. */
export function Screen({ title, tint = 'mint', onBack, page, right, top, footer, children }: ScreenProps) {
  const { colors, unit, edge } = useTheme();
  const insets = useSafeAreaInsets();
  const hero = title !== undefined && (
    <Hero title={title} tint={tint} onBack={onBack} page={page} right={right}>
      {top}
    </Hero>
  );
  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: colors.background }}>
      {!top && hero}
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1, paddingBottom: footer ? unit * 3 : insets.bottom + unit * 4 }}
      >
        {/* A tall one scrolls along */}
        {top && hero}
        <View
          style={{ flexGrow: 1, gap: unit * 3, paddingHorizontal: edge, paddingTop: title === undefined ? insets.top + unit * 3 : unit * 3 }}
        >
          {children}
        </View>
      </ScrollView>
      {footer && (
        <View style={{ gap: unit * 2, paddingHorizontal: edge, paddingBottom: insets.bottom + unit * 2 }}>
          {footer}
        </View>
      )}
    </KeyboardAvoidingView>
  );
}
