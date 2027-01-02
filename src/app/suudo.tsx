import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';

import { Button } from '@/components/Button';
import { Label } from '@/components/Label';
import { Screen } from '@/components/Screen';
import { SuudoAction } from '@/components/suudo/SuudoAction';
import { moments } from '@/services/suudo/moments';
import { letGoes } from '@/services/suudoTurns';
import { SchemeContext } from '@/theme/SchemeContext';
import { useTheme } from '@/theme/useTheme';
import { type SuudoReport } from '@/types/suudo';

/** Only for trying out everything that Suudo does on a real phone. */
export default function SuudoTestScreen() {
  const { scheme, unit } = useTheme();
  const { width } = useWindowDimensions();
  const router = useRouter();
  const [shownIn, setShownIn] = useState(scheme);
  const [index, setIndex] = useState(0);
  const [round, setRound] = useState(0);
  const [done, setDone] = useState(0);
  const [report, setReport] = useState<SuudoReport | null>(null);
  const moment = moments[index];
  if (!moment) throw new Error(`Suudo has no moment ${index}`);

  const play = (next: number) => {
    setIndex((next + moments.length) % moments.length);
    setRound(round + 1);
    setDone(0);
    setReport(null);
  };
  const more = done < letGoes(moment.clip.parts);

  return (
    <SchemeContext value={shownIn}>
      <Screen
        title="Suudo"
        onBack={() => router.back()}
        footer={
          <>
            <Button title={more ? 'It is there' : 'Play again'} onPress={() => (more ? setDone(done + 1) : play(index))} />
            <View style={{ flexDirection: 'row', gap: unit * 2 }}>
              <View style={{ flex: 1 }}>
                <Button quiet title="Previous" onPress={() => play(index - 1)} />
              </View>
              <View style={{ flex: 1 }}>
                <Button quiet title="Next" onPress={() => play(index + 1)} />
              </View>
            </View>
            <Button plain title={shownIn === 'dark' ? 'Light screen' : 'Dark screen'} onPress={() => setShownIn(shownIn === 'dark' ? 'light' : 'dark')} />
          </>
        }
      >
        <Label kind="strong" center>{`${index + 1} of ${moments.length}: ${moment.when}`}</Label>
        <View style={{ height: width * 0.72, alignItems: 'center', justifyContent: 'flex-end' }}>
          <SuudoAction key={round} clip={moment.clip} tall={width * 0.44} done={done} onEnd={setReport} />
        </View>
        {report && <Label center>{`First picture after ${Math.round(report.firstPicture)} ms, ${report.late} late`}</Label>}
      </Screen>
    </SchemeContext>
  );
}
