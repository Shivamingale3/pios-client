import * as SecureStore from 'expo-secure-store';
import { type z } from 'zod';

// Stays on this phone: never in an iCloud or Google backup. Open after the phone's first unlock, so
// uploads can go on later while the screen is off.
const OPTIONS: SecureStore.SecureStoreOptions = {
  keychainService: 'pios',
  keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
};

export type StorageKey = 'session' | 'app-lock' | 'tailnet-key';

/** Gives back null when nothing is saved, or when what is saved can't be used any more. */
export async function load<Schema extends z.ZodType>(key: StorageKey, schema: Schema): Promise<z.infer<Schema> | null> {
  const text = await SecureStore.getItemAsync(key, OPTIONS);
  if (text === null) return null;
  try {
    return schema.parse(JSON.parse(text));
  } catch {
    return null;
  }
}

export async function save(key: StorageKey, value: unknown): Promise<void> {
  await SecureStore.setItemAsync(key, JSON.stringify(value), OPTIONS);
}

export async function remove(key: StorageKey): Promise<void> {
  await SecureStore.deleteItemAsync(key, OPTIONS);
}
