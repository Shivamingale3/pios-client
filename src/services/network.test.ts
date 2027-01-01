import { getNetworkStateAsync } from 'expo-network';

import { requireNetwork } from './network';

const state = jest.mocked(getNetworkStateAsync);

test('says so when the phone has no network', async () => {
  state.mockResolvedValueOnce({ isConnected: false });
  await expect(requireNetwork()).rejects.toMatchObject({ code: 'offline' });
});

test('tries anyway when the phone does not know', async () => {
  state.mockRejectedValueOnce(new Error('unknown'));
  await expect(requireNetwork()).resolves.toBeUndefined();
  state.mockResolvedValueOnce({});
  await expect(requireNetwork()).resolves.toBeUndefined();
});
