import { PiTailnet } from '@pi-tailnet';

import { isWeakPin, loadLock, saveNewPin, tryPin, waitAfter, waitLeft } from './appLock';
import { type SavedLock } from '@/types/session';

const uptime = jest.mocked(PiTailnet.uptime);
const MINUTE = 60_000;

beforeEach(() => uptime.mockReturnValue(1_000_000));

async function fail(lock: SavedLock, times: number): Promise<SavedLock> {
  let current = lock;
  for (let index = 0; index < times; index++) current = (await tryPin(current, '000000')).lock;
  return current;
}

test('waits longer after each wrong try', () => {
  expect([0, 4, 5, 6, 7, 8, 9, 99].map(waitAfter)).toEqual([
    0, 0, 30_000, MINUTE, 5 * MINUTE, 15 * MINUTE, 60 * MINUTE, 60 * MINUTE,
  ]);
});

test('knows weak PINs', () => {
  expect(['000000', '123456', '987654', '456789'].every(isWeakPin)).toBe(true);
  expect(['246810', '112233', '123457', '135790'].some(isWeakPin)).toBe(false);
});

test('opens with the right PIN and starts counting again', async () => {
  const lock = await fail(await saveNewPin('246810'), 4);
  expect(lock.wrongTries).toBe(4);
  const result = await tryPin(lock, '246810');
  expect(result.correct).toBe(true);
  expect(result.lock.wrongTries).toBe(0);
  expect(await loadLock()).toEqual(result.lock);
});

test('never saves the PIN itself', async () => {
  expect(JSON.stringify(await saveNewPin('246810'))).not.toContain('246810');
});

test('refuses even the right PIN while waiting, also after the app was closed', async () => {
  await fail(await saveNewPin('246810'), 5);
  const saved = await loadLock();
  if (!saved) throw new Error('nothing was saved');
  expect(waitLeft(saved)).toBe(30_000);
  expect((await tryPin(saved, '246810')).correct).toBe(false);
  uptime.mockReturnValue(1_030_000);
  expect((await tryPin(saved, '246810')).correct).toBe(true);
});

test('restarting the phone does not shorten the wait', async () => {
  await fail(await saveNewPin('246810'), 5);
  uptime.mockReturnValue(10_000);
  const lock = await loadLock();
  expect(lock && waitLeft(lock)).toBe(20_000);
});
