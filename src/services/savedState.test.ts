import { PiTailnet } from '@pi-tailnet';
import { z } from 'zod';

import { saveNewPin } from './appLock';
import { loadSavedState } from './savedState';
import { load, save } from './secureStorage';

const session = { address: 'http://100.64.0.1:4200', deviceSecret: 'a'.repeat(43), setupDone: true };

beforeEach(async () => {
  await save('session', session);
  await save('tailnet-key', 'key');
  await saveNewPin('135246');
});

test('keeps the login and the PIN after a restart or an update', async () => {
  const saved = await loadSavedState();
  expect(saved.session).toEqual(session);
  expect(saved.lock).not.toBeNull();
  expect(await load('tailnet-key', z.string())).toBe('key');
});

test('starts empty when the app was deleted and installed again', async () => {
  jest.mocked(PiTailnet.hasFolder).mockReturnValueOnce(false);
  expect(await loadSavedState()).toEqual({ session: null, lock: null });
  expect(await load('tailnet-key', z.string())).toBeNull();
  // And it stays that way once the new app has its own folder
  expect(await loadSavedState()).toEqual({ session: null, lock: null });
});
