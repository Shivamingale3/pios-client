import { act, renderHook } from '@testing-library/react-native';

import { usePinEntry } from './usePinEntry';

test('counts every tap, also when they come faster than the screen redraws', async () => {
  const onComplete = jest.fn();
  const { result } = await renderHook(() => usePinEntry(onComplete));
  const { onDigit, onDelete } = result.current;
  await act(async () => {
    onDigit('2');
    onDigit('9');
    onDelete();
    [...'46810'].forEach(onDigit);
  });
  expect(onComplete).toHaveBeenCalledTimes(1);
  expect(onComplete).toHaveBeenCalledWith('246810');
  expect(result.current.entered).toBe(0);
});
