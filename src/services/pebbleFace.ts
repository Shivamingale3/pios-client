import { type PebbleFace } from '@/types/pebble';
import { type Connection } from '@/types/state';

const twoDigits = (value: number) => String(value).padStart(2, '0');

/** The drawn Pi only says what the app really knows: whether the Pi answers, and when it last did. */
export function pebbleFace({ states, error, seenAt }: Pick<Connection, 'states' | 'error' | 'seenAt'>): PebbleFace {
  const seen = seenAt && `${twoDigits(seenAt.getHours())}:${twoDigits(seenAt.getMinutes())}`;
  if (error) return { kind: 'unreachable', seen };
  return { kind: states.pios === 'good' ? 'connected' : 'connecting', seen };
}
