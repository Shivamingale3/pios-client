import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { DiskDrawing } from '@/components/drawings/DiskDrawing';
import { Label } from '@/components/Label';
import { HistoryCard } from '@/components/reading/HistoryCard';
import { Incident } from '@/components/reading/Incident';
import { LiveStamp } from '@/components/reading/LiveStamp';
import { Screen } from '@/components/Screen';
import { celsius, inWords, percent, space } from '@/services/amounts';
import { inSentence, isFull, readingInfo, sensorOf } from '@/services/readingInfo';
import { useSharedConnection } from '@/state/ConnectionProvider';
import { tints } from '@/theme/colors';
import { fonts } from '@/theme/fonts';
import { useTheme } from '@/theme/useTheme';
import { type DiskReading, type Readings } from '@/types/readings';

interface Choice {
  series: string;
  label: string;
}

/** Each disk, and its temperature when it has a sensor. */
const choicesOf = (readings: Readings): Choice[] =>
  readings.disks.flatMap((disk) => {
    const sensor = sensorOf(disk, readings);
    const heat = sensor && { series: sensor.series, label: `${disk.name} ${sensor.celsius === null ? 'heat' : inWords(celsius(sensor.celsius))}` };
    return [{ series: disk.series, label: `${disk.name} used` }, ...(heat ? [heat] : [])];
  });

/** Both disks on one page, with the last 24 hours of the chosen one (decision 91). */
export default function StorageScreen() {
  const { scheme, unit } = useTheme();
  const router = useRouter();
  const { graph } = useLocalSearchParams<{ graph: string }>();
  const { readings, error } = useSharedConnection();
  const [chosen, setChosen] = useState(graph);
  const info = readings && readingInfo(chosen, readings);
  if (!info) return <Redirect href="/home" />;
  const old = error !== null;
  const { soft } = tints[scheme].violet;
  return (
    <Screen
      title="Storage"
      tint="violet"
      onBack={() => router.back()} page
      right={<LiveStamp color={soft} />}
      top={
        <View style={{ flexDirection: 'row', gap: unit * 5, opacity: old ? 0.75 : 1 }}>
          {readings.disks.map((disk) => (
            <Disk key={disk.id} disk={disk} still={old} />
          ))}
        </View>
      }
    >
      <Choices all={choicesOf(readings)} chosen={chosen} onChoose={setChosen} />
      {info.now === null ? (
        <Incident act="missing">
          {info.kind === 'storage' ? `I can’t find my ${inSentence(info.title)}. Please check its cable.` : 'I can’t find this sensor, so I don’t know how hot it is.'}
        </Incident>
      ) : (
        <HistoryCard key={chosen} series={chosen} info={info} old={old} />
      )}
    </Screen>
  );
}

function Disk({ disk, still }: { disk: DiskReading; still: boolean }) {
  const { scheme, colors, unit } = useTheme();
  const { block, text, soft } = tints[scheme].violet;
  const color = !disk.space || isFull(disk) ? colors.bad : colors.storagePage;
  return (
    <View accessible style={{ flex: 1, alignItems: 'center', gap: unit }}>
      <View style={{ width: '100%', height: unit * 25, marginBottom: unit }}>
        <DiskDrawing disk={disk} color={color} behind={block} base={colors.storageBase} still={still} />
      </View>
      <Label kind="strong" color={text}>
        {disk.name}
      </Label>
      {disk.space ? (
        <>
          <Text style={{ color: text, fontFamily: fonts.strong, fontSize: unit * 9 }}>
            {percent(disk.space.percent).value}
            <Text style={{ fontSize: unit * 3.8 }}> % used</Text>
          </Text>
          <Label kind="small" color={soft} center>
            {`${space(disk.space.usedBytes)} used\n${space(disk.space.freeBytes)} free`}
          </Label>
        </>
      ) : (
        <Label color={text}>Not found</Label>
      )}
    </View>
  );
}

function Choices({ all, chosen, onChoose }: { all: Choice[]; chosen: string; onChoose: (series: string) => void }) {
  const { colors, unit, tap, text } = useTheme();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', padding: unit * 0.7, borderRadius: unit * 5, backgroundColor: colors.card }}>
      {all.map(({ series, label }) => {
        const on = series === chosen;
        return (
          <Pressable
            key={series}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            onPress={() => onChoose(series)}
            style={{ flexGrow: 1, flexBasis: '30%', minHeight: tap, alignItems: 'center', justifyContent: 'center', borderRadius: unit * 4.3, backgroundColor: on ? colors.button : 'transparent' }}
          >
            <Text style={{ textAlign: 'center', color: on ? colors.onButton : colors.muted, fontFamily: fonts.strong, fontSize: text.small }}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
