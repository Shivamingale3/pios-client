import * as amounts from './amounts';
import { isBusy, ownSensors, pageOf, readingInfo } from './readingInfo';
import { healthy, readingsWith } from '@/testing/readings';

test('writes amounts as people read them', () => {
  const { inWords } = amounts;
  expect(inWords(amounts.memory(3.1 * 2 ** 30))).toBe('3.1 GB');
  expect(amounts.memorySize(7.9 * 2 ** 30)).toBe(8);
  expect(inWords(amounts.speed(2_400_000))).toBe('2.4 MB/s');
  expect(inWords(amounts.speed(310_400))).toBe('310 KB/s');
  expect(inWords(amounts.speed(310_400, 2_400_000))).toBe('0.3 MB/s');
  expect(inWords(amounts.speed(960_000))).toBe('1.0 MB/s');
  expect([1.3e12, 211e9, 4.26e9].map(amounts.space)).toEqual(['1.3 TB', '211 GB', '4.3 GB']);
});

test('the time of old readings has its date when it is not today', () => {
  const now = new Date(2027, 0, 2, 20, 5);
  expect(amounts.dayAndTime(new Date(2027, 0, 2, 4, 6), now)).toBe('Today at 04:06');
  expect(amounts.dayAndTime(new Date(2027, 0, 1, 23, 59), now)).toMatch(/January.* at 23:59$/);
});

test('each series has its page, and disks share one with their temperature', () => {
  expect(pageOf('sensor:cpu', healthy)).toEqual({ pathname: '/reading/[series]', params: { series: 'sensor:cpu' } });
  expect(pageOf('disk:data', healthy)).toEqual({ pathname: '/storage', params: { graph: 'disk:data' } });
  expect(pageOf('sensor:ssd', healthy)).toEqual({ pathname: '/storage', params: { graph: 'sensor:ssd' } });
  expect(ownSensors(healthy).map(({ id }) => id)).toEqual(['cpu']);
});

test('the limits come from the server', () => {
  expect(readingInfo('sensor:cpu', healthy)).toMatchObject({ limit: 75, limitText: 'Above 75 °C for 4 minutes' });
  expect(readingInfo('sensor:ssd', healthy)?.limitText).toBe('Above 70 °C for 30 seconds');
  expect(readingInfo('disk:ssd', healthy)).toMatchObject({ limit: 90, limitText: '90% used', title: 'SSD' });
});

test('a series that the Pi does not have has nothing to show', () => {
  expect(readingInfo('disk:gone', healthy)).toBeNull();
  expect(readingInfo('network', readingsWith({ network: null }))?.now).toBeNull();
});

test('a busy processor or memory is marked', () => {
  const busy = readingsWith({ cpu: { ...healthy.cpu, percent: 80 }, memory: { ...healthy.memory, usedBytes: 7 * 2 ** 30 } });
  expect(isBusy(healthy)).toEqual({ cpu: false, memory: false });
  expect(isBusy(busy)).toEqual({ cpu: true, memory: true });
});
