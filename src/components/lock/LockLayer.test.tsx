import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { authenticateAsync, getEnrolledLevelAsync, SecurityLevel } from 'expo-local-authentication';
import { type ReactNode } from 'react';
import { AppState, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { LockLayer } from './LockLayer';
import { saveNewPin, setBiometrics } from '@/services/appLock';
import { feelWake, feelWrong } from '@/services/haptics';
import { ConnectionProvider } from '@/state/ConnectionProvider';
import { LandingProvider } from '@/state/LandingProvider';
import { LockProvider } from '@/state/LockProvider';
import { SessionProvider } from '@/state/SessionProvider';
import { type SavedLock, type Session } from '@/types/session';

jest.mock('@/services/haptics');

const PIN = '246810';
const METRICS = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, right: 0, bottom: 34, left: 0 } };
const sessionOf = (role: 'admin' | 'family'): Session => ({
  address: 'http://100.64.0.1:4200',
  deviceSecret: 's'.repeat(43),
  user: { name: 'Someone', role },
  device: { id: 'd1', name: 'Phone' },
  setupDone: true,
});

beforeEach(() => {
  jest.mocked(feelWake).mockClear();
  jest.mocked(getEnrolledLevelAsync).mockResolvedValue(SecurityLevel.BIOMETRIC_STRONG);
  AppState.currentState = 'active';
});

function App({ lock, role, children }: { lock: SavedLock; role: 'admin' | 'family'; children: ReactNode }) {
  return (
    <LockProvider saved={lock}>
      <SessionProvider saved={sessionOf(role)}>
        <ConnectionProvider>
          <LandingProvider>{children}</LandingProvider>
        </ConnectionProvider>
      </SessionProvider>
    </LockProvider>
  );
}

const open = (lock: SavedLock, role: 'admin' | 'family' = 'admin') =>
  render(
    <SafeAreaProvider initialMetrics={METRICS}>
      <App lock={lock} role={role}>
        <View testID="app" />
        <LockLayer />
      </App>
    </SafeAreaProvider>,
  );

async function enter(pin: string) {
  for (const digit of pin) await fireEvent.press(screen.getByRole('button', { name: digit }));
}

test('a wrong PIN says how many tries are left, the right one clears the lock away', async () => {
  await open(await saveNewPin(PIN));
  await enter('135790');
  await waitFor(() => expect(screen.getByText('Wrong PIN. 4 tries left.')).toBeTruthy());
  expect(feelWrong).toHaveBeenCalledTimes(1);
  await enter(PIN);
  await waitFor(() => expect(screen.queryByText('PiOS locked')).toBeNull());
});

test('asks for the face by itself, and offers the PIN when the person wants it', async () => {
  let answer: (result: Awaited<ReturnType<typeof authenticateAsync>>) => void = () => undefined;
  jest.mocked(authenticateAsync).mockReturnValueOnce(new Promise((resolve) => (answer = resolve)));
  await open(await setBiometrics(await saveNewPin(PIN), true));
  await waitFor(() => expect(authenticateAsync).toHaveBeenCalledTimes(1));
  await act(async () => answer({ success: false, error: 'user_cancel' }));
  await waitFor(() => expect(screen.getByText('Enter PIN')).toBeTruthy());
  // Back shows the page again, without another prompt
  await fireEvent.press(screen.getByRole('button', { name: 'Back' }));
  await waitFor(() => expect(screen.getByText('Unlock PiOS')).toBeTruthy());
  expect(authenticateAsync).toHaveBeenCalledTimes(1);
});

test('while it wakes under the face prompt it says nothing about the Pi and lets no touch through', async () => {
  jest.mocked(authenticateAsync).mockImplementationOnce(async () => {
    AppState.currentState = 'inactive';
    return { success: true };
  });
  await open(await setBiometrics(await saveNewPin(PIN), true));
  await waitFor(() => expect(feelWake).toHaveBeenCalledTimes(1));
  expect(screen.getByText('PiOS locked')).toBeTruthy();
  expect(screen.queryByLabelText(/Your Pi/)).toBeNull();
  expect(screen.getByTestId('lock')).toHaveStyle({ pointerEvents: 'box-only' });
  await fireEvent.press(screen.getByText('Use PIN'));
  expect(screen.queryByText('Enter PIN')).toBeNull();
});

test('too many wrong PINs count down and turn the keys off', async () => {
  const lock = await saveNewPin(PIN);
  await open({ ...lock, wrongTries: 5, waitMs: 30_000, waitFrom: 1_000_000 });
  await waitFor(() => expect(screen.getByText('Too many tries')).toBeTruthy());
  expect(screen.getByText('Try again in 0:30')).toBeTruthy();
  expect(screen.getByRole('button', { name: '1' })).toBeDisabled();
});

test('a family member sees nothing about the Pi', async () => {
  jest.mocked(authenticateAsync).mockResolvedValueOnce({ success: false, error: 'authentication_failed' });
  await open(await setBiometrics(await saveNewPin(PIN), true), 'family');
  await waitFor(() => expect(screen.getByText('That didn’t work')).toBeTruthy());
  expect(screen.queryByText(/\bPi\b|connected/i)).toBeNull();
  expect(screen.queryByLabelText(/Your Pi/)).toBeNull();
});
