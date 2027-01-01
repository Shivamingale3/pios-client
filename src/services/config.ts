/**
 * Only for trying the app on a pretend tailnet (see tools/devnet in pios-server). Empty means
 * Tailscale's own servers.
 */
export const CONTROL_URL = process.env.EXPO_PUBLIC_CONTROL_URL ?? '';

export const LOG_LEVEL = __DEV__ ? 'debug' : 'error';
