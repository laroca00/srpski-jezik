module.exports = {
  preset: 'jest-expo',
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@unimodules/.*|unimodules|sentry-expo|native-base|react-native-svg)',
  ],
  // Metro path alias'ları native destekler, Jest desteklemez — tsconfig.json'daki
  // eşlemenin aynısı burada tekrarlanmak zorunda. Biri değişirse diğeri de değişmeli.
  moduleNameMapper: {
    '^@components/(.*)$': '<rootDir>/src/components/$1',
    '^@screens/(.*)$': '<rootDir>/src/screens/$1',
    '^@navigation/(.*)$': '<rootDir>/src/navigation/$1',
    '^@services/(.*)$': '<rootDir>/src/services/$1',
    '^@hooks/(.*)$': '<rootDir>/src/hooks/$1',
    '^@context/(.*)$': '<rootDir>/src/context/$1',
    '^@design/(.*)$': '<rootDir>/src/design/$1',
    '^@data/(.*)$': '<rootDir>/src/data/$1',
    '^@types/(.*)$': '<rootDir>/src/types/$1',
    '^@utils/(.*)$': '<rootDir>/src/utils/$1',
    '^@/(.*)$': '<rootDir>/src/$1',
    // expo-sqlite native bir modül; Node altında yüklenemez. Testler yalnızca
    // saf mantığı hedefliyor, bu yüzden import zincirinin çökmemesine yetecek
    // kadar ince bir sahte modül kullanılıyor.
    '^expo-sqlite/kv-store$': '<rootDir>/test/mocks/expo-sqlite-kv-store.js',
    '^expo-sqlite$': '<rootDir>/test/mocks/expo-sqlite.js',
  },
  collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/**/*.d.ts', '!src/**/__tests__/**'],
};
