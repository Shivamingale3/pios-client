import { AppError } from './appError';
import { pebbleFace } from './pebbleFace';
import { type ConnectionStates } from '@/types/components';

const good: ConnectionStates = { internet: 'good', tailscale: 'good', pi: 'good', pios: 'good' };
const unknown: ConnectionStates = { internet: 'unknown', tailscale: 'unknown', pi: 'unknown', pios: 'unknown' };
const seenAt = new Date(2027, 0, 1, 9, 5);

test('says connected only after the Pi answered', () => {
  expect(pebbleFace({ states: unknown, error: null, seenAt: null })).toEqual({ kind: 'connecting', seen: null });
  expect(pebbleFace({ states: good, error: null, seenAt })).toEqual({ kind: 'connected', seen: '09:05' });
});

test('says when the Pi last answered once it stops', () => {
  const error = new AppError('no-answer');
  expect(pebbleFace({ states: { ...good, pi: 'bad' }, error, seenAt })).toEqual({ kind: 'unreachable', seen: '09:05' });
  expect(pebbleFace({ states: unknown, error, seenAt: null })).toEqual({ kind: 'unreachable', seen: null });
});
