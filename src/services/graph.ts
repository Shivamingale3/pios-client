import { type Graph, type GraphPoint, type History } from '@/types/readings';

const HOUR_MS = 3_600_000;
/** More than this can't be told apart on a phone. */
const MOST_POINTS = 240;
/** The first hours are over a little before the day is full: the oldest values go at any moment. */
const FULL_DAY_MS = 23.5 * HOUR_MS;

const mean = (values: readonly number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
const known = (values: readonly (number | null)[]) => values.filter((value) => value !== null);

/** Less than a day has been saved. */
export const isFirstDay = ({ values, stepSeconds }: History): boolean =>
  values.length > 0 && values.length * stepSeconds * 1000 < FULL_DAY_MS;

/** What the graph draws and says, or null while there is nothing to draw a line with. */
export function graphOf(history: History): Graph | null {
  const { from, stepSeconds, values } = history;
  const all = known(values);
  if (all.length < 2) return null;
  const step = stepSeconds * 1000;
  const start = Date.parse(from);
  const together = Math.ceil(values.length / MOST_POINTS);
  const points: GraphPoint[] = [];
  for (let index = 0; index < values.length; index += together) {
    const some = values.slice(index, index + together);
    const last = Math.min(index + together, values.length) - 1;
    points.push({ time: start + last * step, value: some.includes(null) ? null : mean(known(some)) });
  }
  return {
    points,
    hours: Math.max(1, Math.round((values.length * step) / HOUR_MS)),
    first: isFirstDay(history),
    lowest: all.reduce((low, value) => Math.min(low, value)),
    average: mean(all),
    highest: all.reduce((high, value) => Math.max(high, value)),
  };
}

/** The lines to draw in a box of 100 by 100: a new one after each time that the Pi was off. */
export function graphLines(points: readonly GraphPoint[], top: number): { line: string; area: string }[] {
  const last = Math.max(1, points.length - 1);
  const pieces: { x: number; y: number }[][] = [];
  let piece: { x: number; y: number }[] | null = null;
  points.forEach(({ value }, index) => {
    if (value === null) {
      piece = null;
      return;
    }
    if (!piece) pieces.push((piece = []));
    piece.push({ x: (index / last) * 100, y: 100 - Math.min(1, Math.max(0, value / top)) * 100 });
  });
  const write = (number: number) => Number(number.toFixed(2));
  return pieces.map((spots) => {
    const line = spots.map(({ x, y }, index) => `${index === 0 ? 'M' : 'L'}${write(x)} ${write(y)}`).join('');
    return { line, area: `${line}L${write(spots.at(-1)?.x ?? 0)} 100L${write(spots[0]?.x ?? 0)} 100Z` };
  });
}
