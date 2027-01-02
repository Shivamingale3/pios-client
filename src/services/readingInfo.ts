import * as amounts from './amounts';
import { type Amount, type DiskReading, type ReadingKind, type Readings, type SensorReading } from '@/types/readings';

/** From here on the tile of the processor or memory turns red. Suudo says nothing about those (decision 84). */
const BUSY_CPU = 80;
const BUSY_MEMORY = 85;

/** Everything that the page of a reading shows about it. */
export interface ReadingInfo {
  kind: ReadingKind;
  title: string;
  /** Null when it isn't there now. */
  now: number | null;
  /** The top of its graph. Null: as high as its highest value. */
  top: number | null;
  /** The line in its graph. */
  limit: number | null;
  limitText: string | null;
  write: (value: number) => Amount;
}

export const isBusy = ({ cpu, memory }: Readings) => ({
  cpu: cpu.percent >= BUSY_CPU,
  memory: (memory.usedBytes / memory.totalBytes) * 100 >= BUSY_MEMORY,
});

/** The sensor that belongs to a disk, if there is one. */
export const sensorOf = (disk: DiskReading, { sensors }: Readings): SensorReading | undefined =>
  sensors.find(({ id }) => id === disk.id);

/** Sensors that aren't about a disk. */
export const ownSensors = ({ sensors, disks }: Readings): SensorReading[] =>
  sensors.filter((sensor) => !disks.some(({ id }) => id === sensor.id));

export const isTooHot = (sensor: SensorReading): boolean => sensor.celsius !== null && sensor.celsius > sensor.hotAt;
export const isFull = (disk: DiskReading): boolean => disk.space !== null && disk.space.percent >= disk.fullAt;

/** "Data disk" inside a sentence is "data disk", but "SSD" stays as it is. */
export const inSentence = (name: string) => (/^.[a-z]/.test(name) ? name.charAt(0).toLowerCase() + name.slice(1) : name);

/** "4 minutes" or "30 seconds". */
function duration(seconds: number): string {
  const [count, unit] = seconds % 60 === 0 ? [seconds / 60, 'minute'] : [seconds, 'second'];
  return `${count} ${unit}${count === 1 ? '' : 's'}`;
}

/** Null for a series that this Pi doesn't have. */
export function readingInfo(series: string, readings: Readings): ReadingInfo | null {
  const { cpu, memory, network } = readings;
  if (series === cpu.series) {
    return { kind: 'cpu', title: 'CPU', now: cpu.percent, top: 100, limit: null, limitText: null, write: amounts.percent };
  }
  if (series === memory.series) {
    return { kind: 'memory', title: 'Memory', now: memory.usedBytes, top: memory.totalBytes, limit: null, limitText: null, write: amounts.memory };
  }
  if (series === 'network') {
    return { kind: 'network', title: 'Network', now: network?.downBytesPerSecond ?? null, top: null, limit: null, limitText: null, write: (value) => amounts.speed(value) };
  }
  const sensor = readings.sensors.find((one) => one.series === series);
  if (sensor) {
    const { celsius: now, hotAt, hotForSeconds } = sensor;
    const limitText = `Above ${hotAt} °C` + (hotForSeconds > 0 ? ` for ${duration(hotForSeconds)}` : '');
    return { kind: 'temperature', title: 'Temperature', now, top: Math.max(100, hotAt + 10), limit: hotAt, limitText, write: amounts.celsius };
  }
  const disk = readings.disks.find((one) => one.series === series);
  if (!disk) return null;
  return {
    kind: 'storage',
    title: disk.name,
    now: disk.space?.percent ?? null,
    top: 100,
    limit: disk.fullAt,
    limitText: `${disk.fullAt}% used`,
    write: amounts.percent,
  };
}

/** The page that shows a reading. Disks share one, with their temperatures. */
export function pageOf(series: string, readings: Readings) {
  const ofDisk = readings.disks.some((disk) => disk.series === series || sensorOf(disk, readings)?.series === series);
  return ofDisk
    ? ({ pathname: '/storage', params: { graph: series } } as const)
    : ({ pathname: '/reading/[series]', params: { series } } as const);
}
