import { PiTailnet } from '@pi-tailnet';

import { connectTailnet } from './tailnet';

const status = jest.mocked(PiTailnet.status);

beforeEach(() => {
  jest.useFakeTimers();
  status.mockResolvedValue('Running');
});
afterEach(() => jest.useRealTimers());

async function connect(authKey?: string): Promise<unknown> {
  const result = connectTailnet(authKey).catch((error: unknown) => error);
  await jest.advanceTimersByTimeAsync(60_000);
  return result;
}

test('keeps one encryption key, and forgets an old login only when there is none', async () => {
  await connect('tskey-auth-a');
  await connect();
  const starts = jest.mocked(PiTailnet.start).mock.calls.map(([options]) => JSON.parse(options) as Record<string, string>);
  expect(starts[0]?.stateKey).toHaveLength(44);
  expect(starts[1]?.stateKey).toBe(starts[0]?.stateKey);
  expect(PiTailnet.forget).toHaveBeenCalledTimes(1);
});

test('waits while it is starting', async () => {
  status.mockResolvedValueOnce('NoState').mockResolvedValueOnce('NeedsLogin').mockResolvedValueOnce('Starting');
  expect(await connect('tskey-auth-a')).toBeUndefined();
});

test('says why it cannot connect', async () => {
  status.mockResolvedValue('NeedsLogin');
  expect(await connect('tskey-auth-used')).toMatchObject({ code: 'code-ended' });
  expect(await connect()).toMatchObject({ code: 'disconnected' });
  status.mockResolvedValue('Starting');
  expect(await connect()).toMatchObject({ code: 'no-answer' });
});
