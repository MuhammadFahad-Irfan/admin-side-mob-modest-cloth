// Expo SDK 54 / React Native 0.81 babel config.
//
// IMPORTANT: Unlike older SDKs, do NOT add `react-native-reanimated/plugin`
// here. Starting with SDK 54, Reanimated v4 uses react-native-worklets,
// which is configured automatically by `babel-preset-expo`. Adding the
// reanimated plugin manually will break the build.
module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
  };
};
