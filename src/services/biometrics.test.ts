import { authenticateAsync, type LocalAuthenticationError } from 'expo-local-authentication';

import { askBiometrics } from './biometrics';

const failWith = (error: LocalAuthenticationError) =>
  jest.mocked(authenticateAsync).mockResolvedValueOnce({ success: false, error });

test('only a passed check counts as passed', async () => {
  expect(await askBiometrics('Unlock')).toBe('passed');
  failWith('authentication_failed');
  expect(await askBiometrics('Unlock')).toBe('failed');
  failWith('user_cancel');
  expect(await askBiometrics('Unlock')).toBe('use-pin');
  failWith('system_cancel');
  expect(await askBiometrics('Unlock')).toBe('interrupted');
});
