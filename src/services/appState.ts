import { AppState } from 'react-native';

/** In another app, or on the way there: the app switcher and system windows count too. */
export const isHidden = () => AppState.currentState === 'background' || AppState.currentState === 'inactive';
