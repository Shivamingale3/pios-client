import { act, renderHook } from '@testing-library/react-native';
import { type ReactNode } from 'react';
import { AppState, type AppStateStatus } from 'react-native';

import { PiTailnet } from '@pi-tailnet';

import { LockProvider, useLock } from './LockProvider';
import { SessionProvider, useSession } from './SessionProvider';
import { saveNewPin } from '@/services/appLock';
import { loadSavedState } from '@/services/savedState';
import { save } from '@/services/secureStorage';
import { type SavedLock, type Session } from '@/types/session';

const secret = 's'.repeat(43);
const session: Session = {
  address: 'http://100.64.0.1:4200',
  deviceSecret: secret,
  user: { name: 'Owner', role: 'admin' },
  device: { id: 'd1', name: 'Phone' },
  token: 't'.repeat(43),
  setupDone: true,
};

let changeAppState: (state: AppStateStatus) => void;
beforeEach(() => {
  changeAppState = () => undefined;
  AppState.currentState = 'active';
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_, listener) => {
    changeAppState = (state) => {
      AppState.currentState = state;
      (listener as (state: AppStateStatus) => void)(state);
    };
    return { remove: () => undefined };
  });
});

async function open(saved: Session, lock: SavedLock | null) {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <LockProvider saved={lock}>
      <SessionProvider saved={saved}>{children}</SessionProvider>
    </LockProvider>
  );
  return (await renderHook(() => ({ ...useSession(), ...useLock() }), { wrapper })).result;
}

test('a slow request never brings back a login that "Forgot PIN" ended', async () => {
  const app = await open({ ...session, setupDone: false }, await saveNewPin('246810'));
  let answer: (text: string) => void = () => undefined;
  jest.mocked(PiTailnet.request).mockReturnValueOnce(new Promise((resolve) => (answer = resolve)));
  await act(async () => {
    const naming = app.current.nameDevice('New name');
    await app.current.logOut({ forgetPin: true });
    answer(JSON.stringify({ status: 200, body: JSON.stringify({ user: session.user, device: session.device }) }));
    await naming;
  });
  expect(app.current.stage).toBe('login');
  expect(app.current.session?.token).toBeUndefined();
});

test('locks when the person leaves, but not for a system window', async () => {
  const app = await open(session, await saveNewPin('246810'));
  expect(app.current.locked).toBe(true);
  await act(async () => void (await app.current.unlockWithPin('246810')));
  expect(app.current.locked).toBe(false);
  await act(() =>
    app.current.withoutLocking(async () => {
      changeAppState('background');
      changeAppState('active');
    }),
  );
  expect(app.current.locked).toBe(false);
  await act(async () => changeAppState('background'));
  expect(app.current.locked).toBe(true);
});

test('stays locked when the right PIN is only checked after the person left', async () => {
  const app = await open(session, await saveNewPin('246810'));
  await act(async () => {
    const unlocking = app.current.unlockWithPin('246810');
    changeAppState('background');
    await unlocking;
  });
  expect(app.current.locked).toBe(true);
});

test('a lost PIN means logging in again, not choosing a new one', async () => {
  await save('session', session);
  const saved = await loadSavedState();
  const app = await open(saved.session ?? session, saved.lock);
  expect(app.current.stage).toBe('login');
});

test('an old request never ends a newer login', async () => {
  const app = await open(session, await saveNewPin('246810'));
  await act(() => app.current.logOut({ forgetPin: false, token: 'o'.repeat(43) }));
  expect(app.current.session?.token).toBe(session.token);
  await act(() => app.current.logOut({ forgetPin: false, token: session.token }));
  expect(app.current.stage).toBe('login');
});
