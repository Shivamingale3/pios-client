import { type SharedValue } from 'react-native-reanimated';

import { type ConnectionStates } from './components';

export type PointKey = keyof ConnectionStates;

/** `checking`: nothing is known yet, the light searches its way. */
export type PointLook = 'good' | 'bad' | 'dim' | 'checking';

export interface PointIconProps {
  point: PointKey;
  color: string;
  size: number;
}

/** `clock` runs from 0 to 1 while the light goes from Internet to PiOS once; `index` is the point's place. */
interface OnTheWay {
  clock: SharedValue<number>;
  index: number;
  color: string;
}

export interface ConnectionWireProps extends OnTheWay {
  /** The light runs here. Otherwise the line is still. */
  flowing: boolean;
}

export type AnswerRingProps = OnTheWay;

export interface ConnectionPointProps {
  point: PointKey;
  name: string;
  look: PointLook;
  size: number;
  clock: SharedValue<number>;
  index: number;
}
