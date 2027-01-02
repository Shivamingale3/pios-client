import { ChevronRight } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import { bubble } from '@/theme/colors';
import { fonts } from '@/theme/fonts';
import { useTheme } from '@/theme/useTheme';
import { type SuudoBubbleProps } from '@/types/home';

/** What Suudo says, with the button that helps. Several problems are a list, each with its own page. */
export function SuudoBubble({ situation, onHelp, onIssue }: SuudoBubbleProps) {
  const { unit } = useTheme();
  const { title, text, help, issues } = situation;
  const strong = { color: bubble.text, fontFamily: fonts.brand, fontSize: Math.max(15, unit * 4.3), lineHeight: Math.max(15, unit * 4.3) * 1.15 };
  return (
    <View
      accessibilityLiveRegion="polite"
      style={{
        flex: 1,
        paddingHorizontal: unit * 2.6,
        paddingVertical: issues.length > 0 ? 0 : unit * 2.6,
        borderRadius: unit * 5,
        backgroundColor: bubble.background,
      }}
    >
      <View
        style={{
          position: 'absolute',
          left: -unit * 1.9,
          top: '50%',
          marginTop: -unit * 2,
          borderWidth: unit * 2,
          borderLeftWidth: 0,
          borderColor: 'transparent',
          borderRightColor: bubble.background,
        }}
      />
      {issues.length > 0 ? (
        issues.map(({ series, label }, index) => <Issue key={series} label={label} line={index > 0} onPress={() => onIssue(series)} />)
      ) : (
        <>
          <Text style={strong}>{title}</Text>
          <Text style={{ marginTop: unit, color: bubble.text, fontFamily: fonts.regular, fontSize: Math.max(12, unit * 3.25), lineHeight: Math.max(12, unit * 3.25) * 1.3 }}>
            {text}
          </Text>
          {help && <HelpButton label={help.label} onPress={onHelp} />}
        </>
      )}
    </View>
  );
}

const wordsIn = (color: string, size: number) => ({ color, fontFamily: fonts.strong, fontSize: Math.max(12, size) });

function HelpButton({ label, onPress }: { label: string; onPress: () => void }) {
  const { unit, tap } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: tap,
        marginTop: unit * 2.4,
        borderRadius: unit * 2.4,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: bubble.button,
        opacity: pressed ? 0.75 : 1,
      })}
    >
      <Text style={wordsIn(bubble.onButton, unit * 3.6)}>{label}</Text>
    </Pressable>
  );
}

function Issue({ label, line, onPress }: { label: string; line: boolean; onPress: () => void }) {
  const { unit, tap } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: tap,
        flexDirection: 'row',
        alignItems: 'center',
        gap: unit,
        borderTopWidth: line ? 1 : 0,
        borderColor: bubble.line,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <Text style={[wordsIn(bubble.text, unit * 3.5), { flex: 1 }]}>{label}</Text>
      <ChevronRight color={bubble.text} size={unit * 4.4} />
    </Pressable>
  );
}
