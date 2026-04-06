const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Force Metro to resolve CommonJS exports over ESM to avoid
// "Cannot use 'import.meta' outside a module" errors on web.
// See: https://github.com/expo/expo/issues/36384
config.resolver.unstable_conditionNames = [
  'browser',
  'require',
  'react-native',
];

module.exports = config;
