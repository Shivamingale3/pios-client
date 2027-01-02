import { type LucideIcon } from 'lucide-react-native';
import { type ReactNode } from 'react';
import { type TextInputProps } from 'react-native';

import { type Connection } from './state';
import { type Tint } from './theme';
import { type AppError } from '@/services/appError';

export interface LabelProps {
  children: ReactNode;
  kind?: 'body' | 'strong' | 'title' | 'headline';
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
  /** Stays at the bottom, above the keyboard. */
  footer?: ReactNode;
  children: ReactNode;
}

export interface HeroProps {
  title: string;
  tint: Tint;
  onBack?: () => void;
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
}

export interface StepListProps {
  steps: readonly string[];
  /** Index of the step that is running. */
  current: number;
}

export interface BrandProps {
  color?: string;
  /** What is behind it, seen through the logo. */
  behind?: string;
}

export interface LogoProps {
  size: number | `${number}%`;
  color: string;
  behind: string;
}

export interface ConnectionProblemProps {
  connection: Connection;
  error: AppError;
}
