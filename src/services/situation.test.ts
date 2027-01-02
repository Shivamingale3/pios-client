import { AppError } from './appError';
import { situationOf } from './situation';
import { healthy, readingsWith, withoutDisk, withSensor } from '@/testing/readings';
import { type ConnectionStates } from '@/types/components';

const good: ConnectionStates = { internet: 'good', tailscale: 'good', pi: 'good', pios: 'good' };
const fine = { waiting: 'no', error: null, states: good, readings: healthy, solved: false, firstDay: false } as const;

test('says that all is good', () => {
  expect(situationOf(fine)).toMatchObject({ act: 'good', tint: 'good', title: 'All good', text: 'I’m running smoothly.', help: null });
  expect(situationOf({ ...fine, firstDay: true }).text).toBe('I’m recording my first day.');
});

test('checks itself only when the answer takes a while, and then offers to try again', () => {
  expect(situationOf({ ...fine, waiting: 'short' })).toMatchObject({ act: 'good', title: 'One moment' });
  expect(situationOf({ ...fine, waiting: 'long' })).toMatchObject({ act: 'check', help: null });
  expect(situationOf({ ...fine, waiting: 'stuck' })).toMatchObject({ act: 'check', help: { kind: 'retry' } });
});

test.each([
  ['offline', {}, 'noNet', 'retry'],
  ['unexpected', { tailscale: 'bad' }, 'link', 'retry'],
  ['disconnected', { tailscale: 'bad' }, 'link', 'scan'],
  ['no-answer', { pi: 'bad' }, 'offline', 'retry'],
  ['unexpected', { pios: 'bad' }, 'noAnswer', 'retry'],
] as const)('acts out a broken way: %s %o', (code, broken, act, help) => {
  const error = new AppError(code);
  // The troubles of the last readings don't count while the Pi can't be reached
  const readings = readingsWith({ troubles: [{ kind: 'hot', series: 'sensor:cpu' }] });
  expect(situationOf({ ...fine, readings, error, states: { ...good, ...broken } })).toMatchObject({ act, tint: 'unknown', help: { kind: help } });
});

test.each([
  ['a hot processor', readingsWith({ sensors: withSensor('cpu', 82.3), troubles: [{ kind: 'hot', series: 'sensor:cpu' }] }), 'hot', 'I’m too hot', 'My CPU is at 82 °C.'],
  ['a hot disk', readingsWith({ sensors: withSensor('ssd', 79), troubles: [{ kind: 'hot', series: 'sensor:ssd' }] }), 'hot', 'My SSD is hot', 'It’s at 79 °C.'],
  ['a full disk', readingsWith({ troubles: [{ kind: 'full', series: 'disk:ssd' }] }), 'full', 'My SSD is almost full', 'I have 211 GB left.'],
  ['a missing disk', readingsWith({ disks: withoutDisk('data'), troubles: [{ kind: 'missing', series: 'disk:data' }] }), 'missing', 'I can’t find my data disk', 'Please check its cable.'],
  ['a missing sensor', readingsWith({ sensors: withSensor('cpu', null), troubles: [{ kind: 'missing', series: 'sensor:cpu' }] }), 'missing', 'I can’t find the sensor of my CPU', 'So I don’t know how hot it is.'],
] as const)('acts out %s', (_, readings, act, title, text) => {
  const series = readings.troubles[0]?.series;
  expect(situationOf({ ...fine, readings })).toMatchObject({ act, tint: 'bad', title, text, help: { kind: 'show', series } });
});

test('puts several troubles on its board, in the order of the server', () => {
  const troubles = [
    { kind: 'missing', series: 'disk:data' },
    { kind: 'hot', series: 'sensor:cpu' },
    { kind: 'full', series: 'disk:ssd' },
  ] as const;
  const { act, issues } = situationOf({ ...fine, readings: readingsWith({ troubles: [...troubles] }) });
  expect(act).toBe('many');
  expect(issues.map(({ label }) => label)).toEqual(['Data disk missing', 'CPU too hot', 'SSD almost full']);
});

test('is glad for a moment after a trouble went away', () => {
  expect(situationOf({ ...fine, solved: true })).toMatchObject({ act: 'solved', title: 'All clear' });
});
