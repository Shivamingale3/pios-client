import * as LocalAuthentication from 'expo-local-authentication';
import { Platform } from 'react-native';

import { type BiometricsResult } from '@/types/state';

const { FACIAL_RECOGNITION } = LocalAuthentication.AuthenticationType;

/** What this phone calls it, or null when it has none or none is set up. */
export async function biometricsName(): Promise<string | null> {
  const level = await LocalAuthentication.getEnrolledLevelAsync();
  if (level !== LocalAuthentication.SecurityLevel.BIOMETRIC_STRONG) return null;
  // Android doesn't tell which one the person set up
  if (Platform.OS !== 'ios') return 'fingerprint or face';
  const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
  return types.includes(FACIAL_RECOGNITION) ? 'Face ID' : 'Touch ID';
}

// The prompt's own button says "Use PIN", and after too many tries only the PIN is left
const NEEDS_PIN: readonly string[] = ['user_cancel', 'user_fallback', 'lockout', 'not_available', 'not_enrolled', 'passcode_not_set'];
const INTERRUPTED: readonly string[] = ['system_cancel', 'app_cancel'];

export async function askBiometrics(reason: string): Promise<BiometricsResult> {
  const result = await LocalAuthentication.authenticateAsync({
    promptMessage: reason,
    cancelLabel: 'Use PIN',
    disableDeviceFallback: true,
    biometricsSecurityLevel: 'strong',
  });
  if (result.success) return 'passed';
  if (NEEDS_PIN.includes(result.error)) return 'use-pin';
  return INTERRUPTED.includes(result.error) ? 'interrupted' : 'failed';
}
