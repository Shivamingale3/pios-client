import { webcrypto as mockWebcrypto } from 'node:crypto';
import { useEffect as mockUseEffect } from 'react';

import { type SuudoActionProps } from '@/types/suudo';

// The phone's own parts, replaced with small ones that behave the same
const mockStored = new Map<string, string>();

jest.mock('expo-secure-store', () => ({
  AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY: 1,
  getItemAsync: jest.fn(async (key: string) => mockStored.get(key) ?? null),
  setItemAsync: jest.fn(async (key: string, value: string) => void mockStored.set(key, value)),
  deleteItemAsync: jest.fn(async (key: string) => void mockStored.delete(key)),
}));

jest.mock('expo-crypto', () => ({
  CryptoDigestAlgorithm: { SHA256: 'SHA-256' },
  getRandomBytes: (length: number) => mockWebcrypto.getRandomValues(new Uint8Array(length)),
  digestStringAsync: async (algorithm: string, text: string) =>
    Buffer.from(await mockWebcrypto.subtle.digest(algorithm, new TextEncoder().encode(text))).toString('hex'),
}));

jest.mock('expo-local-authentication', () => ({
  AuthenticationType: { FINGERPRINT: 1, FACIAL_RECOGNITION: 2 },
  SecurityLevel: { NONE: 0, BIOMETRIC_STRONG: 3 },
  getEnrolledLevelAsync: jest.fn(async () => 0),
  supportedAuthenticationTypesAsync: jest.fn(async () => [2]),
  authenticateAsync: jest.fn(async () => ({ success: true })),
}));

jest.mock('expo-haptics', () => ({
  ImpactFeedbackStyle: { Light: 'light', Soft: 'soft' },
  NotificationFeedbackType: { Error: 'error' },
  impactAsync: jest.fn(async () => undefined),
  notificationAsync: jest.fn(async () => undefined),
}));

jest.mock('expo-network', () => ({
  getNetworkStateAsync: jest.fn(async () => ({ isConnected: true })),
  addNetworkStateListener: jest.fn(() => ({ remove: () => undefined })),
}));

jest.mock('@pi-tailnet', () => ({
  PiTailnet: {
    start: jest.fn(async () => undefined),
    status: jest.fn(async () => 'Running'),
    request: jest.fn(),
    forget: jest.fn(async () => undefined),
    hasFolder: jest.fn(() => true),
    uptime: jest.fn(() => 1_000_000),
  },
}));

// Its videos need a real phone. Here its first picture is there at once
jest.mock('@/components/suudo/SuudoAction', () => ({
  SuudoAction: ({ onStart }: SuudoActionProps) => {
    mockUseEffect(onStart, [onStart]);
    return null;
  },
}));

beforeEach(() => mockStored.clear());
