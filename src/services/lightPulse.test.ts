import { pointLooks, pulseAt } from './lightPulse';

test('the light is on one line at a time, in order', () => {
  expect([0, 1, 2].map((index) => pulseAt(0.125, index))).toEqual([0.5, null, null]);
  expect([0, 1, 2].map((index) => pulseAt(0.625, index))).toEqual([null, null, 0.5]);
  expect([0, 1, 2].map((index) => pulseAt(0.9, index))).toEqual([null, null, null]);
});

test('searches while nothing is known yet', () => {
  const looks = pointLooks({ internet: 'unknown', tailscale: 'unknown', pi: 'unknown', pios: 'unknown' });
  expect(Object.values(looks)).toEqual(['checking', 'checking', 'checking', 'checking']);
});

test('what lies behind the broken point is dim', () => {
  const looks = pointLooks({ internet: 'good', tailscale: 'bad', pi: 'unknown', pios: 'unknown' });
  expect(looks).toEqual({ internet: 'good', tailscale: 'bad', pi: 'dim', pios: 'dim' });
});
