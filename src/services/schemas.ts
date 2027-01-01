import { z } from 'zod';

const secret = z.string().regex(/^[A-Za-z0-9_-]{43}$/);

/** Only the tailnet: an IP that Tailscale gives out, or a machine's tailnet name. */
function isTailnetAddress(address: string): boolean {
  const match = /^http:\/\/([a-z0-9.-]+):\d{1,5}$/.exec(address);
  const host = match?.[1];
  if (!host) return false;
  if (/^[a-z0-9-]+\.[a-z0-9-]+\.ts\.net$/.test(host)) return true;
  const parts = /^100\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host)?.slice(1).map(Number);
  return !!parts && parts.every((part) => part <= 255) && (parts[0] ?? 0) >= 64 && (parts[0] ?? 0) <= 127;
}

const piAddress = z.string().refine(isTailnetAddress);

/** What a QR carries. The server makes the same fields in internal/pairing. */
export const pairingSchema = z.object({
  v: z.literal(1),
  address: piAddress,
  key: z.string().startsWith('tskey-auth-').max(200),
  code: secret,
});

export const userSchema = z.object({ name: z.string().min(1), role: z.enum(['admin', 'family']) });
export const deviceSchema = z.object({ id: z.string().min(1), name: z.string().min(1) });
export const meSchema = z.object({ user: userSchema, device: deviceSchema });
export const loginSchema = meSchema.extend({ token: secret });
export const healthSchema = z.object({ name: z.literal('PiOS'), version: z.string() });
export const alertsSchema = z.object({
  alerts: z.array(z.object({ id: z.number().int(), text: z.string(), time: z.iso.datetime() })),
});
export const problemSchema = z.object({
  error: z.object({
    code: z.string(),
    waitSeconds: z.number().int().nonnegative().optional(),
    triesLeft: z.number().int().nonnegative().optional(),
  }),
});
export const replySchema = z.object({ status: z.number().int(), body: z.string() });

/** What the app remembers, kept in the phone's Keychain or Keystore. */
export const sessionSchema = z.object({
  address: piAddress,
  deviceSecret: secret,
  /** Still there when the phone joined but the code wasn't used yet, so it can go on after a restart. */
  pairing: z.object({ key: z.string(), code: secret }).optional(),
  user: userSchema.optional(),
  device: deviceSchema.optional(),
  token: secret.optional(),
  /** The PIN and the phone's name are done, so the app opens on Home. */
  setupDone: z.boolean(),
});

export const savedLockSchema = z.object({
  salt: z.string().min(1),
  hash: z.string().min(1),
  biometrics: z.boolean(),
  wrongTries: z.number().int().nonnegative(),
  waitMs: z.number().nonnegative(),
  /** Phone uptime when the wait began. */
  waitFrom: z.number().nonnegative(),
});
