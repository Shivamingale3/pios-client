import { PiTailnet } from '@pi-tailnet';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { useEffect, useEffect as mockUseEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import HomeScreen from '@/app/home';
import { saveNewPin } from '@/services/appLock';
import { ConnectionProvider } from '@/state/ConnectionProvider';
import { LandingProvider } from '@/state/LandingProvider';
import { LockProvider, useLock } from '@/state/LockProvider';
import { SessionProvider } from '@/state/SessionProvider';
import { healthy, readingsWith, withSensor } from '@/testing/readings';
import { type Readings } from '@/types/readings';
import { type Session } from '@/types/session';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush }),
  useFocusEffect: (effect: () => () => void) => mockUseEffect(effect, [effect]),
}));

const METRICS = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, right: 0, bottom: 34, left: 0 } };
const request = jest.mocked(PiTailnet.request);
const paths = () => request.mock.calls.map(([text]) => /\/v1([^"]*)/.exec(text)?.[1]);
const reply = (body: unknown) => JSON.stringify({ status: 200, body: JSON.stringify(body) });
const PIN = '246810';
const phone = { id: 'd1', name: 'Phone' };

/** What the Pi answers from now on. Null: nothing. */
let pi: Readings | null;

beforeEach(() => {
  jest.useFakeTimers({ now: new Date(2027, 0, 2, 14, 26) });
  pi = healthy;
  mockPush.mockClear();
  request.mockReset();
  request.mockImplementation(async (text) => {
    if (!pi) throw new Error('tailnet: no answer');
    if (text.includes('/history')) return reply({ from: '2027-01-01T08:00:00Z', stepSeconds: 60, values: Array(1440).fill(20) });
    if (text.includes('/v1/me')) return reply({ user: { name: 'Someone', role: 'family' }, device: phone });
    return reply(pi);
  });
});
afterEach(() => jest.useRealTimers());

let unlockWithPin: (pin: string) => Promise<unknown>;
function Key() {
  const lock = useLock();
  useEffect(() => void (unlockWithPin = lock.unlockWithPin));
  return null;
}

const pass = (ms: number) => act(() => jest.advanceTimersByTimeAsync(ms));

async function open({ role = 'admin', locked = false }: { role?: 'admin' | 'family'; locked?: boolean } = {}) {
  const session: Session = {
    address: 'http://100.64.0.1:4200',
    deviceSecret: 's'.repeat(43),
    user: { name: 'Someone', role },
    device: phone,
    token: 't'.repeat(43),
    setupDone: true,
  };
  await render(
    <SafeAreaProvider initialMetrics={METRICS}>
      <LockProvider saved={await saveNewPin(PIN)}>
        <Key />
        <SessionProvider saved={session}>
          <ConnectionProvider>
            <LandingProvider>
              <HomeScreen />
            </LandingProvider>
          </ConnectionProvider>
        </SessionProvider>
      </LockProvider>
    </SafeAreaProvider>,
  );
  if (!locked) await act(() => unlockWithPin(PIN));
}

test('shows the readings, keeps them fresh, and opens the page of a tile', async () => {
  await open();
  expect(screen.getByText('One moment')).toBeTruthy();
  await pass(100);
  expect(screen.getByText('All good')).toBeTruthy();
  expect(screen.getByLabelText('Temperature, 46 °C')).toBeTruthy();
  pi = readingsWith({ sensors: withSensor('cpu', 51) });
  await pass(2_100);
  await fireEvent.press(screen.getByLabelText('Temperature, 51 °C'));
  expect(mockPush).toHaveBeenLastCalledWith({ pathname: '/reading/[series]', params: { series: 'sensor:cpu' } });
  await fireEvent.press(screen.getByLabelText('SSD, 49 % used, 211 GB free'));
  expect(mockPush).toHaveBeenLastCalledWith({ pathname: '/storage', params: { graph: 'disk:ssd' } });
});

test('a trouble has a button to its page, and its end is good news for a moment', async () => {
  pi = readingsWith({ sensors: withSensor('cpu', 82), troubles: [{ kind: 'hot', series: 'sensor:cpu' }] });
  await open();
  await pass(100);
  expect(screen.getByText('I’m too hot')).toBeTruthy();
  await fireEvent.press(screen.getByText('Show me'));
  expect(mockPush).toHaveBeenLastCalledWith({ pathname: '/reading/[series]', params: { series: 'sensor:cpu' } });
  pi = healthy;
  await pass(2_100);
  expect(screen.getByText('All clear')).toBeTruthy();
  await pass(5_000);
  expect(screen.getByText('All good')).toBeTruthy();
});

test('keeps the last readings with their time when the Pi goes away, and says when it asks again', async () => {
  await open();
  await pass(100);
  pi = null;
  await pass(2_100);
  expect(screen.getByText('I’m offline')).toBeTruthy();
  expect(screen.getByText('Last readings · Today at 14:26')).toBeTruthy();
  expect(screen.getByLabelText('CPU, 23 %')).toBeTruthy();

  let answer: (text: string) => void = () => undefined;
  request.mockImplementation(() => new Promise((resolve) => (answer = resolve)));
  await fireEvent.press(screen.getByText('Try again'));
  expect(screen.getByText('One moment')).toBeTruthy();
  await pass(6_000);
  expect(screen.getByText('Still waiting')).toBeTruthy();
  await act(async () => answer(reply(healthy)));
  expect(screen.getByText('All good')).toBeTruthy();
});

test('family never asks for the readings', async () => {
  await open({ role: 'family' });
  await pass(25_000);
  expect(new Set(paths())).toEqual(new Set(['/me']));
  expect(screen.getByText('All good')).toBeTruthy();
  expect(screen.queryByText('CPU')).toBeNull();
});

test('asks once under the lock, and not again until it is open', async () => {
  await open({ locked: true });
  await pass(20_000);
  expect(paths()).toEqual(['/readings']);
});
