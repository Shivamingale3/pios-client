import * as LocalAuthentication from 'expo-local-authentication';
import { Platform } from 'react-native';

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

export async function askBiometrics(reason: string): Promise<boolean> {
  const result = await LocalAuthentication.authenticateAsync({
    promptMessage: reason,
    cancelLabel: 'Use PIN',
    disableDeviceFallback: true,
    biometricsSecurityLevel: 'strong',
  });
  return result.success;
}
