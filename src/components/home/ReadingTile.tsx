import { Pressable, Text, View } from 'react-native';

import { inWords } from '@/services/amounts';
import { alarmBackground } from '@/theme/colors';
import { fonts } from '@/theme/fonts';
import { useTheme } from '@/theme/useTheme';
import { type ReadingTileProps } from '@/types/home';

/** One reading on Home: its drawing, its value and its name. */
export function ReadingTile({ name, content, color, compact, onPress }: ReadingTileProps) {
  const { scheme, colors, unit, tap, text } = useTheme();
  const alarm = content?.alarm === true;
  const behind = alarm ? alarmBackground[scheme] : colors.card;
  const ink = alarm ? colors.bad : colors.text;
  const quiet = { color: alarm ? colors.bad : colors.muted, fontFamily: fonts.regular, fontSize: text.small };
  const centered = compact ? undefined : ({ textAlign: 'center' } as const);
  const large = Math.max(compact ? 16 : 18, unit * 5.7);
  const spoken = content && (content.amount ? inWords(content.amount) : 'Not found');
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[name, spoken, content?.more].filter(Boolean).join(', ')}
      disabled={!content || !onPress}
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        minHeight: tap,
        flexDirection: compact && content ? 'row' : 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: compact ? unit * 2 : unit,
        paddingVertical: unit * 2.4,
        paddingHorizontal: unit * 2.4,
        borderRadius: unit * 5,
        backgroundColor: behind,
        transform: [{ scale: pressed ? 0.96 : 1 }],
      })}
    >
      {content ? (
        <>
          <View style={compact ? { width: '43%', height: '92%' } : { flex: 1, width: '95%', minHeight: unit * 11 }}>{content.draw(alarm ? colors.bad : color, behind)}</View>
          <View style={compact ? { flex: 1 } : undefined}>
            {content.amount ? (
              <Text style={[{ color: ink, fontFamily: fonts.strong, fontSize: large, fontVariant: ['tabular-nums'] }, centered]}>
                {content.amount.value}
                <Text style={{ color: quiet.color, fontFamily: fonts.regular, fontSize: text.small }}> {content.amount.unit}</Text>
              </Text>
            ) : (
              <Text style={[{ color: ink, fontFamily: fonts.regular, fontSize: text.body }, centered]}>Not found</Text>
            )}
            <Text style={[quiet, centered]} numberOfLines={compact ? 2 : 1} adjustsFontSizeToFit={!compact}>
              {name + (content.more ? (compact ? '\n' : ' · ') + content.more : '')}
            </Text>
          </View>
        </>
      ) : (
        <Text style={quiet}>{name}</Text>
      )}
    </Pressable>
  );
}
