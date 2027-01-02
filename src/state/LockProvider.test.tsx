import { act, render, renderHook, screen } from '@testing-library/react-native';
import { authenticateAsync, type LocalAuthenticationResult } from 'expo-local-authentication';
import { setItemAsync } from 'expo-secure-store';
import { type ReactNode } from 'react';
import { AppState, type AppStateStatus } from 'react-native';

import { LockProvider, useLock } from './LockProvider';
import { PrivacyCover } from '@/components/PrivacyCover';
import { loadLock, saveNewPin, setBiometrics } from '@/services/appLock';
import { type SavedLock } from '@/types/session';

const PIN = '246810';
const listeners = new Set<(state: AppStateStatus) => void>();
const changeAppState = (state: AppStateStatus) => {
  AppState.currentState = state;
  [...listeners].forEach((listener) => listener(state));
};

beforeEach(() => {
  listeners.clear();
  AppState.currentState = 'active';
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_, listener) => {
    const heard = listener as (state: AppStateStatus) => void;
    listeners.add(heard);
    return { remove: () => listeners.delete(heard) };
  });
});

async function open(saved: SavedLock) {
  const wrapper = ({ children }: { children: ReactNode }) => <LockProvider saved={saved}>{children}</LockProvider>;
  return (await renderHook(() => useLock(), { wrapper })).result;
}

const withFace = async () => setBiometrics(await saveNewPin(PIN), true);

function holdFace() {
  let answer: (result: LocalAuthenticationResult) => void = () => undefined;
  jest.mocked(authenticateAsync).mockReturnValueOnce(new Promise((resolve) => (answer = resolve)));
  return () => answer({ success: true });
}

/** Holds the next write, so something else can happen in the middle of it. */
function holdSave() {
  const write = jest.mocked(setItemAsync).getMockImplementation();
  let release: () => void = () => undefined;
  const held = new Promise<void>((resolve) => (release = resolve));
  jest.mocked(setItemAsync).mockImplementationOnce(async (...args) => {
    await held;
    await write?.(...args);
  });
  return release;
}

test('the right PIN does not open the app when the person left and came back during the check', async () => {
  const app = await open(await saveNewPin(PIN));
  await act(async () => {
    const unlocking = app.current.unlockWithPin(PIN);
    changeAppState('background');
    changeAppState('active');
    await unlocking;
  });
  expect(app.current.locked).toBe(true);
});

test('nor does a face that passed just before the person left', async () => {
  const app = await open(await withFace());
  const release = holdSave();
  await act(async () => {
    const unlocking = app.current.unlockWithBiometrics();
    await new Promise((resolve) => setTimeout(resolve, 10));
    changeAppState('background');
    changeAppState('active');
    release();
    expect(await unlocking).toBe('interrupted');
  });
  expect(app.current.locked).toBe(true);
});

test('nor does it wake the lock screen after that', async () => {
  const app = await open(await withFace());
  const release = holdSave();
  await act(async () => {
    const unlocking = app.current.unlockWithBiometrics();
    await new Promise((resolve) => setTimeout(resolve, 10));
    (['background', 'active', 'inactive'] as const).forEach(changeAppState);
    release();
    expect(await unlocking).toBe('interrupted');
  });
  expect(app.current).toMatchObject({ waking: false, locked: true });
});

test('a face that passes late never brings back a forgotten PIN', async () => {
  const app = await open(await withFace());
  const pass = holdFace();
  await act(async () => {
    const unlocking = app.current.unlockWithBiometrics();
    await app.current.forget();
    pass();
    await unlocking;
  });
  expect(app.current.lock).toBeNull();
  expect(await loadLock()).toBeNull();
});

test('nor does a write that had already started', async () => {
  const app = await open(await withFace());
  const release = holdSave();
  await act(async () => {
    const unlocking = app.current.unlockWithBiometrics();
    await new Promise((resolve) => setTimeout(resolve, 10));
    const forgetting = app.current.forget();
    release();
    await Promise.all([unlocking, forgetting]);
  });
  expect(app.current.lock).toBeNull();
  expect(await loadLock()).toBeNull();
});

test('opens only once the face prompt is gone', async () => {
  const app = await open(await withFace());
  await act(async () => {
    changeAppState('inactive');
    const unlocking = app.current.unlockWithBiometrics();
    await new Promise((resolve) => setTimeout(resolve, 10));
    changeAppState('active');
    expect(await unlocking).toBe('passed');
  });
  expect(app.current.locked).toBe(false);
});

test.each(['active', 'background'] as const)('wakes under the face prompt, but stays locked until it is %s', async (next) => {
  const app = await open(await withFace());
  let unlocking: Promise<unknown> = Promise.resolve();
  await act(async () => {
    changeAppState('inactive');
    unlocking = app.current.unlockWithBiometrics();
    await new Promise((resolve) => setTimeout(resolve, 10));
  });
  expect(app.current).toMatchObject({ waking: true, locked: true });
  await act(async () => {
    changeAppState(next);
    await unlocking;
  });
  expect(app.current).toMatchObject({ waking: false, locked: next === 'background' });
});

test('the cover hides the app as soon as it is not in front', async () => {
  await render(<PrivacyCover />);
  expect(screen.queryByLabelText('PiOS')).toBeNull();
  await act(async () => changeAppState('inactive'));
  expect(screen.getByLabelText('PiOS')).toBeTruthy();
});
