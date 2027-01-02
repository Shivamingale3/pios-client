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
  line: '#e4e7ea',
  mark: '#dd9415',
  limit: '#8f5600',
  reading: { cpu: '#2b69cf', temperature: '#df5c36', memory: '#0f8f77', network: '#48535c', storage: '#2b69cf' },
  storagePage: '#3a57c4',
  storageBase: '#a8b1d8',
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
  line: '#26292d',
  mark: '#f5b942',
  limit: '#f5b942',
  reading: { cpu: '#7db4ff', temperature: '#ff9d7e', memory: '#7fdcc0', network: '#dfe4e8', storage: '#7db4ff' },
  storagePage: '#9db6ff',
  storageBase: '#2b2b2b',
};

export const palettes = { light, dark };

/** Black at the top of every screen in the dark (decision 70). */
const black = { block: '#000000', text: '#ffffff', soft: '#ffffffdb' };

/** `soft` is for the less important words on the block. */
export const tints: Record<'light' | 'dark', Record<Tint, { block: string; text: string; soft: string }>> = {
  light: {
    mint: { block: '#a8dfd1', text: '#07302a', soft: '#1e4b43' },
    blue: { block: '#b7d1f8', text: '#0b1f42', soft: '#27406b' },
    good: { block: '#a5dabd', text: '#0c2519', soft: '#1e3f2f' },
    bad: { block: '#f4aa9f', text: '#330b08', soft: '#4f1a15' },
    busy: { block: '#f2cf86', text: '#2e1f02', soft: '#4d380c' },
    unknown: { block: '#cbd3d9', text: '#14191d', soft: '#37424a' },
    warm: { block: '#f9bfa9', text: '#3a1207', soft: '#5d2918' },
    violet: { block: '#c6cff6', text: '#141c45', soft: '#333d6b' },
  },
  dark: { mint: black, blue: black, good: black, bad: black, busy: black, unknown: black, warm: black, violet: black },
};

/** Suudo's bubble is the same in the light and in the dark. */
export const bubble = { background: '#ffffff', text: '#14171a', button: '#14171a', onButton: '#ffffff', line: '#88888855' } as const;

/** Behind a reading that is wrong: a little red on the card. */
export const alarmBackground = { light: '#f8e6e4', dark: '#322124' } as const;
