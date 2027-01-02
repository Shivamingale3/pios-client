import { type PebbleColors } from '@/types/pebble';

// Taken from the approved mock-up
export const pebbleColors: Record<'awake' | 'asleep', PebbleColors> = {
  awake: { top: '#d5dddb', side: '#e3e9e7', front: '#f8faf9', frame: '#e6ebe9' },
  // In the shade: solid colours, never see-through
  asleep: { top: '#a4aaac', side: '#9fa5a7', front: '#c9cdce', frame: '#b2b7b9' },
};

export const pebbleScreenColors = {
  glass: '#0b1114',
  text: '#f2f7f6',
  muted: '#a3a9b1',
  good: '#56cf97',
  busy: '#f5b942',
  pin: '#f3f5f6',
} as const;
