import * as Device from 'expo-device';

import { AppError, toAppError } from './appError';
import { claimCode } from './piApi';
import { newSecret } from './random';
import { save } from './secureStorage';
import { connectTailnet, forgetTailnet } from './tailnet';
import { type Pairing, type Session } from '@/types/session';

const MAX_NAME = 40; // the server's limit

export const phoneModel = () => (Device.modelName ?? 'Phone').slice(0, MAX_NAME);

/** A name to start from, such as "Asha's Pixel 9". */
export const suggestDeviceName = (userName: string) => `${userName}’s ${phoneModel()}`.slice(0, MAX_NAME);

/** Saves a scanned code before it's used, so a closed app or a bad connection loses nothing. */
export async function beginPairing(pairing: Pairing): Promise<Session> {
  await forgetTailnet();
  const session: Session = {
    address: pairing.address,
    deviceSecret: newSecret(),
    pairing: { key: pairing.key, code: pairing.code },
    setupDone: false,
  };
  await save('session', session);
  return session;
}

/** Joins the tailnet, then adds this phone to PiOS. It can be repeated until it works. */
export async function finishPairing(session: Session, onJoined: () => void): Promise<Session> {
  if (!session.pairing) throw new AppError('unexpected');
  try {
    await connectTailnet(session.pairing.key);
    onJoined();
    const me = await claimCode(session.address, session.pairing.code, session.deviceSecret, phoneModel());
    const paired: Session = { ...session, pairing: undefined, user: me.user, device: me.device };
    await save('session', paired);
    return paired;
  } catch (error) {
    throw toAppError(error);
  }
}
