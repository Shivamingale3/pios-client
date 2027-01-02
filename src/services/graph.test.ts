import { graphLines, graphOf } from './graph';

const from = '2027-01-01T10:00:00Z';
const history = (values: (number | null)[]) => ({ from, stepSeconds: 60, values });

test('a full day becomes few points, with its real lowest and highest values', () => {
  const values = Array.from({ length: 1440 }, (_, minute) => (minute === 700 ? 99 : minute === 20 ? 1 : 50));
  const graph = graphOf(history(values));
  expect(graph?.points).toHaveLength(240);
  expect(graph).toMatchObject({ hours: 24, first: false, lowest: 1, highest: 99 });
  expect(graph?.average).toBeCloseTo(50, 0);
  expect(graph?.points.at(-1)?.time).toBe(Date.parse(from) + 1439 * 60_000);
});

test('knows that the first day is still going on', () => {
  expect(graphOf(history(Array.from({ length: 180 }, () => 5)))).toMatchObject({ hours: 3, first: true });
});

test('there is no graph without two values', () => {
  expect(graphOf(history([]))).toBeNull();
  expect(graphOf(history([null, 4, null]))).toBeNull();
});

test('leaves a gap where the Pi was off', () => {
  const graph = graphOf(history([10, 20, null, 30, 40]));
  expect(graph?.points.map(({ value }) => value)).toEqual([10, 20, null, 30, 40]);
  const lines = graphLines(graph?.points ?? [], 100);
  expect(lines.map(({ line }) => line)).toEqual(['M0 90L25 80', 'M75 70L100 60']);
  expect(lines[0]?.area).toBe('M0 90L25 80L25 100L0 100Z');
});

test('a short time off is still seen in a full day', () => {
  const graph = graphOf(history(Array.from({ length: 1440 }, (_, minute) => (minute === 700 ? null : 50))));
  expect(graphLines(graph?.points ?? [], 100)).toHaveLength(2);
  expect(graph?.average).toBe(50);
});

test('stays inside the box', () => {
  expect(graphLines([{ time: 0, value: 120 }, { time: 1, value: -3 }], 100)[0]?.line).toBe('M0 0L100 100');
});
