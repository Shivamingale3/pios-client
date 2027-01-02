import { type Palette, type Tint } from '@/types/theme';

// Taken from the approved mock-up
const light: Palette = {
  background: '#eff1f3',
  card: '#ffffff',
  raised: '#e3e7ea',
  text: '#14171a',
  muted: '#59626a',
  outline: '#b4bcc3',
  good: '#137a49',
  bad: '#c4332d',
  busy: '#8f5600',
  button: '#14171a',
  onButton: '#ffffff',
};

// Pure black, so an AMOLED screen switches those pixels off (decision 70)
const dark: Palette = {
  background: '#000000',
  card: '#16181b',
  raised: '#2a2d32',
  text: '#f3f5f6',
  muted: '#a3a9b1',
  outline: '#474d52',
  good: '#56cf97',
  bad: '#ff7069',
  busy: '#f5b942',
  button: '#f3f5f6',
  onButton: '#101215',
};

export const palettes = { light, dark };

/** The panel with the buttons on the lock screen, which the slime peeks over. */
export const lockPanel = { background: '#0d0f11', edge: '#25282b' } as const;

export const tints: Record<'light' | 'dark', Record<Tint, { block: string; text: string }>> = {
  light: {
    mint: { block: '#a8dfd1', text: '#07302a' },
    blue: { block: '#b7d1f8', text: '#0b1f42' },
    good: { block: '#a5dabd', text: '#0c2519' },
    bad: { block: '#f4aa9f', text: '#330b08' },
    unknown: { block: '#cbd3d9', text: '#14191d' },
  },
  dark: {
    mint: { block: '#000000', text: '#ffffff' },
    blue: { block: '#000000', text: '#ffffff' },
    good: { block: '#000000', text: '#ffffff' },
    bad: { block: '#000000', text: '#ffffff' },
    unknown: { block: '#000000', text: '#ffffff' },
  },
};
