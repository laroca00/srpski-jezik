module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      // Reanimated 4+: worklet dönüşümü artık react-native-worklets paketinde.
      // Listede EN SONA konmalı — sıralama önemli (sonraki adım yorumuna bakın).
      'react-native-worklets/plugin',
    ],
  };
};
