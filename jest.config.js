module.exports = {
  preset: 'jest-expo',
  setupFilesAfterEnv: ['./jest.setup.ts'],
  moduleNameMapper: {
    '^react-native-reanimated$': '<rootDir>/test/reanimated.ts',
    // Its CommonJS build: Jest can't read the other one
    '^lucide-react-native$': '<rootDir>/node_modules/lucide-react-native/dist/cjs/lucide-react-native.js',
    '^react-native-worklets$': '<rootDir>/test/worklets.ts',
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@pi-tailnet$': '<rootDir>/modules/pi-tailnet',
  },
};
