import { type Href, useFocusEffect, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { Bell } from 'lucide-react-native';
import { Pressable, RefreshControl, ScrollView, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Brand } from '@/components/Brand';
import { ConnectionLine } from '@/components/connection/ConnectionLine';
import { ReadingTiles } from '@/components/home/ReadingTiles';
import { SuudoBubble } from '@/components/home/SuudoBubble';
import { IconButton } from '@/components/IconButton';
import { Label } from '@/components/Label';
import { Suudo } from '@/components/suudo/Suudo';
import { useSituation } from '@/hooks/useSituation';
import { dayAndTime } from '@/services/amounts';
import { pageOf } from '@/services/readingInfo';
import { homeBox } from '@/services/suudoStage';
import { useSharedConnection } from '@/state/ConnectionProvider';
import { useLanding } from '@/state/LandingProvider';
import { useLock } from '@/state/LockProvider';
import { useSession } from '@/state/SessionProvider';
import { tints } from '@/theme/colors';
import { useTheme } from '@/theme/useTheme';

/** A tap makes Suudo wiggle. */
const WIGGLE = [-6, 5, 0] as const;
const WIGGLE_MS = 140;

/** Suudo says how the Pi is, above the way to it and its readings (decisions 81 and 87). */
export default function HomeScreen() {
  const { scheme, colors, unit, edge } = useTheme();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const router = useRouter();
  const { session, disconnect } = useSession();
  const { lock, locked } = useLock();
  const { states, error, readings, seenAt } = useSharedConnection();
  const { spot, inSight, taken } = useLanding();
  const admin = session?.user?.role === 'admin';
  const { situation, refresh } = useSituation(admin);
  const { block, text: ink } = tints[scheme][situation.tint];
  const compact = height < 700 || width / height > 1 / 1.74;
  const box = homeBox(width, height);
  const turn = useSharedValue(0);
  // While the one from the lock screen is on its way here, this one waits out of sight
  const place = useAnimatedStyle(() => ({ opacity: taken.get() ? 0 : 1, transform: [{ rotate: `${turn.get()}deg` }] }));

  useFocusEffect(
    useCallback(() => {
      inSight.set(true);
      return () => inSight.set(false);
    }, [inSight]),
  );

  const open = (href: Href) => router.push(href);
  const openReading = (series: string) => readings && open(pageOf(series, readings));
  const help = () => {
    if (situation.help?.kind === 'show') openReading(situation.help.series);
    else if (situation.help?.kind === 'scan') void disconnect();
    else void refresh();
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ flexGrow: 1, gap: unit * 3, paddingBottom: insets.bottom + unit * 2 }}
      // No spinner: Suudo shows that it's checking (decision 74)
      refreshControl={<RefreshControl refreshing={false} tintColor="transparent" onRefresh={() => void refresh()} />}
    >
      <View
        style={{
          gap: unit * 2.4,
          paddingTop: insets.top + unit,
          paddingHorizontal: edge,
          paddingBottom: unit * 2.4,
          borderBottomLeftRadius: unit * 9,
          borderBottomRightRadius: unit * 9,
          backgroundColor: block,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Brand color={ink} small />
          <IconButton icon={Bell} label="Notifications" color={ink} align="flex-end" onPress={() => open('/notifications')} />
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: unit * 3 }}>
          <Pressable
            accessibilityLabel="Suudo"
            onPress={() => turn.set(withSequence(...WIGGLE.map((angle) => withTiming(angle, { duration: WIGGLE_MS }))))}
          >
            <Animated.View ref={spot} collapsable={false} style={[box, { transformOrigin: 'bottom' }, place]}>
              {/* Under the lock there is none, so each time the app opens it wakes up again */}
              {!locked && <Suudo act={situation.act} notes={situation.issues.length} box={box} wakes={lock !== null} />}
            </Animated.View>
          </Pressable>
          <SuudoBubble situation={situation} onHelp={help} onIssue={openReading} />
        </View>
        <ConnectionLine states={states} onPress={() => open('/connection')} />
      </View>
      {admin && (
        <View style={{ flexGrow: 1, gap: unit * 2, paddingHorizontal: edge }}>
          {error && seenAt && readings && (
            <Label kind="strong" color={colors.muted}>
              Last readings · {dayAndTime(seenAt, new Date())}
            </Label>
          )}
          <ReadingTiles compact={compact} old={error !== null} onOpen={openReading} />
        </View>
      )}
    </ScrollView>
  );
}
