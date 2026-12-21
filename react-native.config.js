// Google ML Kit 8 only ships x86_64 binaries for the iOS simulator.
module.exports = {
  dependencies: process.env.BEARING_IOS_SIMULATOR === '1'
    ? { '@react-native-ml-kit/text-recognition': { platforms: { ios: null } } }
    : {},
};
