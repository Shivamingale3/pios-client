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
  button: '#14171a',
  onButton: '#ffffff',
};

const dark: Palette = {
  background: '#08090b',
  card: '#14161a',
  raised: '#22252b',
  text: '#f3f5f6',
  muted: '#a3a9b1',
  outline: '#474d52',
  good: '#56cf97',
  bad: '#ff7069',
  button: '#f3f5f6',
  onButton: '#101215',
};

export const palettes = { light, dark };

export const tints: Record<'light' | 'dark', Record<Tint, { block: string; text: string }>> = {
  light: {
    mint: { block: '#a8dfd1', text: '#07302a' },
    blue: { block: '#b7d1f8', text: '#0b1f42' },
    good: { block: '#a5dabd', text: '#0c2519' },
    bad: { block: '#f4aa9f', text: '#330b08' },
    unknown: { block: '#cbd3d9', text: '#14191d' },
  },
  dark: {
    mint: { block: '#115447', text: '#ffffff' },
    blue: { block: '#17315f', text: '#ffffff' },
    good: { block: '#0e5a42', text: '#ffffff' },
    bad: { block: '#9c2a27', text: '#ffffff' },
    unknown: { block: '#333d45', text: '#ffffff' },
  },
};
