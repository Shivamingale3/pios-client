import { type z } from 'zod';

import {
  type alertsSchema,
  type meSchema,
  type pairingSchema,
  type savedLockSchema,
  type sessionSchema,
  type userSchema,
} from '@/services/schemas';

export type Pairing = z.infer<typeof pairingSchema>;
export type Session = z.infer<typeof sessionSchema>;
export type Me = z.infer<typeof meSchema>;
export type User = z.infer<typeof userSchema>;
export type Alert = z.infer<typeof alertsSchema>['alerts'][number];
export type SavedLock = z.infer<typeof savedLockSchema>;

/** Which screens are open to the person right now. */
export type Stage = 'connect' | 'login' | 'pin' | 'setup' | 'home';
