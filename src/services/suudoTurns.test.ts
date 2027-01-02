import { letGoes, nextTurn, playersFor, shadowBetween } from './suudoTurns';
import { type PartTurn } from '@/types/suudo';

const part = (length: number, repeats = false): PartTurn => ({ length, repeats });
const first = (index: number) => ({ part: index, second: false });
const second = (index: number) => ({ part: index, second: true });

const films = [part(1300), part(4400, true), part(1767)];
const calm = [part(3600), part(4400, true)];
const asleep = [part(4400, true), part(1900)];
const sending = [part(1100), part(2200, true), part(900), part(2200, true), part(900), part(2200, true), part(1500)];

describe('nextTurn', () => {
  it('lets a part play until its end', () => {
    expect(nextTurn(films, first(0), 0, 0)).toBeNull();
    expect(nextTurn(films, first(1), 4366, 0)).toBeNull();
  });

  it('goes from the start into the repeat, where two players take turns', () => {
    expect(nextTurn(films, first(0), 1300, 0)).toEqual(first(1));
    expect(nextTurn(films, first(1), 4400, 0)).toEqual(second(1));
    expect(nextTurn(films, second(1), 4399.9, 0)).toEqual(first(1));
  });

  it('goes to the ending straight away when what it waited for is there', () => {
    expect(nextTurn(films, first(0), 100, 1)).toEqual(first(2));
    expect(nextTurn(films, second(1), 2000, 1)).toEqual(first(2));
    expect(nextTurn(asleep, first(0), 2000, 1)).toEqual(first(1));
  });

  it('stays at the ending', () => {
    expect(nextTurn(films, first(2), 0, 1)).toBeNull();
    expect(nextTurn(films, first(2), 1767, 1)).toBeNull();
  });

  it('keeps repeating when there is no ending', () => {
    expect(nextTurn(calm, first(0), 100, 1)).toBeNull();
    expect(nextTurn(calm, first(1), 100, 1)).toBeNull();
    expect(nextTurn(calm, first(1), 4400, 1)).toEqual(second(1));
  });

  it('goes on one step for each repeat that is over', () => {
    expect(nextTurn(sending, first(1), 500, 1)).toEqual(first(2));
    expect(nextTurn(sending, first(2), 500, 1)).toBeNull();
    expect(nextTurn(sending, first(2), 900, 1)).toEqual(first(3));
    expect(nextTurn(sending, first(3), 500, 1)).toBeNull();
  });

  it('shows every step between when several are over at once, without the repeats', () => {
    expect(nextTurn(sending, first(1), 500, 3)).toEqual(first(2));
    expect(nextTurn(sending, first(2), 500, 3)).toBeNull();
    expect(nextTurn(sending, first(2), 900, 3)).toEqual(first(4));
    expect(nextTurn(sending, first(4), 900, 3)).toEqual(first(6));
  });
});

describe('playersFor', () => {
  it('opens the part that plays and the two after it', () => {
    expect(playersFor(films, 0)).toEqual([first(0), first(1), second(1), first(2)]);
    expect(playersFor(sending, 1)).toEqual([first(1), second(1), first(2), first(3), second(3)]);
    expect(playersFor(films, 2)).toEqual([first(2)]);
  });
});

describe('shadowBetween', () => {
  it('goes from one place to the other', () => {
    const from = { x: 0, y: 10, halfWidth: 20, halfHeight: 4 };
    const to = { x: 10, y: 20, halfWidth: 40, halfHeight: 8 };
    expect(shadowBetween(from, to, 0)).toEqual(from);
    expect(shadowBetween(from, to, 0.5)).toEqual({ x: 5, y: 15, halfWidth: 30, halfHeight: 6 });
  });
});

describe('letGoes', () => {
  it('counts the repeats that something comes after', () => {
    expect([films, calm, asleep, sending].map(letGoes)).toEqual([1, 0, 1, 3]);
  });
});
