import { act, renderHook } from '@testing-library/react-native';

import { useSuudoStage } from './useSuudoStage';
import { type ActName } from '@/types/suudo';

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

const pass = (ms: number) => act(() => jest.advanceTimersByTimeAsync(ms));
const open = (first: ActName, wakes = false) =>
  renderHook(({ wanted }: { wanted: ActName }) => useSuudoStage({ act: wanted, wakes }), { initialProps: { wanted: first } });

test('the old action stays until the new one has a picture', async () => {
  const { result, rerender } = await open('good');
  await act(async () => result.current.onStart(0));
  await rerender({ wanted: 'hot' });
  expect(result.current.layers.map((layer) => layer.act)).toEqual(['good', 'hot']);
  await pass(5_000);
  expect(result.current.layers).toHaveLength(2);
  await act(async () => result.current.onStart(1));
  await pass(200);
  expect(result.current.layers.map((layer) => layer.act)).toEqual(['hot']);
});

test('one that never had a picture is skipped', async () => {
  const { result, rerender } = await open('good');
  await act(async () => result.current.onStart(0));
  await rerender({ wanted: 'hot' });
  await rerender({ wanted: 'full' });
  expect(result.current.layers.map((layer) => layer.act)).toEqual(['good', 'full']);
});

test('a video that stalls never holds Suudo up', async () => {
  const { result, rerender } = await open('check');
  await act(async () => result.current.onStart(0));
  await rerender({ wanted: 'good' });
  // Asked again while it was still ending
  await rerender({ wanted: 'check' });
  await pass(10_000);
  expect(result.current.layers.at(-1)).toMatchObject({ act: 'check', done: 0 });
});

test('it wakes up and stands up first, also when none of those videos open', async () => {
  const { result } = await open('good', true);
  expect(result.current.layers.at(-1)?.act).toBe('waking');
  await pass(3_500);
  expect(result.current.layers.at(-1)?.act).toBe('rising');
  await pass(4_000);
  expect(result.current.layers.at(-1)?.act).toBe('good');
});
