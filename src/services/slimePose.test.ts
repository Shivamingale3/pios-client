import { ASLEEP, headerPose, headerSize, slimePose, slimeSize } from './slimePose';
import { type SlimeMood } from '@/types/slime';

const sleeping: SlimeMood = { time: 0, wake: 0, wrong: 0, digit: 1, peek: 0, lookX: 0, lookY: 0, landed: 0 };
const awake = { ...sleeping, wake: 3.5 };
const pose = (change: Partial<SlimeMood>, from = awake) => slimePose({ ...from, ...change });

test('asleep only its head shows, with both eyes closed', () => {
  expect(ASLEEP.y).toBe(226);
  expect([ASLEEP.left.height, ASLEEP.right.height]).toEqual([8, 8]);
});

test('it rises as it wakes, and one eye opens before the other', () => {
  expect(pose({}).y).toBe(78);
  const waking = pose({ wake: 0.45 });
  expect(waking.left.height).toBeGreaterThan(waking.right.height + 10);
  expect(pose({}).right.height).toBeGreaterThan(40);
});

test('only one eye opens during a check, and it stays low', () => {
  const peeking = pose({ peek: 1 }, sleeping);
  expect(peeking.left.height).toBeGreaterThan(40);
  expect(peeking.right.height).toBe(8);
  expect(peeking.y).toBeGreaterThan(150);
});

test('a wrong PIN narrows its eyes, turns its head and sends it out of sight', () => {
  const early = pose({ wrong: 0.15 });
  expect(early.left.height).toBe(8);
  expect(early.turn).not.toBe(0);
  expect(pose({ wrong: 1.3 }).y).toBeGreaterThanOrEqual(ASLEEP.y);
});

test('its eyes follow a finger, and glance down at a digit', () => {
  expect(pose({ lookX: 1 }).left.x).toBeGreaterThan(pose({ lookX: -1 }).left.x);
  expect(pose({ digit: 0.16 }).left.y).toBeGreaterThan(pose({}).left.y);
});

test('on landing it is the slime of the header, seen through a higher edge', () => {
  const landed = pose({ landed: 1 });
  const header = headerPose(1);
  expect(landed.y - header.y).toBe(30);
  expect(landed.left.height).toBe(header.left.height);
  expect(landed.left.width).toBe(header.left.width);
  expect(landed.left.y).toBe(header.left.y);
});

test('it never reaches over the top of its room, and the logo stays 24 to 28 points wide', () => {
  expect(slimeSize(390, 480)).toBe(390);
  expect(slimeSize(390, 200)).toBe(260);
  expect([headerSize(1), headerSize(3.9), headerSize(9)]).toEqual([24, expect.closeTo(27.3), 28]);
});
