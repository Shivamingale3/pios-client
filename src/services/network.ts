import * as Network from 'expo-network';

import { AppError } from './appError';

const isOff = (state: Network.NetworkState) => state.isConnected === false;

/** Says at once that the phone has no network, instead of trying to reach the Pi and blaming it. */
export async function requireNetwork(): Promise<void> {
  const state = await Network.getNetworkStateAsync().catch(() => null); // not known: just try
  if (state && isOff(state)) throw new AppError('offline');
}

/** Calls back with false when the phone loses its network, and true when it has one again. */
export const watchNetwork = (onChange: (connected: boolean) => void) =>
  Network.addNetworkStateListener((state) => onChange(!isOff(state)));
