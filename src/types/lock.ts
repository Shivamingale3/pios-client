import { type View, type ViewStyle } from 'react-native';
import { type AnimatedRef, type AnimatedStyle, type SharedValue } from 'react-native-reanimated';

export interface Landing {
  /** Around the Pi on Home. */
  spot: AnimatedRef<View>;
  /** True while the Pi from the lock screen is on its way there, so there are never two. */
  taken: SharedValue<boolean>;
}

export interface WakeFlightOptions extends LockScreenProps {
  /** Its light comes on. It stays in its place until `leaving`. */
  waking: boolean;
}

export interface LockScreenProps {
  /** Unlocked: it wakes up and clears away. */
  leaving: boolean;
  onGone: () => void;
}

/** `words` fades everything but the drawing out when the app is unlocked. */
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

export interface LockMarkProps {
  /** The Pi for the admin, the logo for family (decision 35). */
  kind: 'pi' | 'logo';
  small: boolean;
  deep: boolean;
  /** PIN digits entered. */
  filled: number;
  leaving: boolean;
  motion: LockMotion;
  /** Where it takes off from. */
  markRef: AnimatedRef<View>;
  flight: WakeFlight;
  /** What a tap does, and how a screen reader calls it. */
  label?: string;
  onPress?: () => void;
}

export interface LockMotion {
  style: AnimatedStyle<ViewStyle>;
  glow: SharedValue<number>;
  shake: () => void;
}

export interface WakeFlight {
  /** 0 asleep, 1 awake. */
  awake: SharedValue<number>;
  backdrop: AnimatedStyle<ViewStyle>;
  words: AnimatedStyle<ViewStyle>;
  mark: AnimatedStyle<ViewStyle>;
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
