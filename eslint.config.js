// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const globals = require('globals');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
  },
  {
    // Marka/ses üretim betikleri Node'da çalışır (__dirname, Buffer).
    files: ['scripts/**/*.js'],
    languageOptions: { globals: globals.node },
  },
]);
