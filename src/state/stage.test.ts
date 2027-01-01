import { stageOf } from './stage';
import { type SavedLock, type Session } from '@/types/session';

const lock: SavedLock = { salt: 's', hash: 'h', biometrics: false, wrongTries: 0, waitMs: 0, waitFrom: 0 };
const secret = 's'.repeat(43);
const paired: Session = {
  address: 'http://100.64.0.1:4200',
  deviceSecret: secret,
  user: { name: 'Owner', role: 'admin' },
  setupDone: false,
};

test('opens each screen only after the step before it', () => {
  expect(stageOf(null, null)).toBe('connect');
  expect(stageOf({ ...paired, pairing: { key: 'k', code: secret } }, null)).toBe('connect');
  expect(stageOf(paired, null)).toBe('login');
  expect(stageOf({ ...paired, token: secret }, null)).toBe('pin');
  expect(stageOf({ ...paired, token: secret }, lock)).toBe('setup');
  expect(stageOf({ ...paired, token: secret, setupDone: true }, lock)).toBe('home');
});

test('never opens Home without a PIN', () => {
  expect(stageOf({ ...paired, token: secret, setupDone: true }, null)).toBe('pin');
});
