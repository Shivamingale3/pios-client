// Android shows still pictures of Suudo for now, so it does without the drawing library: smaller,
// and it still runs on older phones.
module.exports = {
  dependencies: {
    '@shopify/react-native-skia': { platforms: { android: null } },
  },
};
