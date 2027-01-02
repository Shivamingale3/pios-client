import { type LayoutChangeEvent, type View, type ViewStyle } from 'react-native';
import { type AnimatedRef, type AnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { type LivingSlime } from './slime';

export interface Landing {
  /** Around the logo in Home's header. */
  spot: AnimatedRef<View>;
  /** True while the slime from the lock screen is on its way there, so there are never two. */
  taken: SharedValue<boolean>;
}

export interface SlimeFlightOptions {
  stageRef: AnimatedRef<View>;
  landed: SharedValue<number>;
  /** Seconds since it started to wake up. */
  wake: SharedValue<number>;
  opening: boolean;
  /** Its words go, and it wakes up. It stays in its place until `leaving`. */
  waking: boolean;
  leaving: boolean;
  onGone: () => void;
}

export interface LockScreenProps {
  /** The app was just started: the slime comes out of the opening screen. */
  opening: boolean;
  /** Unlocked: it wakes up and clears away. */
  leaving: boolean;
  onGone: () => void;
}

/** `words` fades everything but the slime out when the app is unlocked. */
interface WordsProps {
  words: AnimatedStyle<ViewStyle>;
}

export interface LockHeaderProps extends WordsProps {
  onBack?: () => void;
}

export interface BiometricPartProps extends WordsProps {
  biometrics: BiometricUnlock;
  onUsePin: () => void;
}

export interface PinPartProps extends WordsProps {
  pin: PinUnlock;
}

export interface LockStageProps {
  stageRef: AnimatedRef<View>;
  slime: LivingSlime;
  flight: SlimeFlight;
  /** What a tap does, and how a screen reader calls it. */
  label?: string;
  onPress?: () => void;
}

export interface SlimeFlight {
  slime: AnimatedStyle<ViewStyle>;
  backdrop: AnimatedStyle<ViewStyle>;
  panel: AnimatedStyle<ViewStyle>;
  words: AnimatedStyle<ViewStyle>;
  onStage: (event: LayoutChangeEvent) => void;
}

/** What the slime does along with it. */
export interface PinUnlockOptions {
  onDigit: () => void;
  onWrong: () => void;
}

export interface PinUnlock {
  filled: number;
  /** Milliseconds left to wait after too many wrong PINs. */
  waitMs: number;
  message: string | null;
  disabled: boolean;
  onDigit: (digit: string) => void;
  onDelete: () => void;
  forget: () => void;
}

export interface BiometricUnlock {
  /** "Face ID", or what this phone calls it. Empty until the phone answered. */
  name: string;
  checking: boolean;
  failed: boolean;
  unlock: () => Promise<void>;
}
