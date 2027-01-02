import { CpuDrawing } from '@/components/drawings/CpuDrawing';
import { DiskDrawing } from '@/components/drawings/DiskDrawing';
import { MemoryDrawing } from '@/components/drawings/MemoryDrawing';
import { NetworkDrawing } from '@/components/drawings/NetworkDrawing';
import { Thermometer } from '@/components/drawings/Thermometer';
import { celsius, memory as memoryAmount, percent, space, speed } from '@/services/amounts';
import { isBusy, isFull, isTooHot, ownSensors, sensorOf } from '@/services/readingInfo';
import { type TileItem } from '@/types/home';
import { type DiskReading, type ReadingKind, type Readings, type SensorReading } from '@/types/readings';

type Colors = Record<ReadingKind, string>;

/** Their names, before the first answer says which parts this Pi has. */
export const emptyTiles = (colors: Colors): TileItem[] =>
  ['CPU', 'Temperature', 'Memory', 'Network', 'SSD', 'Data disk'].map((name) => ({ series: name, name, color: colors.cpu, content: null }));

/** All tiles on Home, in order. */
export function tilesOf(readings: Readings, colors: Colors, still: boolean): TileItem[] {
  const { cpu, memory, network, disks } = readings;
  const busy = isBusy(readings);
  const sensors = ownSensors(readings);
  return [
    {
      series: cpu.series,
      name: 'CPU',
      color: colors.cpu,
      content: {
        amount: percent(cpu.percent),
        more: null,
        alarm: busy.cpu,
        draw: (color, behind) => <CpuDrawing cores={cpu.cores} color={color} behind={behind} still={still} />,
      },
    },
    ...sensors.map((sensor) => temperatureTile(sensor, sensors.length > 1 ? `${sensor.name} temperature` : 'Temperature', colors, still)),
    {
      series: memory.series,
      name: 'Memory',
      color: colors.memory,
      content: {
        amount: memoryAmount(memory.usedBytes),
        more: null,
        alarm: busy.memory,
        draw: (color, behind) => <MemoryDrawing {...memory} color={color} behind={behind} still={still} />,
      },
    },
    {
      series: 'network',
      name: 'Network',
      color: colors.network,
      content: {
        amount: speed(network?.downBytesPerSecond ?? 0),
        more: null,
        alarm: false,
        draw: (color, behind) => <NetworkDrawing color={color} behind={behind} still={still || network === null} />,
      },
    },
    ...disks.map((disk) => diskTile(disk, sensorOf(disk, readings), colors, still)),
  ];
}

const temperatureTile = (sensor: SensorReading, name: string, colors: Colors, still: boolean): TileItem => ({
  series: sensor.series,
  name,
  color: colors.temperature,
  content: {
    amount: sensor.celsius === null ? null : celsius(sensor.celsius),
    more: null,
    alarm: sensor.celsius === null || isTooHot(sensor),
    draw: (color, behind) => <Thermometer celsius={sensor.celsius} hotAt={sensor.hotAt} color={color} behind={behind} still={still} />,
  },
});

/** A hot disk shows its temperature, because that is what's wrong. */
function diskTile(disk: DiskReading, sensor: SensorReading | undefined, colors: Colors, still: boolean): TileItem {
  const hot = disk.space && sensor && sensor.celsius !== null && isTooHot(sensor) ? celsius(sensor.celsius) : null;
  const used = disk.space && { value: percent(disk.space.percent).value, unit: '% used' };
  return {
    series: hot && sensor ? sensor.series : disk.series,
    name: disk.name,
    color: colors.storage,
    content: {
      amount: hot ?? used,
      more: hot ? 'too hot' : disk.space && `${space(disk.space.freeBytes)} free`,
      alarm: !disk.space || hot !== null || isFull(disk),
      draw: (color, behind) => <DiskDrawing disk={disk} color={color} behind={behind} still={still} />,
    },
  };
}
