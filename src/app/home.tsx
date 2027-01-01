import { useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Brand } from '@/components/Brand';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ConnectionLine } from '@/components/ConnectionLine';
import { Label } from '@/components/Label';
import { type Connection, useConnection } from '@/hooks/useConnection';
import { describeError } from '@/services/messages';
import { useSession } from '@/state/SessionProvider';
import { tints } from '@/theme/colors';
import { useTheme } from '@/theme/useTheme';
import { type Tint } from '@/types/theme';

function summary({ error, states }: Connection): { tint: Tint; text: string } {
  if (error) return { tint: 'unknown', text: describeError(error) };
  if (states.pios === 'good') return { tint: 'good', text: 'Your Pi is connected.' };
  return { tint: 'unknown', text: 'Connecting to your Pi…' };
}

/** The first, almost empty Home. The Pi's drawing and tiles come in the next step. */
export default function HomeScreen() {
  const { scheme, colors, unit, edge } = useTheme();
  const insets = useSafeAreaInsets();
  const { disconnect } = useSession();
  const connection = useConnection();
  const [pulled, setPulled] = useState(false);
  const { tint, text } = summary(connection);
  const { block, text: ink } = tints[scheme][tint];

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
          gap: unit * 6,
          paddingTop: insets.top + unit * 4,
          paddingHorizontal: edge,
          paddingBottom: unit * 5,
          borderBottomLeftRadius: unit * 9,
          borderBottomRightRadius: unit * 9,
          backgroundColor: block,
        }}
      >
        <Brand color={ink} behind={block} />
        <Label kind="headline" color={ink} live>
          {text}
        </Label>
        <ConnectionLine states={connection.states} />
      </View>
      <View style={{ gap: unit * 3, paddingHorizontal: edge }}>
        {connection.error &&
          (connection.error.code === 'disconnected' ? (
            <Button title="Scan a new code" onPress={() => void disconnect()} />
          ) : (
            <Button title="Try again" busy={connection.checking} onPress={() => void connection.check()} />
          ))}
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
