import { PiTailnet } from '@pi-tailnet';

import { loadHistory, loadReadings } from './piApi';
import { healthy, withoutDisk } from '@/testing/readings';

const request = jest.mocked(PiTailnet.request);
const ADDRESS = 'http://100.64.0.1:4200';
const token = 't'.repeat(43);
const answer = (body: unknown) => request.mockResolvedValueOnce(JSON.stringify({ status: 200, body: JSON.stringify(body) }));

test('reads what Go writes, also with parts that are missing', async () => {
  // The server also sends these two, which Home doesn't show
  answer({ ...healthy, network: null, disks: withoutDisk('data'), time: '2027-01-02T14:46:00Z', mistakes: [{ line: 3, text: 'x' }] });
  const readings = await loadReadings(ADDRESS, token);
  expect(readings.network).toBeNull();
  expect(readings.disks[1]?.space).toBeNull();
});

test.each([
  ['without cores', { ...healthy, cpu: { ...healthy.cpu, cores: [] } }],
  ['with a trouble that the app does not know', { ...healthy, troubles: [{ kind: 'wet', series: 'cpu' }] }],
  ['without memory', { ...healthy, memory: { ...healthy.memory, totalBytes: 0 } }],
])('refuses readings %s', async (_, body) => {
  answer(body);
  await expect(loadReadings(ADDRESS, token)).rejects.toMatchObject({ code: 'unexpected' });
});

test('asks for the graph of one series by its name', async () => {
  answer({ series: 'disk:data disk', from: '2027-01-02T14:46:00Z', stepSeconds: 60, values: [1, null] });
  expect((await loadHistory(ADDRESS, token, 'disk:data disk')).values).toEqual([1, null]);
  expect(JSON.parse(request.mock.lastCall?.[0] ?? '')).toMatchObject({ url: `${ADDRESS}/v1/readings/history?series=disk%3Adata%20disk` });
});
