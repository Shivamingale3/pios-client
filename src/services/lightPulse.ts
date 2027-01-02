import { type ConnectionStates } from '@/types/components';
import { type PointKey, type PointLook } from '@/types/connection';

export const POINT_KEYS = ['internet', 'tailscale', 'pi', 'pios'] as const satisfies readonly PointKey[];
export const POINT_NAMES: Record<PointKey, string> = { internet: 'Internet', tailscale: 'Tailscale', pi: 'Pi', pios: 'PiOS' };
/** The light goes from Internet to PiOS and rests for one more step before it starts again. */
export const PULSE_MS = 3600;

/** How far the light is between point `index` and the next one, 0 to 1. Null when it's elsewhere. */
export function pulseAt(clock: number, index: number): number | null {
  'worklet';
  const along = clock * POINT_KEYS.length - index;
  return along >= 0 && along < 1 ? along : null;
}

/** Before the first answer nothing is known, so the light searches. After that, what lies behind the
 * broken point is dim. */
export function pointLooks(states: ConnectionStates): Record<PointKey, PointLook> {
  const checking = POINT_KEYS.every((key) => states[key] === 'unknown');
  const lookOf = (key: PointKey): PointLook => {
    const state = states[key];
    return state !== 'unknown' ? state : checking ? 'checking' : 'dim';
  };
  return { internet: lookOf('internet'), tailscale: lookOf('tailscale'), pi: lookOf('pi'), pios: lookOf('pios') };
}
