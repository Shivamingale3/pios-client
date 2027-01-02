import { useRouter } from 'expo-router';
import { useWindowDimensions, View } from 'react-native';

import { Label } from '@/components/Label';
import { Screen } from '@/components/Screen';
import { Suudo } from '@/components/suudo/Suudo';

/** Empty for now: how alerts are made comes later (decision 85). */
export default function NotificationsScreen() {
  const { width, height } = useWindowDimensions();
  const router = useRouter();
  return (
    <Screen title="Notifications" tint="good" onBack={() => router.back()} page>
      <View style={{ alignItems: 'center', gap: height * 0.03, paddingTop: height * 0.12 }}>
        <Suudo act="calm" box={{ width: width * 0.6, height: height * 0.28 }} />
        <Label kind="strong">All quiet here.</Label>
      </View>
    </Screen>
  );
}
