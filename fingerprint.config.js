// What makes the iPhone app need a full build. Expo's own list leaves these out.
/** @type {import('@expo/fingerprint').Config} */
module.exports = {
  extraSources: [
    { type: 'dir', filePath: 'modules/pi-tailnet/go', reasons: ['the Go library inside the app'] },
    { type: 'dir', filePath: 'modules/pi-tailnet/scripts', reasons: ['how the Go library is built'] },
    { type: 'file', filePath: '.github/workflows/ci.yml', reasons: ['how the app is built'] },
  ],
};
