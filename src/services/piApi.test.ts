import { PiTailnet } from '@pi-tailnet';

import { claimCode, loadAlerts, logIn } from './piApi';

const request = jest.mocked(PiTailnet.request);
const ADDRESS = 'http://100.64.0.1:4200';
const token = 't'.repeat(43);
const me = { user: { name: 'Owner', role: 'admin' }, device: { id: 'd1', name: 'Phone' } };
const answer = (status: number, body: unknown) =>
  request.mockResolvedValueOnce(JSON.stringify({ status, body: typeof body === 'string' ? body : JSON.stringify(body) }));

test('logs in with the secret of this phone', async () => {
  answer(200, { ...me, token });
  expect(await logIn(ADDRESS, 'secret', 'owner', 'pass')).toEqual({ ...me, token });
  expect(JSON.parse(request.mock.lastCall?.[0] ?? '')).toEqual({
    method: 'POST',
    url: `${ADDRESS}/v1/login`,
    headers: { Authorization: 'Device secret', 'Content-Type': 'application/json' },
    body: '{"login":"owner","password":"pass"}',
    timeoutMs: 30_000,
  });
});

test('passes on what the Pi says about wrong tries', async () => {
  answer(401, { error: { code: 'wrong_login', message: 'x', triesLeft: 2, waitSeconds: 0 } });
  await expect(logIn(ADDRESS, 's', 'a', 'b')).rejects.toMatchObject({ code: 'wrong-login', details: { triesLeft: 2 } });
  answer(429, { error: { code: 'wait', message: 'x', waitSeconds: 30 } });
  await expect(logIn(ADDRESS, 's', 'a', 'b')).rejects.toMatchObject({ code: 'wait', details: { waitSeconds: 30 } });
});

test.each([
  ['a used code', 410, { error: { code: 'code_ended', message: 'x' } }, 'code-ended'],
  ['a new kind of problem', 400, { error: { code: 'new', message: 'x' } }, 'unexpected'],
  ['a page that is not JSON', 502, '<html>', 'unexpected'],
  ['a reply with missing fields', 201, { user: me.user }, 'unexpected'],
])('handles %s', async (_, status, body, code) => {
  answer(status, body);
  await expect(claimCode(ADDRESS, 'c', 's', 'Phone')).rejects.toMatchObject({ code });
});

test('handles no connection', async () => {
  request.mockRejectedValueOnce(new Error('tailnet: no answer'));
  await expect(loadAlerts(ADDRESS, token)).rejects.toMatchObject({ code: 'no-answer' });
});

test('reads the alerts that Go writes', async () => {
  answer(200, { alerts: [{ id: 1, text: 'hi', time: '2027-01-01T14:00:00.123Z' }] });
  expect(await loadAlerts(ADDRESS, token)).toHaveLength(1);
});

test('turns Tailscale on before every request, because the app may just have started', async () => {
  answer(200, { alerts: [] });
  await loadAlerts(ADDRESS, token);
  expect(PiTailnet.start).toHaveBeenCalled();
});
