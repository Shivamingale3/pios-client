import { useContext } from 'react';
import { Platform, useColorScheme, useWindowDimensions } from 'react-native';

import { palettes } from './colors';
import { SchemeContext } from './SchemeContext';
import { type Theme } from '@/types/theme';

const MIN_TEXT = 11;
const MIN_TAP = Platform.OS === 'ios' ? 44 : 48;

/** Colours and sizes for this screen. Sizes are a share of it, never fixed (decision 26). */
export function useTheme(): Theme {
  const { width, height } = useWindowDimensions();
  const forced = useContext(SchemeContext);
  const phone = useColorScheme() === 'dark' ? 'dark' : 'light';
  const scheme = forced ?? phone;
  const unit = Math.min(width / 100, height / 200);
  const size = (units: number) => Math.max(MIN_TEXT, unit * units);
  return {
    scheme,
    colors: palettes[scheme],
    unit,
    tap: Math.max(MIN_TAP, width * 0.115),
    edge: width * 0.05,
    text: { body: size(3.65), title: size(6.4), headline: size(8), brand: size(6), digit: size(6) },
  };
}
