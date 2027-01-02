import { useRouter } from 'expo-router';
import { useState } from 'react';
import { RefreshControl, ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Brand } from '@/components/Brand';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ConnectionLine } from '@/components/connection/ConnectionLine';
import { ConnectionProblem } from '@/components/ConnectionProblem';
import { Label } from '@/components/Label';
import { Pebble } from '@/components/pebble/Pebble';
import { pebbleFace } from '@/services/pebbleFace';
import { useSharedConnection } from '@/state/ConnectionProvider';
import { tints } from '@/theme/colors';
import { useTheme } from '@/theme/useTheme';

/** The Pi and the way to it. The tiles with its readings come in a later step. */
export default function HomeScreen() {
  const { scheme, colors, unit, edge } = useTheme();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const router = useRouter();
  const connection = useSharedConnection();
  const [pulled, setPulled] = useState(false);
  const face = pebbleFace(connection);
  const { block, text: ink } = tints[scheme][face.kind === 'connected' ? 'good' : 'unknown'];

  const refresh = async () => {
    setPulled(true);
    await connection.check();
    setPulled(false);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ gap: unit * 3, paddingBottom: insets.bottom + unit * 4 }}
      refreshControl={<RefreshControl refreshing={pulled} onRefresh={() => void refresh()} />}
    >
      <View
        style={{
          gap: unit * 4,
          paddingTop: insets.top + unit * 4,
          paddingHorizontal: edge,
          paddingBottom: unit * 4,
          borderBottomLeftRadius: unit * 9,
          borderBottomRightRadius: unit * 9,
          backgroundColor: block,
        }}
      >
        <Brand color={ink} landing />
        {connection.error && <ConnectionProblem connection={connection} error={connection.error} />}
        <View style={{ width: Math.min(width * 0.76, height * 0.42), alignSelf: 'center' }}>
          <Pebble face={face} />
        </View>
        <ConnectionLine states={connection.states} />
      </View>
      <View style={{ gap: unit * 3, paddingHorizontal: edge }}>
        <Button quiet title="Try Suudo" onPress={() => router.push('/suudo')} />
        {connection.alerts.map((alert) => (
          <Card key={alert.id}>
            <Label kind="strong">{alert.text}</Label>
            <Label color={colors.muted}>{new Date(alert.time).toLocaleString()}</Label>
          </Card>
        ))}
      </View>
    </ScrollView>
  );
}
