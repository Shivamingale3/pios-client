import { Text } from 'react-native';

import { fonts } from '@/theme/fonts';
import { useTheme } from '@/theme/useTheme';
import { type LabelProps } from '@/types/components';

const LINE_HEIGHT = { small: 1.3, body: 1.45, strong: 1.3, page: 1.25, title: 1.2, headline: 1.12 };

export function Label({ children, kind = 'body', color, center, live }: LabelProps) {
  const { colors, text } = useTheme();
  const fontSize = { small: text.small, body: text.body, strong: text.body, page: text.page, title: text.title, headline: text.headline }[kind];
  return (
    <Text
      accessibilityRole={kind === 'page' || kind === 'title' || kind === 'headline' ? 'header' : undefined}
      accessibilityLiveRegion={live ? 'polite' : 'none'}
      style={{
        color: color ?? colors.text,
        fontFamily: kind === 'body' || kind === 'small' ? fonts.regular : fonts.strong,
        fontSize,
        lineHeight: fontSize * LINE_HEIGHT[kind],
        textAlign: center ? 'center' : 'auto',
      }}
    >
      {children}
    </Text>
  );
}
