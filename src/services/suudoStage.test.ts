import { acts } from './suudo/acts';
import { afterEnd, afterWish, firstAct, fitIn, homeBox, startsAgain } from './suudoStage';

test('after the lock it wakes up, stands up, and only then does what is asked', () => {
  const waking = firstAct('hot', 1, true);
  expect(waking).toEqual({ act: 'waking', done: 0 });
  expect(afterWish(waking, 'good', 1)).toBeNull();
  const rising = afterEnd('waking', 'good', 1);
  expect(rising.act).toBe('rising');
  expect(afterEnd(rising.act, 'missing', 1).act).toBe('missing');
});

test('an action that can end does so before the next one', () => {
  const ending = afterWish({ act: 'check', done: 0 }, 'good', 1);
  expect(ending).toEqual({ act: 'check', done: 1 });
  expect(afterWish({ act: 'check', done: 1 }, 'good', 1)).toBeNull();
  // Wanted again in the meantime: it finishes, and starts from the beginning
  expect(afterWish({ act: 'check', done: 1 }, 'check', 1)).toBeNull();
  expect(startsAgain({ act: 'check', done: 1 }, afterEnd('check', 'check', 1))).toBe(true);
});

test('any other action makes place at once', () => {
  expect(afterWish({ act: 'good', done: 0 }, 'hot', 1)).toEqual({ act: 'hot', done: 0 });
});

test('the board gets a note for each trouble, and starts again when one goes', () => {
  expect(firstAct('many', 2, false)).toEqual({ act: 'many', done: 1 });
  expect(firstAct('many', 7, false)).toEqual({ act: 'many', done: 2 });
  const more = afterWish({ act: 'many', done: 1 }, 'many', 3);
  expect(more && startsAgain({ act: 'many', done: 1 }, more)).toBe(false);
  const fewer = afterWish({ act: 'many', done: 2 }, 'many', 2);
  expect(fewer && startsAgain({ act: 'many', done: 2 }, fewer)).toBe(true);
});

test('every action stays near its place, on the same ground', () => {
  const box = homeBox(390, 844);
  for (const clip of Object.values(acts)) {
    const { scale, bottom } = fitIn(clip, box);
    expect(clip.width * scale).toBeLessThanOrEqual(box.width * 1.151);
    expect(clip.height * scale).toBeLessThanOrEqual(box.height * 1.101);
    const ground = clip.parts.at(-1)?.shadow.to.y ?? 0;
    expect(bottom + (clip.height - ground) * scale).toBeCloseTo(box.height * 0.08);
  }
});
