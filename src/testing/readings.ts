import { type Readings } from '@/types/readings';

const GB = 1e9;

/** What the server sends about a healthy Pi, for tests. */
export const healthy: Readings = {
  cpu: { series: 'cpu', percent: 23.4, cores: [31, 18, 24, 20], load: 0.62, mhz: 2400 },
  memory: { series: 'memory', usedBytes: 3.1 * 2 ** 30, totalBytes: 7.9 * 2 ** 30 },
  network: { series: 'network', downBytesPerSecond: 2_400_000, upBytesPerSecond: 310_000 },
  sensors: [
    { id: 'cpu', series: 'sensor:cpu', name: 'CPU', celsius: 46.2, hotAt: 75, hotForSeconds: 240 },
    { id: 'ssd', series: 'sensor:ssd', name: 'SSD', celsius: 41, hotAt: 70, hotForSeconds: 30 },
  ],
  disks: [
    { id: 'ssd', series: 'disk:ssd', name: 'SSD', kind: 'ssd', space: { usedBytes: 200 * GB, freeBytes: 211 * GB, percent: 48.7 }, fullAt: 90 },
    { id: 'data', series: 'disk:data', name: 'Data disk', kind: 'hdd', space: { usedBytes: 610 * GB, freeBytes: 1_300 * GB, percent: 32 }, fullAt: 90 },
  ],
  troubles: [],
};

/** The same Pi with some things changed. */
export const readingsWith = (changes: Partial<Readings>): Readings => ({ ...healthy, ...changes });

export const withSensor = (id: string, celsius: number | null) =>
  healthy.sensors.map((sensor) => (sensor.id === id ? { ...sensor, celsius } : sensor));

export const withoutDisk = (id: string) => healthy.disks.map((disk) => (disk.id === id ? { ...disk, space: null } : disk));
