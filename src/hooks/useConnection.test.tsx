import { PiTailnet } from '@pi-tailnet';
import { act, renderHook } from '@testing-library/react-native';
import { addNetworkStateListener, type NetworkState } from 'expo-network';
import { type ReactNode } from 'react';
import { AppState, type AppStateStatus } from 'react-native';

import { useConnection } from './useConnection';
import { useHistories } from './useHistories';
import { saveNewPin } from '@/services/appLock';
import { LockProvider, useLock } from '@/state/LockProvider';
import { SessionProvider } from '@/state/SessionProvider';
import { healthy } from '@/testing/readings';
import { type SavedLock, type Session } from '@/types/session';

const PIN = '246810';
const ADDRESS = 'http://100.64.0.1:4200';
const session: Session = {
  address: ADDRESS,
  deviceSecret: 's'.repeat(43),
  user: { name: 'Owner', role: 'admin' },
  device: { id: 'd1', name: 'Phone' },
  token: 't'.repeat(43),
  setupDone: true,
};
const request = jest.mocked(PiTailnet.request);
const reply = (body: unknown) => JSON.stringify({ status: 200, body: JSON.stringify(body) });
const graph = (value: number) => reply({ from: '2027-01-01T08:00:00Z', stepSeconds: 60, values: [value, value] });
const pass = (ms: number) => act(() => jest.advanceTimersByTimeAsync(ms));

let listeners: Set<(state: AppStateStatus) => void>;
let changeNetwork: (state: NetworkState) => void;
async function go(state: AppStateStatus) {
  await act(async () => {
    AppState.currentState = state;
    listeners.forEach((listener) => listener(state));
  });
}

beforeEach(() => {
  jest.useFakeTimers();
  listeners = new Set();
  AppState.currentState = 'active';
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_, listener) => {
    const change = listener as (state: AppStateStatus) => void;
    listeners.add(change);
    return { remove: () => void listeners.delete(change) };
  });
  jest.mocked(addNetworkStateListener).mockImplementation((listener) => {
    changeNetwork = listener;
    return { remove: () => undefined };
  });
  request.mockReset();
  request.mockImplementation(async () => reply(healthy));
});
afterEach(() => jest.useRealTimers());

async function open() {
  const lock: SavedLock = await saveNewPin(PIN);
  const wrapper = ({ children }: { children: ReactNode }) => (
    <LockProvider saved={lock}>
      <SessionProvider saved={session}>{children}</SessionProvider>
    </LockProvider>
  );
  const { result } = await renderHook(() => ({ ...useConnection(), ...useLock() }), { wrapper });
  await pass(10);
  await act(() => result.current.unlockWithPin(PIN));
  await pass(10);
  return result;
}

test('coming back to the locked app asks once, whatever else happens under the lock', async () => {
  await open();
  await go('background');
  await pass(10);
  request.mockClear();
  await go('active');
  await pass(10);
  await act(async () => changeNetwork({ isConnected: true }));
  await pass(10_000);
  expect(request).toHaveBeenCalledTimes(1);
});

test('asks nothing in the background, also when Tailscale only got ready there', async () => {
  await open();
  let ready: () => void = () => undefined;
  jest.mocked(PiTailnet.start).mockReturnValueOnce(new Promise((resolve) => (ready = () => resolve(undefined))));
  await pass(2_000);
  request.mockClear();
  await go('inactive');
  await act(async () => ready());
  await pass(10_000);
  expect(request).not.toHaveBeenCalled();
});

test('an answer from before the network went away does not count, and its return asks again', async () => {
  const connection = await open();
  let answer: (text: string) => void = () => undefined;
  request.mockImplementationOnce(() => new Promise((resolve) => (answer = resolve)));
  await pass(2_000);
  await act(async () => changeNetwork({ isConnected: false }));
  await act(async () => answer(reply(healthy)));
  expect(connection.current.error?.code).toBe('offline');
  await act(async () => changeNetwork({ isConnected: true }));
  await pass(10);
  expect(connection.current.error).toBeNull();
});

describe('graphs', () => {
  const openGraphs = () =>
    renderHook(({ token }: { token: string }) => useHistories(ADDRESS, token), { initialProps: { token: 'a' } });

  test('two screens that want the same one ask once', async () => {
    const { result } = await openGraphs();
    request.mockImplementation(async () => graph(4));
    await act(() => Promise.all([result.current.loadHistory('cpu'), result.current.loadHistory('cpu')]));
    expect(request).toHaveBeenCalledTimes(1);
    expect(result.current.histories['cpu']?.history?.values).toEqual([4, 4]);
  });

  test('a late one of the last login changes nothing', async () => {
    const { result, rerender } = await openGraphs();
    let answer: (text: string) => void = () => undefined;
    request.mockImplementationOnce(() => new Promise((resolve) => (answer = resolve)));
    await act(async () => void result.current.loadHistory('cpu'));
    await rerender({ token: 'b' });
    request.mockImplementation(async () => graph(9));
    await act(() => result.current.loadHistory('cpu'));
    await act(async () => answer(graph(1)));
    expect(result.current.histories['cpu']?.history?.values).toEqual([9, 9]);
  });
});
