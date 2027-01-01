import * as Crypto from 'expo-crypto';

const SECRET_BYTES = 32;

/** 32 random bytes as base64, for encrypting things on this phone. */
export function newKey(): string {
  return btoa(String.fromCharCode(...Crypto.getRandomBytes(SECRET_BYTES)));
}

/** The same in the form the server uses for its secrets. */
export function newSecret(): string {
  return newKey().replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
