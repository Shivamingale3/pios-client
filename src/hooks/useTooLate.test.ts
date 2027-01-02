import { act, renderHook } from '@testing-library/react-native';
import { AppState } from 'react-native';

import { useTooLate } from './useTooLate';

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());
const pass = (ms: number) => act(() => jest.advanceTimersByTimeAsync(ms));

test('a picture that came in time is never too late', async () => {
  const { result, rerender } = await renderHook(({ waiting }: { waiting: boolean }) => useTooLate(waiting), { initialProps: { waiting: true } });
  await pass(1_000);
  await rerender({ waiting: false });
  await pass(10_000);
  expect(result.current).toBe(false);
});

test('time in the background does not count', async () => {
  AppState.currentState = 'background';
  const { result } = await renderHook(() => useTooLate(true));
  await pass(10_000);
  expect(result.current).toBe(false);
  AppState.currentState = 'active';
  await pass(2_100);
  expect(result.current).toBe(true);
});
