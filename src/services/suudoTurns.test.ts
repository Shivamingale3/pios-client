import { nextPlayer } from './suudoTurns';

describe('nextPlayer', () => {
  it('lets a part play until its end', () => {
    expect(nextPlayer('start', 0, 1300, false)).toBeNull();
    expect(nextPlayer('roundA', 4366, 4400, false)).toBeNull();
  });

  it('goes from the start into the repeat, where two players take turns', () => {
    expect(nextPlayer('start', 1300, 1300, false)).toBe('roundA');
    expect(nextPlayer('roundA', 4400, 4400, false)).toBe('roundB');
    expect(nextPlayer('roundB', 4399.9, 4400, false)).toBe('roundA');
  });

  it('goes to the ending straight away when what it waited for is there', () => {
    expect(nextPlayer('start', 100, 1300, true)).toBe('end');
    expect(nextPlayer('roundB', 2000, 4400, true)).toBe('end');
  });

  it('stays at the ending', () => {
    expect(nextPlayer('end', 0, 1800, true)).toBeNull();
    expect(nextPlayer('end', 1800, 1800, true)).toBeNull();
  });
});
