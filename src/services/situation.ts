import { inWords, celsius, space } from './amounts';
import { type AppError } from './appError';
import { inSentence, sensorOf } from './readingInfo';
import { type ConnectionStates } from '@/types/components';
import { type Readings, type Trouble } from '@/types/readings';
import { type Situation } from '@/types/situation';

/** How long the app has been waiting for the first answer, or for one that the person asked for. */
export type Waiting = 'no' | 'short' | 'long' | 'stuck';

interface Known {
  waiting: Waiting;
  error: AppError | null;
  states: ConnectionStates;
  readings: Readings | null;
  /** The last trouble went away a moment ago. */
  solved: boolean;
  firstDay: boolean;
}

const retry = { kind: 'retry', label: 'Try again' } as const;

function lostWay(error: AppError, { tailscale, pi }: ConnectionStates): Situation {
  const lost = { tint: 'unknown', issues: [] } as const;
  if (error.code === 'disconnected') {
    return { ...lost, act: 'link', title: 'Not connected any more', text: 'Please scan a new code to reach me.', help: { kind: 'scan', label: 'Scan a new code' } };
  }
  if (error.code === 'offline') {
    return { ...lost, act: 'noNet', title: 'No internet', text: 'Please check your Wi-Fi or mobile data.', help: retry };
  }
  if (tailscale === 'bad') {
    return { ...lost, act: 'link', title: 'Tailscale is off', text: 'Please turn it on to reach me.', help: { ...retry, label: 'Turn on' } };
  }
  if (pi === 'bad') {
    return { ...lost, act: 'offline', title: 'I’m offline', text: 'Please check my power and cable.', help: retry };
  }
  return { ...lost, act: 'noAnswer', title: 'PiOS isn’t answering', text: 'I’m switched on. Give me a minute, or restart me with my button.', help: retry };
}

/** The trouble in a few words, for the list of several. */
function inShort({ kind, series }: Trouble, { sensors, disks }: Readings): string {
  const disk = disks.find((one) => one.series === series);
  const sensor = sensors.find((one) => one.series === series);
  const name = disk?.name ?? sensor?.name ?? 'A part';
  if (kind === 'hot') return `${name} too hot`;
  if (kind === 'full') return `${name} almost full`;
  return sensor ? `${name} sensor missing` : `${name} missing`;
}

function troubled({ kind, series }: Trouble, readings: Readings): Situation {
  const bad = { tint: 'bad', issues: [], help: { kind: 'show', label: 'Show me', series } } as const;
  const disk = readings.disks.find((one) => one.series === series);
  const sensor = readings.sensors.find((one) => one.series === series);
  if (kind === 'missing') {
    const name = disk ? `my ${inSentence(disk.name)}` : `the sensor of my ${inSentence(sensor?.name ?? 'board')}`;
    return { ...bad, act: 'missing', title: `I can’t find ${name}`, text: disk ? 'Please check its cable.' : 'So I don’t know how hot it is.' };
  }
  if (kind === 'full') {
    const left = disk?.space ? `I have ${space(disk.space.freeBytes)} left.` : 'There is little space left.';
    return { ...bad, act: 'full', title: `My ${inSentence(disk?.name ?? 'disk')} is almost full`, text: left };
  }
  const name = inSentence(sensor?.name ?? 'board');
  const degrees = inWords(celsius(sensor?.celsius ?? 0));
  return readings.disks.some((one) => sensorOf(one, readings)?.series === series)
    ? { ...bad, act: 'hot', title: `My ${name} is hot`, text: `It’s at ${degrees}.` }
    : { ...bad, act: 'hot', title: 'I’m too hot', text: `My ${name} is at ${degrees}.` };
}

/** What Suudo does and says on Home (decisions 83, 84, 87 and 91). */
export function situationOf({ waiting, error, states, readings, solved, firstDay }: Known): Situation {
  const fine = { tint: 'good', issues: [], help: null } as const;
  if (waiting !== 'no') {
    const busy = { ...fine, tint: 'busy' } as const;
    if (waiting === 'stuck') return { ...busy, act: 'check', title: 'Still waiting', text: 'No reply yet.', help: retry };
    return { ...busy, act: waiting === 'long' ? 'check' : 'good', title: 'One moment', text: 'I’m checking my readings.' };
  }
  if (error) return lostWay(error, states);
  const [trouble, ...more] = readings?.troubles ?? [];
  if (readings && trouble) {
    if (more.length === 0) return troubled(trouble, readings);
    const issues = [trouble, ...more].map((one) => ({ series: one.series, label: inShort(one, readings) }));
    return { act: 'many', tint: 'bad', title: 'Several problems', text: '', help: null, issues };
  }
  if (solved) return { ...fine, act: 'solved', title: 'All clear', text: 'I’m back to normal.' };
  return { ...fine, act: 'good', title: 'All good', text: firstDay ? 'I’m recording my first day.' : 'I’m running smoothly.' };
}
