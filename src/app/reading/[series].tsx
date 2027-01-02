import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { Activity, Cpu, Download } from 'lucide-react-native';
import { type ComponentType } from 'react';
import { View } from 'react-native';

import { CpuScene } from '@/components/reading/CpuScene';
import { Fact } from '@/components/reading/Fact';
import { HistoryCard } from '@/components/reading/HistoryCard';
import { Incident } from '@/components/reading/Incident';
import { LiveStamp } from '@/components/reading/LiveStamp';
import { MemoryScene } from '@/components/reading/MemoryScene';
import { NetworkScene } from '@/components/reading/NetworkScene';
import { TemperatureScene } from '@/components/reading/TemperatureScene';
import { Screen } from '@/components/Screen';
import { inWords, memory as memoryAmount } from '@/services/amounts';
import { readingInfo } from '@/services/readingInfo';
import { useSharedConnection } from '@/state/ConnectionProvider';
import { tints } from '@/theme/colors';
import { useTheme } from '@/theme/useTheme';
import { type TemperatureSceneProps } from '@/types/drawings';
import { type Readings } from '@/types/readings';
import { type Tint } from '@/types/theme';

type PageKind = 'cpu' | 'temperature' | 'memory' | 'network';

const PAGES: Record<PageKind, { tint: Tint; Scene: ComponentType<TemperatureSceneProps> }> = {
  cpu: { tint: 'blue', Scene: CpuScene },
  temperature: { tint: 'warm', Scene: TemperatureScene },
  memory: { tint: 'mint', Scene: MemoryScene },
  network: { tint: 'unknown', Scene: NetworkScene },
};

/** One reading: its large drawing, the live value and the last 24 hours (decision 82). */
export default function ReadingScreen() {
  const { scheme, unit } = useTheme();
  const router = useRouter();
  const { series } = useLocalSearchParams<{ series: string }>();
  const { readings, error } = useSharedConnection();
  const info = readings && readingInfo(series, readings);
  // Disks have their own page, and the admin may have taken a sensor out of hardware.conf
  if (!info || info.kind === 'storage') return <Redirect href="/home" />;
  const { tint, Scene } = PAGES[info.kind];
  const { block, text, soft } = tints[scheme][tint];
  const old = error !== null;
  return (
    <Screen
      title={info.title}
      tint={tint}
      onBack={() => router.back()} page
      right={<LiveStamp color={soft} />}
      top={
        <View style={{ opacity: old ? 0.75 : 1 }}>
          <Scene readings={readings} series={series} color={text} soft={soft} behind={block} still={old} />
        </View>
      }
    >
      {info.kind === 'temperature' && info.now === null ? (
        <Incident act="missing">I can’t find this sensor, so I don’t know how hot it is.</Incident>
      ) : (
        <HistoryCard series={series} info={info} old={old} />
      )}
      <View style={{ flexDirection: 'row', gap: unit * 2 }}>
        <Facts kind={info.kind} readings={readings} />
      </View>
    </Screen>
  );
}

function Facts({ kind, readings }: { kind: PageKind; readings: Readings }) {
  const { cpu, memory } = readings;
  if (kind === 'cpu') {
    return (
      <>
        {cpu.mhz !== null && <Fact icon={Cpu} value={`${(cpu.mhz / 1000).toFixed(1)} GHz`} name="Clock speed" />}
        <Fact icon={Activity} value={cpu.load.toFixed(2)} name={`Load, of ${cpu.cores.length}`} />
      </>
    );
  }
  if (kind !== 'memory') return null;
  return (
    <>
      <Fact icon={Activity} value={inWords(memoryAmount(memory.usedBytes))} name="Used" />
      <Fact icon={Download} value={inWords(memoryAmount(memory.totalBytes - memory.usedBytes))} name="Free" />
    </>
  );
}
