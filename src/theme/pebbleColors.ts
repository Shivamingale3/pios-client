import { type PebbleColors } from '@/types/pebble';

// Taken from the approved mock-up
export const pebbleColors: PebbleColors = { top: '#d5dddb', side: '#e3e9e7', front: '#f8faf9', frame: '#e6ebe9' };

export const pebbleScreenColors = {
  glass: '#0b1114',
  text: '#f2f7f6',
  muted: '#a3a9b1',
  good: '#56cf97',
  busy: '#f5b942',
} as const;
