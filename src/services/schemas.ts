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

const amount = z.number().nonnegative();
const celsius = z.number();
/** The name of a graph: "cpu", "memory", "network", "sensor:..." or "disk:...". */
const series = z.string().min(1);

/** What the server measured, for Home. Made in its internal/api/readings.go. */
export const readingsSchema = z.object({
  cpu: z.object({ series, percent: amount, cores: z.array(amount).min(1), load: amount, mhz: amount.nullable() }),
  memory: z.object({ series, usedBytes: amount, totalBytes: z.number().positive() }),
  network: z.object({ series, downBytesPerSecond: amount, upBytesPerSecond: amount }).nullable(),
  /** A sensor with the id of a disk is the temperature of that disk. Without `celsius` it's missing. */
  sensors: z.array(
    z.object({ id: z.string(), series, name: z.string(), celsius: celsius.nullable(), hotAt: celsius, hotForSeconds: amount }),
  ),
  /** Without `space` the disk is missing. */
  disks: z.array(
    z.object({
      id: z.string(),
      series,
      name: z.string(),
      kind: z.enum(['ssd', 'hdd']),
      space: z.object({ usedBytes: amount, freeBytes: amount, percent: amount }).nullable(),
      fullAt: amount,
    }),
  ),
  /** The worst first. */
  troubles: z.array(z.object({ kind: z.enum(['missing', 'hot', 'full']), series })),
});
/** One value for each step since `from`, and null while the Pi was off. */
export const historySchema = z.object({
  from: z.iso.datetime(),
  stepSeconds: z.number().positive(),
  values: z.array(z.number().nullable()),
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
