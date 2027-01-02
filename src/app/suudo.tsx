import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { Button } from '@/components/Button';
import { Label } from '@/components/Label';
import { Screen } from '@/components/Screen';
import { SuudoAction } from '@/components/suudo/SuudoAction';
import { diggingForFilms } from '@/services/suudoClips';
import { SchemeContext } from '@/theme/SchemeContext';
import { useTheme } from '@/theme/useTheme';
import { type SuudoReport } from '@/types/suudo';

const POSTERS = ['#6a9a3a', '#a3632f', '#5ba88a', '#3f5c9a', '#6b7180', '#b568a8'];

/** Only for trying out how Suudo plays on a real phone. */
export default function SuudoTestScreen() {
  const { scheme, unit } = useTheme();
  const { width } = useWindowDimensions();
  const router = useRouter();
  const [shownIn, setShownIn] = useState(scheme);
  const [round, setRound] = useState(0);
  const [finishing, setFinishing] = useState(false);
  const [report, setReport] = useState<SuudoReport | null>(null);

  const again = () => {
    setRound(round + 1);
    setFinishing(false);
    setReport(null);
  };

  return (
    <SchemeContext value={shownIn}>
      <Screen
        title="PiFlix"
        onBack={() => router.back()}
        footer={
          <>
            {report ? (
              <Button title="Load again" onPress={again} />
            ) : (
              <Button title="The films are ready" disabled={finishing} onPress={() => setFinishing(true)} />
            )}
            <Button quiet title={shownIn === 'dark' ? 'Light screen' : 'Dark screen'} onPress={() => setShownIn(shownIn === 'dark' ? 'light' : 'dark')} />
          </>
        }
      >
        <View style={{ alignItems: 'center' }}>
          <SuudoAction key={round} clip={diggingForFilms} width={width * 0.46} finishing={finishing} onEnd={setReport} />
        </View>
        {report && (
          <Animated.View entering={FadeIn.duration(250)} style={{ gap: unit * 3 }}>
            <View style={{ flexDirection: 'row', gap: unit * 2 }}>
              {POSTERS.map((color) => (
                <View key={color} style={{ flex: 1, aspectRatio: 0.7, borderRadius: unit * 2, backgroundColor: color }} />
              ))}
            </View>
            <Label center>{`First picture after ${Math.round(report.firstPicture)} ms, ${report.late} late`}</Label>
          </Animated.View>
        )}
      </Screen>
    </SchemeContext>
  );
}
