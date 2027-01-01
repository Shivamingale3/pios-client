import { readPairingLink } from './pairingLink';

const good = { v: 1, address: 'http://100.64.0.1:4200', key: 'tskey-auth-abc', code: 'a'.repeat(43) };
const link = (content: unknown) => `pios://join#${Buffer.from(JSON.stringify(content)).toString('base64url')}`;

test('reads what the server makes', () => {
  expect(readPairingLink(link(good))).toEqual(good);
  const named = { ...good, address: 'http://my-pi.tail1234.ts.net:4200' };
  expect(readPairingLink(link(named))).toEqual(named);
});

test.each([
  ['a website', 'https://example.com'],
  ['another scheme', link(good).replace('pios:', 'other:')],
  ['no content', 'pios://join#'],
  ['not base64', 'pios://join#%%%'],
  ['not JSON', `pios://join#${btoa('hi')}`],
  ['a newer format', link({ ...good, v: 2 })],
  ['a missing code', link({ ...good, code: undefined })],
  ['another key', link({ ...good, key: 'tskey-client-abc' })],
  ['something very long', link({ ...good, key: `tskey-auth-${'x'.repeat(3000)}` })],
  ...[
    'http://192.168.1.5:4200',
    'http://8.8.8.8:4200',
    'http://100.128.0.1:4200',
    'http://100.64.0.999:4200',
    'https://100.64.0.1:4200',
    'http://100.64.0.1:4200/path',
    'http://user@100.64.0.1:4200',
    'http://evil.com:4200',
    'http://a.b.ts.net.evil.com:4200',
  ].map((address) => [`the address ${address}`, link({ ...good, address })]),
])('refuses %s', (_, text) => {
  expect(() => readPairingLink(text)).toThrow('not-a-code');
});
