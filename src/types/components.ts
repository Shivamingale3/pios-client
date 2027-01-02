import { type LucideIcon } from 'lucide-react-native';
import { type ReactNode } from 'react';
import { type TextInputProps } from 'react-native';

import { type Tint } from './theme';

export interface LabelProps {
  children: ReactNode;
  kind?: 'small' | 'body' | 'strong' | 'page' | 'title' | 'headline';
  color?: string;
  center?: boolean;
  /** Read out by screen readers when it appears or changes. */
  live?: boolean;
}

export interface ButtonProps {
  title: string;
  onPress: () => void;
  quiet?: boolean;
  /** Only the words, for the less important choice. */
  plain?: boolean;
  disabled?: boolean;
  busy?: boolean;
}

export interface ScreenProps {
  title?: string;
  tint?: Tint;
  onBack?: () => void;
  page?: boolean;
  /** On the coloured block: at the right of the title, and below it. */
  right?: ReactNode;
  top?: ReactNode;
  /** Stays at the bottom, above the keyboard. */
  footer?: ReactNode;
  children: ReactNode;
}

export interface HeroProps {
  title: string;
  tint: Tint;
  onBack?: () => void;
  /** A page behind Home has a smaller title than the steps before it. */
  page?: boolean;
  /** At the right of the title. */
  right?: ReactNode;
  /** More on the same block, below the title. */
  children?: ReactNode;
}

export interface IconButtonProps {
  icon: LucideIcon;
  /** What a screen reader calls it. */
  label: string;
  color: string;
  /** To which side of its touch area the icon goes. */
  align: 'flex-start' | 'flex-end';
  onPress: () => void;
}

export interface FieldProps extends Omit<TextInputProps, 'style'> {
  label: string;
  /** Shown to the right of the field, for example a Show button. */
  action?: ReactNode;
}

export interface PinPadProps {
  onDigit: (digit: string) => void;
  onDelete: () => void;
  disabled?: boolean;
}

export interface IconCardProps {
  icon: LucideIcon;
  title: string;
  children: ReactNode;
}

export type LinkState = 'good' | 'bad' | 'unknown';

export type ConnectionStates = Record<'internet' | 'tailscale' | 'pi' | 'pios', LinkState>;

export interface ConnectionLineProps {
  states: ConnectionStates;
  /** Opens the page about it. */
  onPress: () => void;
}

export interface StepListProps {
  steps: readonly string[];
  /** Index of the step that is running. */
  current: number;
}

export interface BrandProps {
  color?: string;
  /** At the top of Home. */
  small?: boolean;
}
