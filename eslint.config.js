const expo = require('eslint-config-expo/flat');

module.exports = [
  ...expo,
  { ignores: ['android/', 'ios/', 'dist/', 'coverage/'] },
  {
    files: ['**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'type-imports', fixStyle: 'inline-type-imports' }],
    },
  },
];
