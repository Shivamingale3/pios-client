import { type Amount } from '@/types/readings';

/** Memory is counted in steps of 1024, disks and networks in steps of 1000. */
export const GIBI = 2 ** 30;
const GIGA = 1e9;
const MEGA = 1e6;
const KILO = 1e3;

export const percent = (value: number): Amount => ({ value: String(Math.round(value)), unit: '%' });
export const celsius = (value: number): Amount => ({ value: String(Math.round(value)), unit: '°C' });
export const memory = (bytes: number): Amount => ({ value: (bytes / GIBI).toFixed(1), unit: 'GB' });

/** How much memory is built in: the system keeps a little of it for itself. */
export const memorySize = (bytes: number): number => Math.ceil(bytes / GIBI);

/** `like`: another speed that it stands beside, to use the same unit. */
export function speed(bytesPerSecond: number, like = bytesPerSecond): Amount {
  if (like >= 0.95 * MEGA) return { value: (bytesPerSecond / MEGA).toFixed(1), unit: 'MB/s' };
  return { value: String(Math.round(bytesPerSecond / KILO)), unit: 'KB/s' };
}

export function space(bytes: number): string {
  if (bytes >= 1000 * GIGA) return `${(bytes / 1000 / GIGA).toFixed(1)} TB`;
  return `${bytes >= 10 * GIGA ? Math.round(bytes / GIGA) : (bytes / GIGA).toFixed(1)} GB`;
}

export const inWords = ({ value, unit }: Amount): string => `${value} ${unit}`;

const twoDigits = (value: number) => String(value).padStart(2, '0');
/** "14:32" */
export const clockTime = (time: Date): string => `${twoDigits(time.getHours())}:${twoDigits(time.getMinutes())}`;

/** "Today at 14:26", or with the date when it's longer ago. */
export function dayAndTime(time: Date, now: Date): string {
  const day = time.toDateString() === now.toDateString() ? 'Today' : time.toLocaleDateString(undefined, { day: 'numeric', month: 'long' });
  return `${day} at ${clockTime(time)}`;
}
